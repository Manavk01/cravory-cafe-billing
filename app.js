(() => {
  "use strict";

  const STORAGE_KEYS = {
    SETTINGS: "cravory_settings_v1",
    MENU_OVERRIDES: "cravory_menu_overrides_v1",
    ORDERS: "cravory_orders_v1",
    SEQ: "cravory_order_seq_v1"
  };

  // Application State
  const state = {
    settings: loadSettings(),
    menu: buildMenuWithOverrides(),
    activeCategory: "all",
    searchQuery: "",
    cart: [],
    orderType: "Dine-In",
    paymentMode: "Cash",
    discount: 0,
    customerName: "",
    customerPhone: "",
    orderNotes: "",
    orders: loadOrders(),
    orderSeq: loadOrderSeq(),
    modalSelection: null,
    waServer: {
      available: false,
      connected: false,
      status: "offline",
      qrDataUrl: null,
      accountNumber: null,
      lastError: null
    }
  };

  // DOM References
  const el = {
    clockText: document.getElementById("clockText"),
    searchInput: document.getElementById("searchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    categoryBar: document.getElementById("categoryBar"),
    activeCategoryTitle: document.getElementById("activeCategoryTitle"),
    menuCountText: document.getElementById("menuCountText"),
    menuGrid: document.getElementById("menuGrid"),
    cartItemsContainer: document.getElementById("cartItemsContainer"),
    orderNumberDisplay: document.getElementById("orderNumberDisplay"),
    customerNameInput: document.getElementById("customerNameInput"),
    customerPhoneInput: document.getElementById("customerPhoneInput"),
    discountInput: document.getElementById("discountInput"),
    orderNotesInput: document.getElementById("orderNotesInput"),
    totalQtyDisplay: document.getElementById("totalQtyDisplay"),
    subtotalDisplay: document.getElementById("subtotalDisplay"),
    discountLine: document.getElementById("discountLine"),
    discountAmountDisplay: document.getElementById("discountAmountDisplay"),
    grandTotalDisplay: document.getElementById("grandTotalDisplay"),
    sendWhatsappBtn: document.getElementById("sendWhatsappBtn"),
    previewBillBtn: document.getElementById("previewBillBtn"),
    copyBillBtn: document.getElementById("copyBillBtn"),
    clearCartBtn: document.getElementById("clearCartBtn"),
    mobileCartBar: document.getElementById("mobileCartBar"),
    mobileQty: document.getElementById("mobileQty"),
    mobileTotal: document.getElementById("mobileTotal"),
    billPanel: document.getElementById("billPanel"),
    openMobileBillBtn: document.getElementById("openMobileBillBtn"),
    mobileViewBillBtn: document.getElementById("mobileViewBillBtn"),
    closeMobileBillBtn: document.getElementById("closeMobileBillBtn"),
    closeDrawerHandle: document.getElementById("closeDrawerHandle"),
    todayCountBadge: document.getElementById("todayCountBadge"),
    historyBtn: document.getElementById("historyBtn"),
    settingsBtn: document.getElementById("settingsBtn"),
    customItemBtn: document.getElementById("customItemBtn"),
    itemModal: document.getElementById("itemModal"),
    itemModalTitle: document.getElementById("itemModalTitle"),
    itemModalSub: document.getElementById("itemModalSub"),
    itemModalBody: document.getElementById("itemModalBody"),
    itemModalTotal: document.getElementById("itemModalTotal"),
    itemModalConfirmBtn: document.getElementById("itemModalConfirmBtn"),
    customModal: document.getElementById("customModal"),
    customNameInput: document.getElementById("customNameInput"),
    customPriceInput: document.getElementById("customPriceInput"),
    customQtyInput: document.getElementById("customQtyInput"),
    addCustomConfirmBtn: document.getElementById("addCustomConfirmBtn"),
    previewModal: document.getElementById("previewModal"),
    receiptPreviewText: document.getElementById("receiptPreviewText"),
    printReceiptBtn: document.getElementById("printReceiptBtn"),
    previewSendWaBtn: document.getElementById("previewSendWaBtn"),
    historyModal: document.getElementById("historyModal"),
    salesSummaryGrid: document.getElementById("salesSummaryGrid"),
    historyList: document.getElementById("historyList"),
    clearHistoryBtn: document.getElementById("clearHistoryBtn"),
    settingsModal: document.getElementById("settingsModal"),
    shopNameSetting: document.getElementById("shopNameSetting"),
    whatsappSetting: document.getElementById("whatsappSetting"),
    greenApiUrlSetting: document.getElementById("greenApiUrlSetting"),
    greenIdSetting: document.getElementById("greenIdSetting"),
    greenTokenSetting: document.getElementById("greenTokenSetting"),
    callmebotKeySetting: document.getElementById("callmebotKeySetting"),
    menuEditorList: document.getElementById("menuEditorList"),
    resetMenuBtn: document.getElementById("resetMenuBtn"),
    saveSettingsBtn: document.getElementById("saveSettingsBtn"),
    waStatusBtn: document.getElementById("waStatusBtn"),
    waDot: document.getElementById("waDot"),
    waStatusLabel: document.getElementById("waStatusLabel"),
    waModal: document.getElementById("waModal"),
    waModalBody: document.getElementById("waModalBody"),
    waModalFooter: document.getElementById("waModalFooter"),
    toast: document.getElementById("toast")
  };

  // --- Initialization ---
  function init() {
    startClock();
    renderCategories();
    renderMenu();
    renderCart();
    updateHistoryBadge();
    bindEvents();
    startWhatsAppStatusPolling();
  }

  // --- Storage Helpers ---
  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS));
      if (saved && saved.whatsappNumber) {
        const migratedPhone =
          saved.whatsappNumber === "919818381087"
            ? window.CRAVORY_CONFIG.whatsappNumber
            : saved.whatsappNumber;
        return {
          shopName: saved.shopName || window.CRAVORY_CONFIG.shopName,
          whatsappNumber: migratedPhone,
          greenApiUrl: saved.greenApiUrl || "",
          greenIdInstance: saved.greenIdInstance || "",
          greenApiToken: saved.greenApiToken || "",
          callmebotApiKey: saved.callmebotApiKey || ""
        };
      }
    } catch (_) {}
    return {
      shopName: window.CRAVORY_CONFIG.shopName,
      whatsappNumber: window.CRAVORY_CONFIG.whatsappNumber,
      greenApiUrl: "",
      greenIdInstance: "",
      greenApiToken: "",
      callmebotApiKey: ""
    };
  }

  function hasCloudDirectConfig() {
    return Boolean(
      (state.settings.greenIdInstance && state.settings.greenApiToken) ||
        state.settings.callmebotApiKey
    );
  }

  function loadMenuOverrides() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.MENU_OVERRIDES)) || {};
    } catch (_) {
      return {};
    }
  }

  function buildMenuWithOverrides() {
    const overrides = loadMenuOverrides();
    return window.DEFAULT_MENU_ITEMS.map((item) => {
      const clone = JSON.parse(JSON.stringify(item));
      const ov = overrides[item.id];
      if (ov) {
        if (ov.price !== undefined) clone.price = Number(ov.price);
        if (ov.sizes) clone.sizes = { ...clone.sizes, ...ov.sizes };
        if (ov.priceNote === "") delete clone.priceNote;
      }
      return clone;
    });
  }

  function loadOrders() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS)) || [];
    } catch (_) {
      return [];
    }
  }

  function loadOrderSeq() {
    const todayKey = getTodayDateKey();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.SEQ));
      if (saved && saved.dateKey === todayKey && Number.isFinite(saved.seq)) {
        return saved;
      }
    } catch (_) {}
    return { dateKey: todayKey, seq: 101 };
  }

  function saveOrderSeq() {
    localStorage.setItem(STORAGE_KEYS.SEQ, JSON.stringify(state.orderSeq));
  }

  function getTodayDateKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getCurrentBillNumber() {
    return `CC-${state.orderSeq.seq}`;
  }

  // --- Formatting Helpers ---
  function formatCurrency(amount) {
    const num = Math.max(0, Math.round(Number(amount) || 0));
    return `${window.CRAVORY_CONFIG.currency}${num}`;
  }

  function formatTimestamp(date = new Date()) {
    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  }

  function startClock() {
    const tick = () => {
      const now = new Date();
      el.clockText.textContent = now.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      });
    };
    tick();
    setInterval(tick, 1000);
  }

  // --- Rendering Categories & Menu ---
  function renderCategories() {
    el.categoryBar.innerHTML = "";
    window.CRAVORY_CATEGORIES.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cat-pill${state.activeCategory === cat.id ? " active" : ""}`;
      btn.innerHTML = `<span>${cat.icon}</span><span>${cat.name}</span>`;
      btn.addEventListener("click", () => {
        state.activeCategory = cat.id;
        renderCategories();
        renderMenu();
      });
      el.categoryBar.appendChild(btn);
    });
  }

  function getCategoryName(catId) {
    const found = window.CRAVORY_CATEGORIES.find((c) => c.id === catId);
    return found ? found.name : catId;
  }

  function getFilteredMenu() {
    const q = state.searchQuery.trim().toLowerCase();
    return state.menu.filter((item) => {
      const catMatch = state.activeCategory === "all" || item.category === state.activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        getCategoryName(item.category).toLowerCase().includes(q)
      );
    });
  }

  function getItemCartQty(itemId) {
    return state.cart
      .filter((c) => c.itemId === itemId)
      .reduce((sum, c) => sum + c.qty, 0);
  }

  function renderMenu() {
    const items = getFilteredMenu();
    const catTitle = getCategoryName(state.activeCategory);
    el.activeCategoryTitle.textContent = state.searchQuery.trim()
      ? `Search: "${state.searchQuery.trim()}"`
      : catTitle;
    el.menuCountText.textContent = `Showing ${items.length} item${items.length === 1 ? "" : "s"}`;

    if (items.length === 0) {
      el.menuGrid.innerHTML = `
        <div class="empty-menu">
          <p><strong>No matching menu items found.</strong></p>
          <p style="margin-top:6px;font-size:0.85rem;">Try another search word or click "+ Custom Item" to add a special item.</p>
        </div>
      `;
      return;
    }

    el.menuGrid.innerHTML = "";
    items.forEach((item) => {
      const qtyInCart = getItemCartQty(item.id);
      const card = document.createElement("article");
      card.className = `menu-card${qtyInCart > 0 ? " in-cart" : ""}`;

      const noteHtml = item.priceNote
        ? `<div class="card-note">⚠ ${escapeHtml(item.priceNote)}</div>`
        : "";

      const badgeHtml =
        qtyInCart > 0 ? `<span class="cart-qty-badge">${qtyInCart}</span>` : "";

      let actionsHtml = "";
      if (item.sizes) {
        actionsHtml = `
          <button type="button" class="add-pill primary-fill" data-action="add-size" data-size="Regular">
            <span class="size-lbl">Reg</span>
            <span>${formatCurrency(item.sizes.Regular)}</span>
          </button>
          <button type="button" class="add-pill primary-fill" data-action="add-size" data-size="Large">
            <span class="size-lbl">Lrg</span>
            <span>${formatCurrency(item.sizes.Large)}</span>
          </button>
        `;
      } else if (item.variants) {
        actionsHtml = `
          <button type="button" class="add-pill primary-fill" data-action="open-modal">
            <span>Choose Flavor</span>
            <span>${formatCurrency(item.price)} +</span>
          </button>
        `;
      } else if (item.addons && item.addons.length > 0) {
        const addon = item.addons[0];
        actionsHtml = `
          <button type="button" class="add-pill primary-fill" data-action="add-plain">
            <span>Add</span>
            <span>${formatCurrency(item.price)}</span>
          </button>
          <button type="button" class="add-pill" data-action="add-with-addon" title="${escapeHtml(addon.name)}">
            <span class="size-lbl">+${escapeHtml(addon.name.replace("Add ", ""))}</span>
            <span>${formatCurrency(item.price + addon.price)}</span>
          </button>
        `;
      } else {
        actionsHtml = `
          <button type="button" class="add-pill primary-fill" data-action="add-plain">
            <span>+ Add to Bill</span>
            <span>${formatCurrency(item.price)}</span>
          </button>
        `;
      }

      card.innerHTML = `
        <div class="card-top">
          <div>
            <span class="card-cat-tag">${escapeHtml(getCategoryName(item.category))}</span>
            <h3 class="card-title">${escapeHtml(item.name)}</h3>
            ${noteHtml}
          </div>
          ${badgeHtml}
        </div>
        <div class="card-actions">${actionsHtml}</div>
      `;

      // Bind card button events
      card.querySelectorAll("button[data-action]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const action = btn.dataset.action;
          if (action === "add-plain") {
            addToCart({
              itemId: item.id,
              name: item.name,
              unitPrice: item.price,
              variantLabel: ""
            });
          } else if (action === "add-size") {
            const size = btn.dataset.size;
            addToCart({
              itemId: item.id,
              name: item.name,
              unitPrice: item.sizes[size],
              variantLabel: size
            });
          } else if (action === "add-with-addon") {
            const addon = item.addons[0];
            addToCart({
              itemId: item.id,
              name: item.name,
              unitPrice: item.price + addon.price,
              variantLabel: addon.name
            });
          } else if (action === "open-modal") {
            openItemModal(item);
          }
        });
      });

      el.menuGrid.appendChild(card);
    });
  }

  // --- Cart Logic ---
  function addToCart({ itemId, name, unitPrice, variantLabel = "", qty = 1 }) {
    const key = `${itemId}__${variantLabel}__${unitPrice}`;
    const existing = state.cart.find((c) => c.key === key);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({
        key,
        itemId,
        name,
        variantLabel,
        unitPrice: Number(unitPrice),
        qty
      });
    }
    renderCart();
    renderMenu();
    showToast(`Added ${name}${variantLabel ? ` (${variantLabel})` : ""}`);
  }

  function updateCartQty(key, delta) {
    const idx = state.cart.findIndex((c) => c.key === key);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
    renderCart();
    renderMenu();
  }

  function removeCartItem(key) {
    state.cart = state.cart.filter((c) => c.key !== key);
    renderCart();
    renderMenu();
  }

  function calculateTotals() {
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const discount = Math.min(subtotal, Math.max(0, Number(state.discount) || 0));
    const grandTotal = Math.max(0, subtotal - discount);
    return { totalQty, subtotal, discount, grandTotal };
  }

  function renderCart() {
    el.orderNumberDisplay.textContent = `Bill #${getCurrentBillNumber()}`;
    const { totalQty, subtotal, discount, grandTotal } = calculateTotals();

    if (state.cart.length === 0) {
      el.cartItemsContainer.innerHTML = `
        <div class="empty-cart">
          <div class="empty-cart-icon">🧾</div>
          <p class="empty-cart-title">No items added yet</p>
          <p class="empty-cart-sub">Tap any item from the menu to start building the bill.</p>
        </div>
      `;
    } else {
      el.cartItemsContainer.innerHTML = "";
      state.cart.forEach((item) => {
        const row = document.createElement("div");
        row.className = "cart-item";
        row.innerHTML = `
          <div>
            <div class="cart-item-name">${escapeHtml(item.name)}</div>
            <div class="cart-item-meta">
              ${item.variantLabel ? `${escapeHtml(item.variantLabel)} • ` : ""}${formatCurrency(item.unitPrice)} each
            </div>
          </div>
          <div class="cart-item-controls">
            <div class="qty-stepper">
              <button type="button" data-step="-1" aria-label="Decrease">−</button>
              <span>${item.qty}</span>
              <button type="button" data-step="1" aria-label="Increase">+</button>
            </div>
            <div class="cart-item-price">${formatCurrency(item.unitPrice * item.qty)}</div>
            <button type="button" class="remove-item-btn" aria-label="Remove item">🗑️</button>
          </div>
        `;
        row.querySelector('[data-step="-1"]').addEventListener("click", () => updateCartQty(item.key, -1));
        row.querySelector('[data-step="1"]').addEventListener("click", () => updateCartQty(item.key, 1));
        row.querySelector(".remove-item-btn").addEventListener("click", () => removeCartItem(item.key));
        el.cartItemsContainer.appendChild(row);
      });
    }

    el.totalQtyDisplay.textContent = totalQty;
    el.subtotalDisplay.textContent = formatCurrency(subtotal);

    if (discount > 0) {
      el.discountLine.classList.remove("hidden");
      el.discountAmountDisplay.textContent = `-${formatCurrency(discount)}`;
    } else {
      el.discountLine.classList.add("hidden");
    }

    el.grandTotalDisplay.textContent = formatCurrency(grandTotal);

    const hasItems = state.cart.length > 0;
    el.sendWhatsappBtn.disabled = !hasItems;
    el.previewBillBtn.disabled = !hasItems;
    el.copyBillBtn.disabled = !hasItems;

    // Mobile Bar
    el.mobileQty.textContent = totalQty;
    el.mobileTotal.textContent = formatCurrency(grandTotal);
    el.mobileCartBar.classList.toggle("hidden", !hasItems);
  }

  // --- Variant / Add-on Modal (Waffles, Mini Pancakes) ---
  function openItemModal(item) {
    state.modalSelection = {
      item,
      variant: item.variants ? item.variants[0] : "",
      selectedAddons: new Set()
    };

    el.itemModalTitle.textContent = item.name;
    el.itemModalSub.textContent = `Base price: ${formatCurrency(item.price)}`;
    renderItemModalBody();
    el.itemModal.classList.remove("hidden");
  }

  function renderItemModalBody() {
    const { item, variant, selectedAddons } = state.modalSelection;
    let html = "";

    if (item.variants && item.variants.length) {
      html += `<div><div class="modal-group-title">Select Flavor / Style</div><div class="option-grid">`;
      item.variants.forEach((v) => {
        html += `<button type="button" class="option-btn${variant === v ? " selected" : ""}" data-variant="${escapeHtml(v)}">
          <span>${escapeHtml(v)}</span>
          <span>${variant === v ? "✓" : ""}</span>
        </button>`;
      });
      html += `</div></div>`;
    }

    if (item.addons && item.addons.length) {
      html += `<div><div class="modal-group-title">Optional Add-ons</div><div class="option-grid">`;
      item.addons.forEach((ad) => {
        const active = selectedAddons.has(ad.name);
        html += `<button type="button" class="option-btn${active ? " selected" : ""}" data-addon="${escapeHtml(ad.name)}">
          <span>${escapeHtml(ad.name)}</span>
          <span>+${formatCurrency(ad.price)}</span>
        </button>`;
      });
      html += `</div></div>`;
    }

    el.itemModalBody.innerHTML = html;

    el.itemModalBody.querySelectorAll("[data-variant]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.modalSelection.variant = btn.dataset.variant;
        renderItemModalBody();
      });
    });

    el.itemModalBody.querySelectorAll("[data-addon]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const adName = btn.dataset.addon;
        if (state.modalSelection.selectedAddons.has(adName)) {
          state.modalSelection.selectedAddons.delete(adName);
        } else {
          state.modalSelection.selectedAddons.add(adName);
        }
        renderItemModalBody();
      });
    });

    el.itemModalTotal.textContent = formatCurrency(getModalCurrentPrice());
  }

  function getModalCurrentPrice() {
    const { item, selectedAddons } = state.modalSelection;
    let total = item.price;
    if (item.addons) {
      item.addons.forEach((ad) => {
        if (selectedAddons.has(ad.name)) total += ad.price;
      });
    }
    return total;
  }

  // --- WhatsApp Bill Formatting & Order Submission ---
  function buildBillData(timestampDate = new Date()) {
    const { totalQty, subtotal, discount, grandTotal } = calculateTotals();
    return {
      orderNumber: getCurrentBillNumber(),
      timestampIso: timestampDate.toISOString(),
      timestampText: formatTimestamp(timestampDate),
      shopName: state.settings.shopName || "CRAVORY CAFE",
      orderType: state.orderType,
      customerName: el.customerNameInput.value.trim(),
      customerPhone: el.customerPhoneInput.value.trim(),
      paymentMode: state.paymentMode,
      notes: el.orderNotesInput.value.trim(),
      items: state.cart.map((c) => ({ ...c })),
      totalQty,
      subtotal,
      discount,
      total: grandTotal
    };
  }

  function formatWhatsAppBill(bill) {
    const lines = [];
    lines.push(`*${bill.shopName} - ORDER BILL*`);
    lines.push(`━━━━━━━━━━━━━━━━━━━━`);
    lines.push(`*Bill No:* #${bill.orderNumber}`);
    lines.push(`*Order Time:* ${bill.timestampText}`);
    lines.push(`*Order Type:* ${bill.orderType}`);
    if (bill.customerName) {
      lines.push(`*Table / Customer:* ${bill.customerName}`);
    }
    if (bill.customerPhone) {
      lines.push(`*Customer Ph:* ${bill.customerPhone}`);
    }
    lines.push(`━━━━━━━━━━━━━━━━━━━━`);
    lines.push(`*ITEMS ORDERED (${bill.totalQty}):*`);

    bill.items.forEach((item, idx) => {
      const label = item.variantLabel ? ` (${item.variantLabel})` : "";
      const lineTotal = item.unitPrice * item.qty;
      lines.push(`${idx + 1}. ${item.qty}x ${item.name}${label} — ₹${lineTotal}`);
    });

    lines.push(`━━━━━━━━━━━━━━━━━━━━`);
    lines.push(`Subtotal: ₹${bill.subtotal}`);
    if (bill.discount > 0) {
      lines.push(`Discount: -₹${bill.discount}`);
    }
    lines.push(`*GRAND TOTAL: ₹${bill.total}*`);
    lines.push(`*Payment Mode:* ${bill.paymentMode}`);
    if (bill.notes) {
      lines.push(`*Note:* ${bill.notes}`);
    }
    lines.push(`━━━━━━━━━━━━━━━━━━━━`);
    lines.push(`Thank you for visiting ${bill.shopName}!`);
    return lines.join("\n");
  }

  async function sendViaCloudApi(phone, message) {
    const endpoints = ["/api/send-whatsapp", "/.netlify/functions/send-whatsapp"];
    let lastError = "Cloud WhatsApp endpoint not found.";

    for (const endpoint of endpoints) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone,
            message,
            greenApiUrl: state.settings.greenApiUrl || "",
            greenIdInstance: state.settings.greenIdInstance || "",
            greenApiToken: state.settings.greenApiToken || "",
            apiKey: state.settings.callmebotApiKey || ""
          })
        });
        if (res.status === 404 || res.status === 405) continue;
        const data = await res.json();
        if (res.ok && data.ok) return { ok: true };
        lastError = data.error || `Error ${res.status}`;
        return { ok: false, error: lastError };
      } catch (err) {
        lastError = err.message;
      }
    }
    return { ok: false, error: lastError };
  }

  async function sendOrderOnWhatsApp(forceRedirect = false) {
    if (state.cart.length === 0) return;

    const bill = buildBillData(new Date());
    const messageText = formatWhatsAppBill(bill);
    bill.whatsappText = messageText;
    const phone = cleanWhatsAppNumber(state.settings.whatsappNumber);

    // 1. Try Cloud Direct Send via GREEN-API or CallMeBot (works 24/7 on Vercel/Netlify with zero laptop!)
    if (!forceRedirect && hasCloudDirectConfig()) {
      const originalLabel = el.sendWhatsappBtn.innerHTML;
      el.sendWhatsappBtn.disabled = true;
      el.sendWhatsappBtn.textContent = "Sending to WhatsApp...";
      try {
        const cloudResult = await sendViaCloudApi(phone, messageText);
        if (cloudResult.ok) {
          finalizeOrderLocally(bill);
          showToast(`✅ Bill #${bill.orderNumber} sent directly to WhatsApp!`);
          return;
        }
        showToast(`Cloud WhatsApp failed: ${cloudResult.error}`);
      } finally {
        el.sendWhatsappBtn.innerHTML = originalLabel;
        el.sendWhatsappBtn.disabled = state.cart.length === 0;
      }
      return;
    }

    // 2. Try direct background send via local Node.js server (whatsapp-web.js)
    if (!forceRedirect && state.waServer.available) {
      if (!state.waServer.connected) {
        openWaModal(true);
        showToast("Scan the WhatsApp QR code once to send directly!");
        return;
      }

      const originalLabel = el.sendWhatsappBtn.innerHTML;
      el.sendWhatsappBtn.disabled = true;
      el.sendWhatsappBtn.textContent = "Sending to WhatsApp...";

      try {
        const res = await fetch("/api/whatsapp/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone, message: messageText, bill })
        });
        const data = await res.json();

        if (res.ok && data.ok) {
          finalizeOrderLocally(bill);
          showToast(`✅ Bill #${bill.orderNumber} sent directly to WhatsApp!`);
          return;
        }

        if (data.needsAuth) {
          openWaModal(true);
          showToast("Please scan WhatsApp QR code to connect.");
          return;
        }

        throw new Error(data.error || "Send failed");
      } catch (err) {
        showToast(`Direct send failed: ${err.message}`);
      } finally {
        el.sendWhatsappBtn.innerHTML = originalLabel;
        el.sendWhatsappBtn.disabled = state.cart.length === 0;
      }
      return;
    }

    // Fallback: Open WhatsApp wa.me link (used when running without local server)
    finalizeOrderLocally(bill);
    const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(messageText)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    showToast(`Bill #${bill.orderNumber} saved & opened in WhatsApp!`);
  }

  function finalizeOrderLocally(bill) {
    state.orders.unshift(bill);
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(state.orders));
    state.orderSeq.seq += 1;
    saveOrderSeq();
    updateHistoryBadge();

    resetCurrentOrder();
    el.previewModal.classList.add("hidden");
    el.waModal.classList.add("hidden");
    el.billPanel.classList.remove("mobile-open");
  }

  // --- Local WhatsApp Server Polling & QR Modal ---
  function startWhatsAppStatusPolling() {
    if (window.location.protocol === "file:") {
      updateWaIndicator();
      return;
    }
    fetchWaStatus();
    setInterval(fetchWaStatus, 3000);
  }

  async function fetchWaStatus() {
    try {
      const res = await fetch("/api/whatsapp/status", { cache: "no-store" });
      if (!res.ok) throw new Error("No server");
      const data = await res.json();
      state.waServer = {
        available: true,
        connected: Boolean(data.connected),
        status: data.status || "initializing",
        qrDataUrl: data.qrDataUrl || null,
        accountNumber: data.accountNumber || null,
        lastError: data.lastError || null
      };
    } catch (_) {
      state.waServer = {
        available: false,
        connected: false,
        status: "offline",
        qrDataUrl: null,
        accountNumber: null,
        lastError: null
      };
    }
    updateWaIndicator();
    if (!el.waModal.classList.contains("hidden")) {
      renderWaModalContent(state.cart.length > 0);
    }
  }

  function updateWaIndicator() {
    el.waDot.classList.remove("connected", "offline");
    if (hasCloudDirectConfig()) {
      el.waDot.classList.add("connected");
      el.waStatusLabel.textContent = "WA Cloud ✓";
    } else if (!state.waServer.available) {
      el.waDot.classList.add("offline");
      el.waStatusLabel.textContent = "WA Setup";
    } else if (state.waServer.connected) {
      el.waDot.classList.add("connected");
      el.waStatusLabel.textContent = "WA Direct ✓";
    } else if (state.waServer.status === "qr") {
      el.waStatusLabel.textContent = "Scan WA QR";
    } else {
      el.waStatusLabel.textContent = "WA Connecting";
    }
  }

  function openWaModal(hasPendingBill = false) {
    renderWaModalContent(hasPendingBill);
    el.waModal.classList.remove("hidden");
  }

  function renderWaModalContent(hasPendingBill) {
    const wa = state.waServer;
    if (hasCloudDirectConfig()) {
      const providerLabel =
        state.settings.greenIdInstance && state.settings.greenApiToken
          ? "GREEN-API"
          : "CallMeBot";
      el.waModalBody.innerHTML = `
        <div class="wa-connected-card">
          <p style="font-size:1.05rem;font-weight:700;">✅ Cloud Direct Active (${providerLabel})</p>
          <p style="font-size:0.82rem;margin-top:6px;">
            Bills send directly to <strong>${escapeHtml(state.settings.whatsappNumber)}</strong> from anywhere — no laptop needed!
          </p>
        </div>
      `;
    } else if (!wa.available) {
      el.waModalBody.innerHTML = `
        <div class="qr-box">
          <p><strong>Free Cloud Direct Setup (No Laptop Needed!)</strong></p>
          <p style="font-size:0.82rem;color:var(--text-muted);text-align:left;line-height:1.55;">
            1. Create a free account at <strong>green-api.com</strong> (Developer Plan — ₹0/month, free up to 3 chats).<br/>
            2. Create an instance &amp; scan the QR code once with WhatsApp.<br/>
            3. Copy your <strong>apiUrl</strong>, <strong>idInstance</strong>, and <strong>apiTokenInstance</strong>.<br/>
            4. Paste them inside <strong>Menu / Setup</strong>!
          </p>
        </div>
      `;
    } else if (wa.connected) {
      el.waModalBody.innerHTML = `
        <div class="wa-connected-card">
          <p style="font-size:1.1rem;font-weight:700;">✅ WhatsApp Connected</p>
          <p style="font-size:0.86rem;margin-top:4px;">
            Linked number: <strong>${escapeHtml(wa.accountNumber || "Active Session")}</strong>
          </p>
          <p style="font-size:0.8rem;margin-top:6px;">
            All bills will send directly to <strong>${escapeHtml(state.settings.whatsappNumber)}</strong> in the background without leaving this page.
          </p>
        </div>
      `;
    } else if (wa.status === "qr" && wa.qrDataUrl) {
      el.waModalBody.innerHTML = `
        <div class="qr-box">
          <img src="${wa.qrDataUrl}" alt="WhatsApp Link QR Code" />
          <p style="font-size:0.86rem;font-weight:700;">Scan once to enable Direct Sending</p>
          <p style="font-size:0.8rem;color:var(--text-muted);">
            Open WhatsApp on your phone → <strong>Linked Devices</strong> → <strong>Link a Device</strong> → Point camera here.
          </p>
        </div>
      `;
    } else {
      el.waModalBody.innerHTML = `
        <div class="qr-box">
          <p><strong>${wa.status === "error" ? "WhatsApp Error" : "Starting WhatsApp Session..."}</strong></p>
          <p style="font-size:0.82rem;color:var(--text-muted);">
            ${escapeHtml(wa.lastError || "Please wait a few seconds for the QR code to appear.")}
          </p>
        </div>
      `;
    }

    el.waModalFooter.innerHTML = "";
    if (!hasCloudDirectConfig() && !wa.available) {
      const setupBtn = document.createElement("button");
      setupBtn.type = "button";
      setupBtn.className = "btn btn-outline";
      setupBtn.textContent = "Open Menu / Setup";
      setupBtn.addEventListener("click", () => {
        el.waModal.classList.add("hidden");
        openSettingsModal();
      });
      el.waModalFooter.appendChild(setupBtn);
    } else if (wa.available && wa.connected) {
      const logoutBtn = document.createElement("button");
      logoutBtn.type = "button";
      logoutBtn.className = "btn btn-ghost-danger";
      logoutBtn.textContent = "Disconnect Account";
      logoutBtn.addEventListener("click", async () => {
        await fetch("/api/whatsapp/logout", { method: "POST" });
        fetchWaStatus();
      });
      el.waModalFooter.appendChild(logoutBtn);
    } else if (hasPendingBill) {
      const fallbackBtn = document.createElement("button");
      fallbackBtn.type = "button";
      fallbackBtn.className = "btn btn-outline";
      fallbackBtn.textContent = "Send via WhatsApp Redirect Now";
      fallbackBtn.addEventListener("click", () => sendOrderOnWhatsApp(true));
      el.waModalFooter.appendChild(fallbackBtn);
    }

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "btn btn-primary";
    closeBtn.textContent = "Close";
    closeBtn.addEventListener("click", () => el.waModal.classList.add("hidden"));
    el.waModalFooter.appendChild(closeBtn);
  }

  function resetCurrentOrder() {
    state.cart = [];
    state.discount = 0;
    el.discountInput.value = "0";
    el.customerNameInput.value = "";
    el.customerPhoneInput.value = "";
    el.orderNotesInput.value = "";
    renderCart();
    renderMenu();
  }

  function cleanWhatsAppNumber(raw) {
    let digits = String(raw || "").replace(/\D/g, "");
    if (digits.length === 10) digits = `91${digits}`;
    return digits || "918851185643";
  }

  // --- History & Sales Modal ---
  function updateHistoryBadge() {
    const todayPrefix = formatTimestamp(new Date()).split(",")[0];
    const todayCount = state.orders.filter((o) =>
      String(o.timestampText || "").startsWith(todayPrefix)
    ).length;
    el.todayCountBadge.textContent = todayCount;
  }

  function openHistoryModal() {
    const todayPrefix = formatTimestamp(new Date()).split(",")[0];
    const todayOrders = state.orders.filter((o) =>
      String(o.timestampText || "").startsWith(todayPrefix)
    );
    const todayTotal = todayOrders.reduce((s, o) => s + (o.total || 0), 0);
    const cashTotal = todayOrders
      .filter((o) => o.paymentMode === "Cash")
      .reduce((s, o) => s + (o.total || 0), 0);
    const upiTotal = todayOrders
      .filter((o) => o.paymentMode === "UPI")
      .reduce((s, o) => s + (o.total || 0), 0);

    el.salesSummaryGrid.innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Today's Orders</div>
        <div class="stat-value">${todayOrders.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Today's Sales</div>
        <div class="stat-value">${formatCurrency(todayTotal)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Cash</div>
        <div class="stat-value">${formatCurrency(cashTotal)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">UPI</div>
        <div class="stat-value">${formatCurrency(upiTotal)}</div>
      </div>
    `;

    if (state.orders.length === 0) {
      el.historyList.innerHTML = `<p style="color:var(--text-muted);text-align:center;padding:24px 0;">No orders sent yet.</p>`;
    } else {
      el.historyList.innerHTML = "";
      state.orders.slice(0, 50).forEach((ord) => {
        const card = document.createElement("div");
        card.className = "history-card";
        const summary = (ord.items || [])
          .map((i) => `${i.qty}x ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ""}`)
          .join(", ");
        card.innerHTML = `
          <div class="history-card-top">
            <div>
              <strong>#${escapeHtml(ord.orderNumber)}</strong> • ${escapeHtml(ord.orderType)}
              ${ord.customerName ? ` • ${escapeHtml(ord.customerName)}` : ""}
            </div>
            <div>
              <span class="card-cat-tag">${escapeHtml(ord.paymentMode)}</span>
              <strong>${formatCurrency(ord.total)}</strong>
            </div>
          </div>
          <div class="history-items-summary">🕒 ${escapeHtml(ord.timestampText)}</div>
          <div class="history-items-summary">${escapeHtml(summary)}</div>
          <div class="history-actions">
            <button type="button" class="btn btn-outline-sm" data-resend>💬 Re-send WhatsApp</button>
            <button type="button" class="btn btn-outline-sm" data-copy>📋 Copy Bill</button>
          </div>
        `;
        card.querySelector("[data-resend]").addEventListener("click", () => {
          const phone = cleanWhatsAppNumber(state.settings.whatsappNumber);
          const text = ord.whatsappText || formatWhatsAppBill(ord);
          window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
        });
        card.querySelector("[data-copy]").addEventListener("click", () => {
          copyToClipboard(ord.whatsappText || formatWhatsAppBill(ord));
        });
        el.historyList.appendChild(card);
      });
    }

    el.historyModal.classList.remove("hidden");
  }

  // --- Settings & Price Editor ---
  function openSettingsModal() {
    el.shopNameSetting.value = state.settings.shopName;
    el.whatsappSetting.value = state.settings.whatsappNumber;
    el.greenApiUrlSetting.value = state.settings.greenApiUrl || "";
    el.greenIdSetting.value = state.settings.greenIdInstance || "";
    el.greenTokenSetting.value = state.settings.greenApiToken || "";
    el.callmebotKeySetting.value = state.settings.callmebotApiKey || "";
    renderMenuEditor();
    el.settingsModal.classList.remove("hidden");
  }

  function renderMenuEditor() {
    el.menuEditorList.innerHTML = "";
    state.menu.forEach((item) => {
      const row = document.createElement("div");
      row.className = "editor-row";

      let inputsHtml = "";
      if (item.sizes) {
        inputsHtml = `
          <label>Reg ₹ <input type="number" min="1" data-id="${item.id}" data-size="Regular" value="${item.sizes.Regular}"></label>
          <label>Lrg ₹ <input type="number" min="1" data-id="${item.id}" data-size="Large" value="${item.sizes.Large}"></label>
        `;
      } else {
        inputsHtml = `
          <label>₹ <input type="number" min="1" data-id="${item.id}" data-single="1" value="${item.price}"></label>
        `;
      }

      row.innerHTML = `
        <div>
          <div class="editor-item-info">${escapeHtml(item.name)}</div>
          <div class="editor-item-cat">${escapeHtml(getCategoryName(item.category))}${item.priceNote ? " • Check price" : ""}</div>
        </div>
        <div class="editor-price-inputs">${inputsHtml}</div>
      `;
      el.menuEditorList.appendChild(row);
    });
  }

  function saveSettingsAndPrices() {
    const newShop = el.shopNameSetting.value.trim() || "CRAVORY CAFE";
    const newPhone = cleanWhatsAppNumber(el.whatsappSetting.value);
    const greenApiUrl = el.greenApiUrlSetting.value.trim();
    const greenIdInstance = el.greenIdSetting.value.trim();
    const greenApiToken = el.greenTokenSetting.value.trim();
    const newApiKey = el.callmebotKeySetting.value.trim();
    state.settings = {
      shopName: newShop,
      whatsappNumber: newPhone,
      greenApiUrl,
      greenIdInstance,
      greenApiToken,
      callmebotApiKey: newApiKey
    };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
    updateWaIndicator();

    const overrides = loadMenuOverrides();
    el.menuEditorList.querySelectorAll("input").forEach((inp) => {
      const id = inp.dataset.id;
      const val = Math.max(1, Number(inp.value) || 0);
      const orig = window.DEFAULT_MENU_ITEMS.find((i) => i.id === id);
      if (!orig) return;

      if (inp.dataset.single) {
        if (val !== orig.price) {
          overrides[id] = { ...(overrides[id] || {}), price: val, priceNote: "" };
        } else if (overrides[id]) {
          delete overrides[id].price;
        }
      } else if (inp.dataset.size) {
        const sizeKey = inp.dataset.size;
        if (val !== orig.sizes[sizeKey]) {
          overrides[id] = overrides[id] || {};
          overrides[id].sizes = { ...(overrides[id].sizes || {}), [sizeKey]: val };
        }
      }
    });

    localStorage.setItem(STORAGE_KEYS.MENU_OVERRIDES, JSON.stringify(overrides));
    state.menu = buildMenuWithOverrides();
    renderMenu();
    el.settingsModal.classList.add("hidden");
    showToast("Shop settings & menu prices saved!");
  }

  // --- Utilities ---
  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast("Bill copied to clipboard!"),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    showToast("Bill copied to clipboard!");
  }

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add("hidden"), 2400);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // --- Event Listeners ---
  function bindEvents() {
    el.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      el.clearSearchBtn.classList.toggle("hidden", !state.searchQuery);
      renderMenu();
    });

    el.clearSearchBtn.addEventListener("click", () => {
      state.searchQuery = "";
      el.searchInput.value = "";
      el.clearSearchBtn.classList.add("hidden");
      renderMenu();
    });

    document.querySelectorAll("[data-order-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.orderType = btn.dataset.orderType;
        document.querySelectorAll("[data-order-type]").forEach((b) =>
          b.classList.toggle("active", b === btn)
        );
      });
    });

    document.querySelectorAll("[data-payment]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.paymentMode = btn.dataset.payment;
        document.querySelectorAll("[data-payment]").forEach((b) =>
          b.classList.toggle("active", b === btn)
        );
      });
    });

    el.discountInput.addEventListener("input", (e) => {
      state.discount = Math.max(0, Number(e.target.value) || 0);
      renderCart();
    });

    el.clearCartBtn.addEventListener("click", () => {
      if (state.cart.length === 0) return;
      resetCurrentOrder();
      showToast("Current bill cleared");
    });

    el.sendWhatsappBtn.addEventListener("click", () => sendOrderOnWhatsApp(false));
    el.previewSendWaBtn.addEventListener("click", () => sendOrderOnWhatsApp(false));
    el.waStatusBtn.addEventListener("click", () => openWaModal(state.cart.length > 0));

    el.previewBillBtn.addEventListener("click", () => {
      const bill = buildBillData(new Date());
      el.receiptPreviewText.textContent = formatWhatsAppBill(bill);
      el.previewModal.classList.remove("hidden");
    });

    el.copyBillBtn.addEventListener("click", () => {
      const bill = buildBillData(new Date());
      copyToClipboard(formatWhatsAppBill(bill));
    });

    el.printReceiptBtn.addEventListener("click", () => window.print());

    // Mobile drawer controls
    const openDrawer = () => el.billPanel.classList.add("mobile-open");
    const closeDrawer = () => el.billPanel.classList.remove("mobile-open");
    el.openMobileBillBtn.addEventListener("click", openDrawer);
    el.mobileViewBillBtn.addEventListener("click", openDrawer);
    el.closeMobileBillBtn.addEventListener("click", closeDrawer);
    el.closeDrawerHandle.addEventListener("click", closeDrawer);

    // Item Variant Modal confirm
    el.itemModalConfirmBtn.addEventListener("click", () => {
      const { item, variant, selectedAddons } = state.modalSelection;
      const addonList = Array.from(selectedAddons);
      const labelParts = [];
      if (variant) labelParts.push(variant);
      if (addonList.length) labelParts.push(...addonList);
      addToCart({
        itemId: item.id,
        name: item.name,
        unitPrice: getModalCurrentPrice(),
        variantLabel: labelParts.join(" + ")
      });
      el.itemModal.classList.add("hidden");
    });

    // Custom Item Modal
    el.customItemBtn.addEventListener("click", () => {
      el.customNameInput.value = "";
      el.customPriceInput.value = "";
      el.customQtyInput.value = "1";
      el.customModal.classList.remove("hidden");
      setTimeout(() => el.customNameInput.focus(), 50);
    });

    el.addCustomConfirmBtn.addEventListener("click", () => {
      const name = el.customNameInput.value.trim();
      const price = Number(el.customPriceInput.value);
      const qty = Math.max(1, parseInt(el.customQtyInput.value, 10) || 1);
      if (!name || !price || price <= 0) {
        showToast("Please enter item name and valid price");
        return;
      }
      addToCart({
        itemId: `custom-${Date.now()}`,
        name,
        unitPrice: price,
        variantLabel: "Custom",
        qty
      });
      el.customModal.classList.add("hidden");
    });

    // History & Settings
    el.historyBtn.addEventListener("click", openHistoryModal);
    el.clearHistoryBtn.addEventListener("click", () => {
      state.orders = [];
      localStorage.removeItem(STORAGE_KEYS.ORDERS);
      updateHistoryBadge();
      openHistoryModal();
      showToast("Order history cleared");
    });

    el.settingsBtn.addEventListener("click", openSettingsModal);
    el.saveSettingsBtn.addEventListener("click", saveSettingsAndPrices);
    el.resetMenuBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEYS.MENU_OVERRIDES);
      state.menu = buildMenuWithOverrides();
      renderMenuEditor();
      renderMenu();
      showToast("Menu prices reset to default");
    });

    // Close modal buttons & backdrop clicks
    document.querySelectorAll(".close-modal").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.dataset.close;
        document.getElementById(targetId).classList.add("hidden");
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) {
          backdrop.classList.add("hidden");
        }
      });
    });
  }

  init();
})();
