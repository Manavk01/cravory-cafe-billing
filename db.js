// Vercel Serverless Function: Cloud Database API (Supabase PostgreSQL REST)
// Optimized for lakh-scale (100,000+) orders using server-side date filters & pagination.

const DEFAULT_ADMIN_PASSWORD = "1234";
const DEFAULT_WORKER_PASSWORD = "0000";

function getDbConfig() {
  const url = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ""
  ).trim();
  return { url, key, configured: Boolean(url && key) };
}

async function sbFetch(path, options = {}) {
  const { url, key } = getDbConfig();
  const isLegacyJwt = key.startsWith("eyJ");
  const headers = {
    apikey: key,
    ...(isLegacyJwt ? { Authorization: `Bearer ${key}` } : {}),
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (_) {
    data = text;
  }

  if (!res.ok) {
    const msg =
      (data && (data.message || data.hint || data.error_description)) ||
      `Supabase error (${res.status})`;
    throw new Error(msg);
  }
  return { data, headers: res.headers };
}

function parseSplitAmounts(paymentMode, billText, total) {
  if (paymentMode === "Cash+UPI") {
    const m = String(billText || "").match(/Cash\s+Rs\.?\s*(\d+)\s*\+\s*UPI\s+Rs\.?\s*(\d+)/i);
    if (m) {
      return { cashAmount: Number(m[1]) || 0, upiAmount: Number(m[2]) || 0 };
    }
    return { cashAmount: Number(total) || 0, upiAmount: 0 };
  }
  if (paymentMode === "Cash") return { cashAmount: Number(total) || 0, upiAmount: 0 };
  if (paymentMode === "UPI") return { cashAmount: 0, upiAmount: Number(total) || 0 };
  return { cashAmount: 0, upiAmount: 0 };
}

function rowToOrder(row) {
  const total = Number(row.total) || 0;
  const split = parseSplitAmounts(row.payment_mode, row.bill_text, total);
  return {
    id: row.id,
    orderNumber: row.order_number,
    timestampIso: row.timestamp_iso,
    timestampText: row.timestamp_text,
    editedAt: row.edited_at || null,
    shopName: row.shop_name,
    orderType: row.order_type,
    customerName: row.customer_name || "",
    customerPhone: row.customer_phone || "",
    paymentMode: row.payment_mode,
    cashAmount: split.cashAmount,
    upiAmount: split.upiAmount,
    notes: row.notes || "",
    takenByCustomer: Boolean(row.taken_by_customer),
    takenAt: row.taken_at || null,
    items: Array.isArray(row.items) ? row.items : [],
    totalQty: Number(row.total_qty) || 0,
    subtotal: Number(row.subtotal) || 0,
    discount: Number(row.discount) || 0,
    total,
    billText: row.bill_text || ""
  };
}

function orderToRow(ord) {
  return {
    id: ord.id,
    order_number: ord.orderNumber,
    timestamp_iso: ord.timestampIso,
    timestamp_text: ord.timestampText,
    edited_at: ord.editedAt || null,
    shop_name: ord.shopName || "CRAVORY CAFE",
    order_type: ord.orderType || "Dine-In",
    customer_name: ord.customerName || "",
    customer_phone: ord.customerPhone || "",
    payment_mode: ord.paymentMode || "Cash",
    notes: ord.notes || "",
    taken_by_customer: Boolean(ord.takenByCustomer),
    taken_at: ord.takenAt || null,
    items: ord.items || [],
    total_qty: Number(ord.totalQty) || 0,
    subtotal: Number(ord.subtotal) || 0,
    discount: Number(ord.discount) || 0,
    total: Number(ord.total) || 0,
    bill_text: ord.billText || ""
  };
}

async function getConfigRow() {
  const { data: rows } = await sbFetch("app_config?id=eq.default&select=*");
  if (Array.isArray(rows) && rows.length > 0) return rows[0];
  return {
    id: "default",
    settings: {
      shopName: "CRAVORY CAFE",
      ownerEmail: "",
      web3formsKey: "",
      deletePassword: DEFAULT_ADMIN_PASSWORD,
      workerPassword: DEFAULT_WORKER_PASSWORD
    },
    menu_overrides: {},
    seq_state: {}
  };
}

function buildFilterParams(query) {
  const filters = [];
  if (query.startIso) {
    filters.push(`timestamp_iso=gte.${encodeURIComponent(query.startIso)}`);
  }
  if (query.endIso) {
    filters.push(`timestamp_iso=lte.${encodeURIComponent(query.endIso)}`);
  }
  if (query.payment && query.payment !== "all") {
    filters.push(`payment_mode=eq.${encodeURIComponent(query.payment)}`);
  }
  if (query.taken === "waiting") {
    filters.push("taken_by_customer=is.false");
  } else if (query.taken === "taken") {
    filters.push("taken_by_customer=is.true");
  }
  if (query.search && query.search.trim()) {
    const clean = query.search.trim().replace(/[,()]/g, " ");
    const pattern = `*${clean}*`;
    const orExpr = `(order_number.ilike.${pattern},customer_name.ilike.${pattern},customer_phone.ilike.${pattern},notes.ilike.${pattern})`;
    filters.push(`or=${encodeURIComponent(orExpr)}`);
  }
  return filters.join("&");
}

function parseTotalFromContentRange(headers, fallbackLen) {
  const cr = headers.get("content-range") || headers.get("Content-Range") || "";
  const match = cr.match(/\/(\d+|\*)$/);
  if (match && match[1] !== "*") return Number(match[1]);
  return fallbackLen;
}

module.exports = async function handler(req, res) {
  const cfg = getDbConfig();
  if (!cfg.configured) {
    return res.status(200).json({ ok: true, configured: false });
  }

  try {
    if (req.method === "GET") {
      const q = req.query || {};
      const mode = q.mode || "today";

      if (mode === "analytics") {
        const filterStr = buildFilterParams(q);
        const batchSize = 1000;
        const maxRows = 10000;
        let offset = 0;
        const allRows = [];

        while (offset < maxRows) {
          const path = `orders?select=*${filterStr ? `&${filterStr}` : ""}&order=timestamp_iso.asc&limit=${batchSize}&offset=${offset}`;
          const { data: chunk } = await sbFetch(path);
          if (!Array.isArray(chunk) || chunk.length === 0) break;
          allRows.push(...chunk);
          if (chunk.length < batchSize) break;
          offset += batchSize;
        }

        return res.status(200).json({
          ok: true,
          configured: true,
          orders: allRows.map(rowToOrder)
        });
      }

      if (mode === "archive") {
        const isExport = q.export === "1";
        const page = Math.max(1, parseInt(q.page, 10) || 1);
        const maxSize = isExport ? 1000 : 100;
        const pageSize = Math.min(maxSize, Math.max(10, parseInt(q.pageSize, 10) || 25));
        const offset = (page - 1) * pageSize;
        const filterStr = buildFilterParams(q);
        const basePath = `orders?select=*${filterStr ? `&${filterStr}` : ""}&order=timestamp_iso.desc&limit=${pageSize}&offset=${offset}`;

        const { data: orderRows, headers } = await sbFetch(basePath, {
          headers: { Prefer: "count=exact" }
        });

        const list = Array.isArray(orderRows) ? orderRows.map(rowToOrder) : [];
        const totalCount = parseTotalFromContentRange(headers, list.length);

        return res.status(200).json({
          ok: true,
          configured: true,
          orders: list,
          totalCount,
          page,
          pageSize
        });
      }

      // Default mode ("today"): fetch only today's orders (supports 400-2000 orders/day) + config + total DB count
      const filterStr = buildFilterParams(q);
      const todayPath = `orders?select=*${filterStr ? `&${filterStr}` : ""}&order=timestamp_iso.desc&limit=2000`;

      const [ordersResp, configRow, countResp] = await Promise.all([
        sbFetch(todayPath),
        getConfigRow(),
        sbFetch("orders?select=id&limit=1", { headers: { Prefer: "count=exact" } })
      ]);

      const totalDbOrders = parseTotalFromContentRange(countResp.headers, 0);

      return res.status(200).json({
        ok: true,
        configured: true,
        totalDbOrders,
        orders: Array.isArray(ordersResp.data) ? ordersResp.data.map(rowToOrder) : [],
        settings: configRow.settings || {},
        menuOverrides: configRow.menu_overrides || {},
        seqState: configRow.seq_state || {}
      });
    }

    if (req.method !== "POST") {
      return res.status(405).json({ ok: false, error: "Method not allowed" });
    }

    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const { action } = body;

    if (action === "createOrder") {
      const { order, todayStartIso, todayEndIso, todayKey } = body;
      if (!order || !order.id) {
        return res.status(400).json({ ok: false, error: "Order payload is required." });
      }

      // Idempotency check so offline sync retries never create duplicate key errors
      const { data: existingRows } = await sbFetch(
        `orders?id=eq.${encodeURIComponent(order.id)}&select=order_number`
      );
      if (Array.isArray(existingRows) && existingRows.length > 0) {
        const existingNum = String(existingRows[0].order_number || order.orderNumber || "1");
        return res.status(200).json({
          ok: true,
          assignedOrderNumber: existingNum,
          alreadySynced: true
        });
      }

      let assignedNumber = String(order.orderNumber || "1");
      if (todayStartIso && todayEndIso) {
        const { data: todayRows } = await sbFetch(
          `orders?select=order_number&timestamp_iso=gte.${encodeURIComponent(
            todayStartIso
          )}&timestamp_iso=lte.${encodeURIComponent(todayEndIso)}`
        );
        const nums = (Array.isArray(todayRows) ? todayRows : [])
          .map((r) => String(r.order_number || ""))
          .filter((n) => /^\d+$/.test(n))
          .map((n) => parseInt(n, 10));
        const nextNum = nums.length > 0 ? Math.max(...nums) + 1 : 1;
        assignedNumber = String(nextNum);
      }

      const finalOrder = {
        ...order,
        orderNumber: assignedNumber,
        billText: String(order.billText || "").replace(
          /^Bill No:\s*#\S+/m,
          `Bill No: #${assignedNumber}`
        )
      };

      await sbFetch("orders", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify(orderToRow(finalOrder))
      });

      const nextSeqState = {
        dateKey: todayKey || new Date().toISOString().slice(0, 10),
        seq: parseInt(assignedNumber, 10) + 1
      };
      await sbFetch("app_config?id=eq.default", {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ seq_state: nextSeqState, updated_at: new Date().toISOString() })
      });

      return res.status(200).json({ ok: true, assignedOrderNumber: assignedNumber, seqState: nextSeqState });
    }

    if (action === "updateOrder") {
      const { order } = body;
      if (!order || !order.id) {
        return res.status(400).json({ ok: false, error: "Order ID is required." });
      }
      await sbFetch(`orders?id=eq.${encodeURIComponent(order.id)}`, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify(orderToRow(order))
      });
      return res.status(200).json({ ok: true });
    }

    if (action === "toggleTaken") {
      const { id, takenByCustomer, takenAt } = body;
      if (!id) {
        return res.status(400).json({ ok: false, error: "Order ID is required." });
      }
      await sbFetch(`orders?id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({
          taken_by_customer: Boolean(takenByCustomer),
          taken_at: takenAt || null
        })
      });
      return res.status(200).json({ ok: true });
    }

    if (action === "verifyLogin") {
      const { role, password } = body;
      const configRow = await getConfigRow();
      const s = configRow.settings || {};
      const expected =
        role === "admin"
          ? s.deletePassword || DEFAULT_ADMIN_PASSWORD
          : s.workerPassword || DEFAULT_WORKER_PASSWORD;
      if (password !== expected) {
        return res.status(403).json({ ok: false, wrongPassword: true, error: "Incorrect password." });
      }
      return res.status(200).json({ ok: true, role });
    }

    if (action === "deleteOrder") {
      const { id, password } = body;
      const configRow = await getConfigRow();
      const expected = (configRow.settings && configRow.settings.deletePassword) || DEFAULT_ADMIN_PASSWORD;
      if (password !== expected) {
        return res.status(403).json({ ok: false, wrongPassword: true, error: "Incorrect password." });
      }
      await sbFetch(`orders?id=eq.${encodeURIComponent(id)}`, {
        method: "DELETE"
      });
      return res.status(200).json({ ok: true });
    }

    if (action === "clearOrders") {
      const { password, startIso, endIso, payment, taken, search } = body;
      const configRow = await getConfigRow();
      const expected = (configRow.settings && configRow.settings.deletePassword) || DEFAULT_ADMIN_PASSWORD;
      if (password !== expected) {
        return res.status(403).json({ ok: false, wrongPassword: true, error: "Incorrect password." });
      }
      const filterStr = buildFilterParams({ startIso, endIso, payment, taken, search });
      if (filterStr) {
        await sbFetch(`orders?${filterStr}`, { method: "DELETE" });
      } else {
        await sbFetch("orders?id=neq.__none__", { method: "DELETE" });
      }
      return res.status(200).json({ ok: true });
    }

    if (action === "saveConfig") {
      const { settings, menuOverrides } = body;
      const patch = { updated_at: new Date().toISOString() };
      if (settings !== undefined) patch.settings = settings;
      if (menuOverrides !== undefined) patch.menu_overrides = menuOverrides;

      await sbFetch("app_config?id=eq.default", {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify(patch)
      });
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ ok: false, error: "Unknown action." });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || "Database request failed." });
  }
};
