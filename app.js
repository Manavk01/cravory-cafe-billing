(() => {
  "use strict";

  const STORAGE_KEYS = {
    SETTINGS: "cravory_settings_v2",
    LEGACY_SETTINGS: "cravory_settings_v1",
    MENU_OVERRIDES: "cravory_menu_overrides_v1",
    ORDERS: "cravory_orders_v1",
    HELD_ORDERS: "cravory_held_orders_v1",
    SEQ: "cravory_order_seq_v1",
    DRAFT_CART: "cravory_draft_cart_v1",
    OFFLINE_QUEUE: "cravory_offline_queue_v1",
    DB_CONFIGURED: "cravory_db_configured_v1"
  };

  const SESSION_KEYS = {
    ROLE: "cravory_logged_role_v1"
  };

  const DEFAULT_DELETE_PASSWORD = "1234";
  const DEFAULT_WORKER_PASSWORD = "0000";
  const WORKER_SALES_REVEAL_PASSWORD = "2341";
  const ADMIN_IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes inactivity auto-locks Admin -> Worker

  const MENU_STOCK_SEED_VERSION = 2;

  const INVENTORY_RULE_LABELS = {
    manual: "Manual update only",
    boba_reg: "Auto -1 per Regular Boba",
    boba_lrg: "Auto -1 per Large Boba",
    boba_any: "Auto -1 per Any Boba Drink",
    cold_drinks: "Auto -1 per Cold Coffee / Shake / Cooler",
    cold_drinks_reg: "Auto -1 per Reg Cold Coffee / Shake / Cooler / Mojito",
    cold_drinks_lrg: "Auto -1 per Large Cold Coffee / Shake / Cooler",
    cold_drinks_any: "Auto -1 per Any Cold Drink / Shake / Mojito",
    hot_drinks: "Auto -1 per Hot Coffee / Hot Chocolate",
    wraps_main: "Auto -1 per Veggie / Aloo / Paneer Wrap",
    wraps_special: "Auto -1 per Spinach / Beetroot / Multigrain Wrap",
    pizza_items: "Auto -1 per Pizza",
    pizza_takeaway: "Auto -1 per Takeaway / Delivery Pizza",
    burger_buns: "Auto -1 per Burger",
    burger_veg: "Auto -1 per Veg / Deluxe / Mexican / Avocado Burger",
    cheese_slices: "Auto -1 per Extra Cheese Slice",
    fries_items: "Auto -1 per Fries Dish",
    maggie_packs: "Auto -1 per Maggi Dish",
    brownie_pieces: "Auto -1 per Brownie Dessert",
    food_takeaway: "Auto -1 per Takeaway / Delivery Food"
  };

  const DEFAULT_INVENTORY_ITEMS = [
    { id: "stk-boba-reg", name: "Boba Cups (Regular)", qty: 80, unit: "pcs", minAlert: 25, rule: "boba_reg" },
    { id: "stk-boba-lrg", name: "Boba Cups (Large)", qty: 60, unit: "pcs", minAlert: 20, rule: "boba_lrg" },
    { id: "stk-boba-straw", name: "Fat Boba Straws", qty: 120, unit: "pcs", minAlert: 35, rule: "boba_any" },
    { id: "stk-cold-reg", name: "Cold Cups (Reg — Frappe/Shake/Mojito)", qty: 80, unit: "pcs", minAlert: 25, rule: "cold_drinks_reg" },
    { id: "stk-cold-lrg", name: "Cold Cups (Large — Frappe/Shake/Cooler)", qty: 60, unit: "pcs", minAlert: 20, rule: "cold_drinks_lrg" },
    { id: "stk-cold-straw", name: "Regular Straws & Cold Lids", qty: 140, unit: "pcs", minAlert: 40, rule: "cold_drinks_any" },
    { id: "stk-hot-cup", name: "Hot Paper Cups & Lids (Coffee/Cocoa)", qty: 80, unit: "pcs", minAlert: 25, rule: "hot_drinks" },
    { id: "stk-wrap-classic", name: "Tortilla Wraps (Classic)", qty: 30, unit: "pcs", minAlert: 10, rule: "wraps_main" },
    { id: "stk-wrap-special", name: "Specialty Wraps (Spinach/Beet/Multigrain)", qty: 24, unit: "pcs", minAlert: 8, rule: "wraps_special" },
    { id: "stk-pizza-base", name: "Pizza Bases", qty: 30, unit: "pcs", minAlert: 10, rule: "pizza_items" },
    { id: "stk-pizza-box", name: "Pizza Boxes (Takeaway / Delivery)", qty: 25, unit: "pcs", minAlert: 8, rule: "pizza_takeaway" },
    { id: "stk-burger-bun", name: "Burger Buns", qty: 36, unit: "pcs", minAlert: 12, rule: "burger_buns" },
    { id: "stk-veg-patty", name: "Veg & Aloo Burger Patties", qty: 30, unit: "pcs", minAlert: 10, rule: "burger_veg" },
    { id: "stk-cheese-slice", name: "Burger Cheese Slices", qty: 40, unit: "pcs", minAlert: 12, rule: "cheese_slices" },
    { id: "stk-fries-boat", name: "Fries Serving Boats / Boxes", qty: 60, unit: "pcs", minAlert: 15, rule: "fries_items" },
    { id: "stk-maggie-pack", name: "Maggi Noodle Packs", qty: 48, unit: "pkts", minAlert: 12, rule: "maggie_packs" },
    { id: "stk-brownie-pc", name: "Chocolate Brownies (Pieces)", qty: 20, unit: "pcs", minAlert: 6, rule: "brownie_pieces" },
    { id: "stk-takeaway-box", name: "Takeaway Food Boxes & Containers", qty: 50, unit: "pcs", minAlert: 15, rule: "food_takeaway" },
    { id: "stk-boba-pearls", name: "Tapioca Pearls / Popping Boba", qty: 6, unit: "pkts", minAlert: 2, rule: "manual" },
    { id: "stk-matcha", name: "Matcha, Taro & Boba Powders", qty: 4, unit: "pkts", minAlert: 1, rule: "manual" },
    { id: "stk-coffee-beans", name: "Coffee Beans / Espresso & Cocoa", qty: 4, unit: "pkts", minAlert: 1, rule: "manual" },
    { id: "stk-milk", name: "Milk & Dairy Stock", qty: 12, unit: "L", minAlert: 4, rule: "manual" },
    { id: "stk-ice-cream", name: "Ice Cream Tubs (Shakes/Brownie/Waffles)", qty: 4, unit: "tubs", minAlert: 1, rule: "manual" },
    { id: "stk-cheese-paneer", name: "Mozzarella Cheese & Paneer Blocks", qty: 5, unit: "pkts", minAlert: 2, rule: "manual" },
    { id: "stk-bread-nachos", name: "Sandwich Bread, Garlic Loaves & Nachos", qty: 6, unit: "pkts", minAlert: 2, rule: "manual" },
    { id: "stk-pasta-waffle", name: "Pasta, Sauces & Waffle/Pancake Mix", qty: 5, unit: "pkts", minAlert: 2, rule: "manual" },
    { id: "stk-fries-spreads", name: "Fries Bags, Nutella/Biscoff & Syrups", qty: 6, unit: "pkts", minAlert: 2, rule: "manual" },
    { id: "stk-tissues", name: "Tissue Napkins & Wooden Forks/Spoons", qty: 8, unit: "pkts", minAlert: 2, rule: "manual" }
  ];

  // Application State
  const state = {
    settings: loadSettings(),
    menu: buildMenuWithOverrides(),
    loggedRole: sessionStorage.getItem(SESSION_KEYS.ROLE) || null, // 'worker' | 'admin' | null
    lastAdminActivityAt: Date.now(),
    selectedLoginRole: "worker",
    activeCategory: "all",
    searchQuery: "",
    cart: [],
    orderType: "Dine-In",
    paymentMode: "Cash",
    splitCash: 0,
    splitUpi: 0,
    cashGiven: 0,
    discount: 0,
    orders: loadOrders(),
    heldOrders: loadHeldOrders(),
    orderSeq: loadOrderSeq(),
    historyFilter: "waiting",
    printMode: "both",
    revealedStats: { sales: false, cash: false, upi: false },
    editingOrderId: null,
    editingOrderNumber: null,
    isSavingOrder: false,
    dbConnected: false,
    dbConfigured: loadDbConfiguredFlag(),
    offlineQueue: loadOfflineQueue(),
    isSyncingQueue: false,
    totalDbOrders: 0,
    storageAlertDismissed: false,
    pendingDeleteAction: null, // { type: 'single', id, orderNumber } | { type: 'all' }
    pendingStatRevealKey: null, // 'sales' | 'cash' | 'upi'
    pendingCancelTarget: null, // { id, orderNumber }
    pendingEmailPayload: null, // { ordersList, titleLabel }
    activeDetailOrder: null,
    modalSelection: null,
    archive: {
      preset: "7days",
      fromDate: "",
      toDate: "",
      search: "",
      payment: "all",
      taken: "all",
      page: 1,
      pageSize: 25,
      totalCount: 0,
      orders: [],
      loading: false
    },
    dashboard: {
      activeTab: "analytics",
      itemsView: "top",
      preset: "7days",
      fromDate: "",
      toDate: "",
      orders: [],
      metrics: null,
      weeklyComparison: null,
      monthlyComparison: null,
      loading: false
    }
  };

  // DOM References
  const el = {
    clockText: document.getElementById("clockText"),
    searchInput: document.getElementById("searchInput"),
    menuMetaBar: document.getElementById("menuMetaBar"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    voiceSearchBtn: document.getElementById("voiceSearchBtn"),
    categoryBar: document.getElementById("categoryBar"),
    activeCategoryTitle: document.getElementById("activeCategoryTitle"),
    menuCountText: document.getElementById("menuCountText"),
    menuGrid: document.getElementById("menuGrid"),
    cartItemsContainer: document.getElementById("cartItemsContainer"),
    orderNumberDisplay: document.getElementById("orderNumberDisplay"),
    editingBanner: document.getElementById("editingBanner"),
    editingBillLabel: document.getElementById("editingBillLabel"),
    cancelEditBtn: document.getElementById("cancelEditBtn"),
    customerNameInput: document.getElementById("customerNameInput"),
    customerPhoneInput: document.getElementById("customerPhoneInput"),
    discountInput: document.getElementById("discountInput"),
    orderNotesInput: document.getElementById("orderNotesInput"),
    markTakenOnSaveCheckbox: document.getElementById("markTakenOnSaveCheckbox"),
    discountLine: document.getElementById("discountLine"),
    discountPercentLabel: document.getElementById("discountPercentLabel"),
    discountAmountDisplay: document.getElementById("discountAmountDisplay"),
    grandTotalDisplay: document.getElementById("grandTotalDisplay"),
    splitPayBox: document.getElementById("splitPayBox"),
    splitCashInput: document.getElementById("splitCashInput"),
    splitUpiInput: document.getElementById("splitUpiInput"),
    cashChangeBox: document.getElementById("cashChangeBox"),
    cashGivenInput: document.getElementById("cashGivenInput"),
    cashChangeResult: document.getElementById("cashChangeResult"),
    saveOrderBtn: document.getElementById("saveOrderBtn"),
    previewBillBtn: document.getElementById("previewBillBtn"),
    copyBillBtn: document.getElementById("copyBillBtn"),
    holdOrderBtn: document.getElementById("holdOrderBtn"),
    clearCartBtn: document.getElementById("clearCartBtn"),
    heldOrdersSection: document.getElementById("heldOrdersSection"),
    heldOrdersCount: document.getElementById("heldOrdersCount"),
    heldOrdersList: document.getElementById("heldOrdersList"),
    mobileCartBar: document.getElementById("mobileCartBar"),
    mobileQty: document.getElementById("mobileQty"),
    mobileTotal: document.getElementById("mobileTotal"),
    billPanel: document.getElementById("billPanel"),
    openMobileBillBtn: document.getElementById("openMobileBillBtn"),
    mobileViewBillBtn: document.getElementById("mobileViewBillBtn"),
    closeMobileBillBtn: document.getElementById("closeMobileBillBtn"),
    closeDrawerHandle: document.getElementById("closeDrawerHandle"),
    todayCountBadge: document.getElementById("todayCountBadge"),
    dbStatusBadge: document.getElementById("dbStatusBadge"),
    dbStatusText: document.getElementById("dbStatusText"),
    emailOrdersTopBtn: document.getElementById("emailOrdersTopBtn"),
    dashboardBtn: document.getElementById("dashboardBtn"),
    lowStockNavBadge: document.getElementById("lowStockNavBadge"),
    dashboardModal: document.getElementById("dashboardModal"),
    dashSubtitle: document.getElementById("dashSubtitle"),
    dashRefreshBtn: document.getElementById("dashRefreshBtn"),
    dashTabAnalyticsBtn: document.getElementById("dashTabAnalyticsBtn"),
    dashTabStockBtn: document.getElementById("dashTabStockBtn"),
    dashLowStockTabBadge: document.getElementById("dashLowStockTabBadge"),
    dashAnalyticsView: document.getElementById("dashAnalyticsView"),
    dashStockView: document.getElementById("dashStockView"),
    dashLowStockBanner: document.getElementById("dashLowStockBanner"),
    dashWeeklyCompareBanner: document.getElementById("dashWeeklyCompareBanner"),
    dashMonthlyCompareBanner: document.getElementById("dashMonthlyPaceBanner"),
    dashItemsTabTopBtn: document.getElementById("dashItemsTabTopBtn"),
    dashItemsTabSlowBtn: document.getElementById("dashItemsTabSlowBtn"),
    dashSlowCountBadge: document.getElementById("dashSlowCountBadge"),
    stockAddForm: document.getElementById("stockAddForm"),
    stockNewName: document.getElementById("stockNewName"),
    stockNewQty: document.getElementById("stockNewQty"),
    stockNewUnit: document.getElementById("stockNewUnit"),
    stockNewMin: document.getElementById("stockNewMin"),
    stockNewRule: document.getElementById("stockNewRule"),
    dashStockList: document.getElementById("dashStockList"),
    dashAnalyticsFooterBtns: document.getElementById("dashAnalyticsFooterBtns"),
    dashStockFooterBtns: document.getElementById("dashStockFooterBtns"),
    stockExportCsvBtn: document.getElementById("stockExportCsvBtn"),
    stockResetDefaultsBtn: document.getElementById("stockResetDefaultsBtn"),
    dashFromDate: document.getElementById("dashFromDate"),
    dashToDate: document.getElementById("dashToDate"),
    dashKpiGrid: document.getElementById("dashKpiGrid"),
    dashTrendTitle: document.getElementById("dashTrendTitle"),
    dashTrendMeta: document.getElementById("dashTrendMeta"),
    dashTrendChart: document.getElementById("dashTrendChart"),
    dashMixMeta: document.getElementById("dashMixMeta"),
    dashBreakdownPanel: document.getElementById("dashBreakdownPanel"),
    dashItemsMeta: document.getElementById("dashItemsMeta"),
    dashTopItems: document.getElementById("dashTopItems"),
    dashCategoriesAndHours: document.getElementById("dashCategoriesAndHours"),
    dashExcelOrdersBtn: document.getElementById("dashExcelOrdersBtn"),
    dashExcelDailyBtn: document.getElementById("dashExcelDailyBtn"),
    dashExcelItemsBtn: document.getElementById("dashExcelItemsBtn"),
    dashPrintReportBtn: document.getElementById("dashPrintReportBtn"),
    dashEmailReportBtn: document.getElementById("dashEmailReportBtn"),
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
    customPresetSelect: document.getElementById("customPresetSelect"),
    customNameInput: document.getElementById("customNameInput"),
    customPriceInput: document.getElementById("customPriceInput"),
    customQtyInput: document.getElementById("customQtyInput"),
    addCustomConfirmBtn: document.getElementById("addCustomConfirmBtn"),
    previewModal: document.getElementById("previewModal"),
    printModeTabs: document.getElementById("printModeTabs"),
    customerSlipBox: document.getElementById("customerSlipBox"),
    receiptPreviewText: document.getElementById("receiptPreviewText"),
    slipCutDivider: document.getElementById("slipCutDivider"),
    kotSlipBox: document.getElementById("kotSlipBox"),
    kotPreviewText: document.getElementById("kotPreviewText"),
    printReceiptBtn: document.getElementById("printReceiptBtn"),
    previewSaveOrderBtn: document.getElementById("previewSaveOrderBtn"),
    historyModal: document.getElementById("historyModal"),
    historyModalTitle: document.getElementById("historyModalTitle"),
    salesSummaryGrid: document.getElementById("salesSummaryGrid"),
    historyFilterLabel: document.getElementById("historyFilterLabel"),
    historyList: document.getElementById("historyList"),
    emailAllOrdersBtn: document.getElementById("emailAllOrdersBtn"),
    printAllOrdersBtn: document.getElementById("printAllOrdersBtn"),
    downloadCsvBtn: document.getElementById("downloadCsvBtn"),
    archiveBtn: document.getElementById("archiveBtn"),
    openArchiveFromTodayBtn: document.getElementById("openArchiveFromTodayBtn"),
    archiveModal: document.getElementById("archiveModal"),
    archiveFromDate: document.getElementById("archiveFromDate"),
    archiveToDate: document.getElementById("archiveToDate"),
    archiveSearchInput: document.getElementById("archiveSearchInput"),
    archivePaymentFilter: document.getElementById("archivePaymentFilter"),
    archiveTakenFilter: document.getElementById("archiveTakenFilter"),
    archiveSummaryText: document.getElementById("archiveSummaryText"),
    archiveList: document.getElementById("archiveList"),
    archiveEmailBtn: document.getElementById("archiveEmailBtn"),
    archivePrintBtn: document.getElementById("archivePrintBtn"),
    archiveCsvBtn: document.getElementById("archiveCsvBtn"),
    archivePrevBtn: document.getElementById("archivePrevBtn"),
    archivePageIndicator: document.getElementById("archivePageIndicator"),
    archiveNextBtn: document.getElementById("archiveNextBtn"),
    archiveDeleteFilteredBtn: document.getElementById("archiveDeleteFilteredBtn"),
    storageAlertBanner: document.getElementById("storageAlertBanner"),
    storageAlertText: document.getElementById("storageAlertText"),
    storageAlertOpenArchiveBtn: document.getElementById("storageAlertOpenArchiveBtn"),
    storageAlertDismissBtn: document.getElementById("storageAlertDismissBtn"),
    archiveStorageBar: document.getElementById("archiveStorageBar"),
    archiveStorageLabel: document.getElementById("archiveStorageLabel"),
    archiveStoragePercent: document.getElementById("archiveStoragePercent"),
    archiveStorageFill: document.getElementById("archiveStorageFill"),
    passwordModal: document.getElementById("passwordModal"),
    passwordModalSub: document.getElementById("passwordModalSub"),
    deletePasswordInput: document.getElementById("deletePasswordInput"),
    passwordErrorText: document.getElementById("passwordErrorText"),
    confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),
    statPasswordModal: document.getElementById("statPasswordModal"),
    statPasswordModalSub: document.getElementById("statPasswordModalSub"),
    statPasswordInput: document.getElementById("statPasswordInput"),
    statPasswordErrorText: document.getElementById("statPasswordErrorText"),
    confirmStatPasswordBtn: document.getElementById("confirmStatPasswordBtn"),
    confirmCancelModal: document.getElementById("confirmCancelModal"),
    confirmCancelText: document.getElementById("confirmCancelText"),
    confirmCancelBtn: document.getElementById("confirmCancelBtn"),
    unsyncedLogoutModal: document.getElementById("unsyncedLogoutModal"),
    unsyncedLogoutText: document.getElementById("unsyncedLogoutText"),
    unsyncedRetrySyncBtn: document.getElementById("unsyncedRetrySyncBtn"),
    unsyncedProceedLogoutBtn: document.getElementById("unsyncedProceedLogoutBtn"),
    confirmEmailModal: document.getElementById("confirmEmailModal"),
    confirmEmailText: document.getElementById("confirmEmailText"),
    confirmEmailBtn: document.getElementById("confirmEmailBtn"),
    orderDetailModal: document.getElementById("orderDetailModal"),
    orderDetailTitle: document.getElementById("orderDetailTitle"),
    orderDetailSub: document.getElementById("orderDetailSub"),
    orderDetailBody: document.getElementById("orderDetailBody"),
    detailPrintBtn: document.getElementById("detailPrintBtn"),
    detailCopyBtn: document.getElementById("detailCopyBtn"),
    settingsModal: document.getElementById("settingsModal"),
    shopNameSetting: document.getElementById("shopNameSetting"),
    ownerEmailSetting: document.getElementById("ownerEmailSetting"),
    web3formsKeySetting: document.getElementById("web3formsKeySetting"),
    testEmailBtn: document.getElementById("testEmailBtn"),
    currentPasswordSetting: document.getElementById("currentPasswordSetting"),
    newPasswordSetting: document.getElementById("newPasswordSetting"),
    workerPasswordSetting: document.getElementById("workerPasswordSetting"),
    lockAdminBtn: document.getElementById("lockAdminBtn"),
    logoutRoleBtn: document.getElementById("logoutRoleBtn"),
    roleBadgeIcon: document.getElementById("roleBadgeIcon"),
    roleBadgeText: document.getElementById("roleBadgeText"),
    loginModal: document.getElementById("loginModal"),
    loginPasswordLabel: document.getElementById("loginPasswordLabel"),
    loginPasswordInput: document.getElementById("loginPasswordInput"),
    loginErrorText: document.getElementById("loginErrorText"),
    loginSubmitBtn: document.getElementById("loginSubmitBtn"),
    menuEditorList: document.getElementById("menuEditorList"),
    resetMenuBtn: document.getElementById("resetMenuBtn"),
    saveSettingsBtn: document.getElementById("saveSettingsBtn"),
    toast: document.getElementById("toast")
  };

  const CUSTOM_PRESET_ITEMS = [
    { id: "extra-dip", name: "Extra Dip", price: 10 },
    { id: "extra-cheese", name: "Extra Cheese", price: 20 },
    { id: "mineral-water", name: "Mineral Water", price: 20 },
    { id: "add-ice-cream", name: "Add Ice Cream", price: 40 },
    { id: "parcel-charge", name: "Parcel / Packing Charge", price: 10 },
    { id: "extra-mayo", name: "Extra Mayo / Sauce", price: 15 },
    { id: "extra-paneer", name: "Extra Paneer", price: 30 }
  ];

  function populateCustomPresetSelect() {
    if (!el.customPresetSelect) return;
    el.customPresetSelect.innerHTML = `<option value="">-- Manual Entry (Type below) --</option>`;
    CUSTOM_PRESET_ITEMS.forEach((preset) => {
      const opt = document.createElement("option");
      opt.value = preset.id;
      opt.textContent = `${preset.name} — ₹${preset.price}`;
      el.customPresetSelect.appendChild(opt);
    });
  }

  // --- Initialization ---
  function init() {
    startClock();
    restoreDraftCart();
    populateCustomPresetSelect();
    applyLoggedRoleUI();
    updateDbBadge();
    renderCategories();
    renderMenu();
    renderCart();
    renderHeldOrders();
    updateHistoryBadge();
    bindEvents();
    registerOfflineWorker();
    syncFromDatabase();

    if (!state.loggedRole) {
      openLoginModal("worker");
    }
  }

  function saveDraftCart() {
    try {
      const draft = {
        cart: state.cart,
        orderType: state.orderType,
        paymentMode: state.paymentMode,
        splitCash: state.splitCash,
        splitUpi: state.splitUpi,
        discount: state.discount,
        customerName: el.customerNameInput.value,
        customerPhone: el.customerPhoneInput.value,
        orderNotes: el.orderNotesInput.value,
        markTaken: Boolean(el.markTakenOnSaveCheckbox.checked),
        editingOrderId: state.editingOrderId,
        editingOrderNumber: state.editingOrderNumber
      };
      localStorage.setItem(STORAGE_KEYS.DRAFT_CART, JSON.stringify(draft));
    } catch (_) {}
  }

  function restoreDraftCart() {
    try {
      const draft = JSON.parse(localStorage.getItem(STORAGE_KEYS.DRAFT_CART));
      if (!draft || typeof draft !== "object") return;
      if (Array.isArray(draft.cart)) state.cart = draft.cart;
      if (draft.orderType) state.orderType = draft.orderType;
      if (draft.paymentMode && draft.paymentMode !== "Card") state.paymentMode = draft.paymentMode;
      state.splitCash = Math.max(0, Number(draft.splitCash) || 0);
      state.splitUpi = Math.max(0, Number(draft.splitUpi) || 0);
      state.cashGiven = 0;
      if (Number.isFinite(Number(draft.discount))) state.discount = Math.max(0, Number(draft.discount));
      state.editingOrderId = draft.editingOrderId || null;
      state.editingOrderNumber = draft.editingOrderNumber || null;

      el.discountInput.value = String(state.discount || 0);
      el.customerNameInput.value = draft.customerName || "";
      el.customerPhoneInput.value = draft.customerPhone || "";
      el.orderNotesInput.value = draft.orderNotes || "";
      el.markTakenOnSaveCheckbox.checked = Boolean(draft.markTaken);

      document.querySelectorAll("[data-order-type]").forEach((b) =>
        b.classList.toggle("active", b.dataset.orderType === state.orderType)
      );
      document.querySelectorAll("[data-payment]").forEach((b) =>
        b.classList.toggle("active", b.dataset.payment === state.paymentMode)
      );
    } catch (_) {}
  }

  // --- Two-Role Login (Worker vs Admin) ---
  function applyLoggedRoleUI() {
    const isAdmin = state.loggedRole === "admin";
    document.querySelectorAll(".admin-only").forEach((node) => {
      node.classList.toggle("hidden", !isAdmin);
    });

    el.logoutRoleBtn.classList.toggle("is-admin", isAdmin);
    el.roleBadgeIcon.textContent = isAdmin ? "👑" : "👷";
    el.roleBadgeText.textContent = isAdmin ? "Admin • Logout" : "Worker • Logout";
    updateStorageMeterUI();
    updateLowStockBadges();
    if (el.historyModal && !el.historyModal.classList.contains("hidden")) {
      renderHistoryModalContent();
    }
  }

  function openLoginModal(defaultRole = "worker") {
    state.selectedLoginRole = defaultRole;
    el.loginPasswordInput.value = "";
    el.loginErrorText.classList.add("hidden");
    updateLoginModalRoleUI();
    el.loginModal.classList.remove("hidden");
    setTimeout(() => el.loginPasswordInput.focus(), 50);
  }

  function updateLoginModalRoleUI() {
    document.querySelectorAll("[data-login-role]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.loginRole === state.selectedLoginRole);
    });
    el.loginPasswordLabel.textContent =
      state.selectedLoginRole === "admin" ? "Admin Password" : "Worker Password";
    el.loginPasswordInput.placeholder =
      state.selectedLoginRole === "admin"
        ? "Enter Admin password (default: 1234)"
        : "Enter Worker password (default: 0000)";
  }

  async function submitRoleLogin() {
    const role = state.selectedLoginRole || "worker";
    const entered = el.loginPasswordInput.value;
    const expected =
      role === "admin"
        ? state.settings.deletePassword || DEFAULT_DELETE_PASSWORD
        : state.settings.workerPassword || DEFAULT_WORKER_PASSWORD;

    if (state.dbConnected && navigator.onLine) {
      el.loginSubmitBtn.disabled = true;
      try {
        await postDbAction({ action: "verifyLogin", role, password: entered });
      } catch (err) {
        el.loginSubmitBtn.disabled = false;
        if (err.wrongPassword) {
          el.loginErrorText.classList.remove("hidden");
          el.loginPasswordInput.select();
          return;
        }
        if (isNetworkOfflineError(err)) {
          state.dbConnected = false;
          updateDbBadge();
          if (entered !== expected) {
            el.loginErrorText.classList.remove("hidden");
            el.loginPasswordInput.select();
            return;
          }
        } else {
          showToast(`Login check failed: ${err.message}`);
          return;
        }
      }
      el.loginSubmitBtn.disabled = false;
    } else if (entered !== expected) {
      el.loginErrorText.classList.remove("hidden");
      el.loginPasswordInput.select();
      return;
    }

    state.loggedRole = role;
    state.lastAdminActivityAt = Date.now();
    state.revealedStats = { sales: false, cash: false, upi: false };
    state.pendingStatRevealKey = null;
    sessionStorage.setItem(SESSION_KEYS.ROLE, role);
    el.loginModal.classList.add("hidden");
    applyLoggedRoleUI();
    showToast(
      role === "admin"
        ? "👑 Logged in as Admin (auto-locks to Worker after 5 min idle)"
        : "👷 Logged in as Worker"
    );
  }

  function touchAdminActivity() {
    if (state.loggedRole === "admin") {
      state.lastAdminActivityAt = Date.now();
    }
  }

  function lockAdminToWorker(isAuto = false) {
    if (state.loggedRole !== "admin") return;
    state.loggedRole = "worker";
    state.revealedStats = { sales: false, cash: false, upi: false };
    state.pendingStatRevealKey = null;
    sessionStorage.setItem(SESSION_KEYS.ROLE, "worker");
    [
      el.dashboardModal,
      el.settingsModal,
      el.archiveModal,
      el.confirmEmailModal,
      el.passwordModal,
      el.statPasswordModal
    ].forEach((m) => {
      if (m) m.classList.add("hidden");
    });
    applyLoggedRoleUI();
    showToast(
      isAuto
        ? "🔒 Admin auto-locked after 5 mins idle — switched to Worker mode"
        : "🔒 Locked back to Worker mode"
    );
  }

  function performLogoutToLogin() {
    state.loggedRole = null;
    state.revealedStats = { sales: false, cash: false, upi: false };
    state.pendingStatRevealKey = null;
    sessionStorage.removeItem(SESSION_KEYS.ROLE);
    [
      el.dashboardModal,
      el.settingsModal,
      el.archiveModal,
      el.confirmEmailModal,
      el.passwordModal,
      el.statPasswordModal,
      el.unsyncedLogoutModal
    ].forEach((m) => {
      if (m) m.classList.add("hidden");
    });
    applyLoggedRoleUI();
    openLoginModal("worker");
  }

  function logoutCurrentRole() {
    const pendingCount = state.offlineQueue.length;
    if (pendingCount > 0 && el.unsyncedLogoutModal) {
      el.unsyncedLogoutText.innerHTML =
        `⚠️ <strong>${pendingCount} offline order${pendingCount === 1 ? "" : "s"} / change${
          pendingCount === 1 ? "" : "s"
        }</strong> saved on this device and NOT synced to Cloud DB yet.<br><br>Connect Wi-Fi for 5 seconds and tap <strong>Retry Sync Now</strong> before closing the app or logging out.`;
      if (el.unsyncedRetrySyncBtn) {
        el.unsyncedRetrySyncBtn.disabled = false;
        el.unsyncedRetrySyncBtn.textContent = navigator.onLine
          ? "🔄 Retry Sync Now"
          : "📶 Retry Sync (Offline)";
      }
      el.unsyncedLogoutModal.classList.remove("hidden");
      return;
    }
    performLogoutToLogin();
  }

  // --- Storage Usage Monitor & Alert ---
  // Supabase Free tier = 500 MB (~27 MB system + ~473 MB usable ≈ ~240,000 orders at ~2 KB/order)
  function getStorageStats() {
    const count = state.dbConnected ? state.totalDbOrders : state.orders.length;
    const approxMb = 27 + (count * 2) / 1024;
    const pct = Math.min(100, Math.max(1, Math.round((approxMb / 500) * 100)));
    return { count, approxMb: approxMb.toFixed(1), pct };
  }

  function updateStorageMeterUI() {
    const { count, approxMb, pct } = getStorageStats();
    const isWarn = pct >= 75 && pct < 90;
    const isCritical = pct >= 90;

    if (el.archiveStorageBar) {
      el.archiveStorageBar.classList.toggle("warn", isWarn);
      el.archiveStorageBar.classList.toggle("critical", isCritical);
      el.archiveStorageLabel.textContent = state.dbConnected
        ? `Supabase Storage: ~${approxMb} MB / 500 MB (${count.toLocaleString("en-IN")} total orders)`
        : `Local Browser Storage: ${count.toLocaleString("en-IN")} orders`;
      el.archiveStoragePercent.textContent = state.dbConnected ? `${pct}% used` : "Local";
      el.archiveStorageFill.style.width = `${state.dbConnected ? pct : Math.min(100, count)}%`;
    }

    const shouldAlertAdmin =
      state.loggedRole === "admin" &&
      state.dbConnected &&
      !state.storageAlertDismissed &&
      pct >= 75;

    if (el.storageAlertBanner) {
      el.storageAlertBanner.classList.toggle("hidden", !shouldAlertAdmin);
      el.storageAlertBanner.classList.toggle("critical", isCritical);
      if (shouldAlertAdmin) {
        el.storageAlertText.textContent = isCritical
          ? `🚨 Database Storage Almost Full (${pct}% — ~${approxMb} / 500 MB)! Export old dates to CSV and delete them in All Orders now.`
          : `⚠️ Database Storage is ${pct}% full (~${approxMb} / 500 MB, ${count.toLocaleString("en-IN")} orders). Export old orders to CSV and delete old dates soon.`;
      }
    }
  }

  // --- Offline Storage Queue & Service Worker ---
  function loadDbConfiguredFlag() {
    try {
      const val = localStorage.getItem(STORAGE_KEYS.DB_CONFIGURED);
      if (val === "1") return true;
      if (val === "0") return false;
    } catch (_) {}
    return null;
  }

  function saveDbConfiguredFlag(configured) {
    state.dbConfigured = configured;
    try {
      localStorage.setItem(STORAGE_KEYS.DB_CONFIGURED, configured ? "1" : "0");
    } catch (_) {}
  }

  function loadOfflineQueue() {
    try {
      const list = JSON.parse(localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE));
      return Array.isArray(list) ? list : [];
    } catch (_) {
      return [];
    }
  }

  function saveOfflineQueue() {
    try {
      localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(state.offlineQueue));
    } catch (_) {}
  }

  function isOrderPendingSync(orderId) {
    if (!orderId || !state.offlineQueue.length) return false;
    return state.offlineQueue.some((entry) => {
      const p = entry && entry.payload;
      if (!p) return false;
      return p.id === orderId || (p.order && p.order.id === orderId);
    });
  }

  function isNetworkOfflineError(err) {
    if (!navigator.onLine) return true;
    if (!err) return false;
    if (err.isNetworkError) return true;
    if (err.name === "TypeError") return true;
    return /failed to fetch|networkerror|load failed|offline|network request failed/i.test(
      String(err.message || "")
    );
  }

  function registerOfflineWorker() {
    if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  // --- Cloud Database Sync (Supabase via /api/db) ---
  function updateDbBadge() {
    if (!el.dbStatusBadge) return;
    const pendingCount = state.offlineQueue.length;
    const offlineNow = !navigator.onLine || !state.dbConnected;

    el.dbStatusBadge.classList.remove("cloud", "local", "offline", "syncing");

    if (state.isSyncingQueue) {
      el.dbStatusBadge.classList.add("syncing");
      el.dbStatusText.textContent = `Syncing (${pendingCount})...`;
      el.dbStatusBadge.title = `Uploading ${pendingCount} offline update(s) to Supabase`;
      return;
    }

    if (state.dbConnected && navigator.onLine && pendingCount === 0) {
      el.dbStatusBadge.classList.add("cloud");
      el.dbStatusText.textContent = "Cloud DB";
      el.dbStatusBadge.title = "Online & synced with Supabase Cloud Database (click to refresh)";
      return;
    }

    if (pendingCount > 0) {
      el.dbStatusBadge.classList.add("offline");
      el.dbStatusText.textContent = `Offline (${pendingCount})`;
      el.dbStatusBadge.title = `${pendingCount} offline change(s) waiting for Wi-Fi to auto-sync (click to retry)`;
      return;
    }

    if (offlineNow && (!navigator.onLine || state.dbConfigured === true)) {
      el.dbStatusBadge.classList.add("offline");
      el.dbStatusText.textContent = "Offline";
      el.dbStatusBadge.title = "No Wi-Fi — orders save locally and auto-sync when back online";
      return;
    }

    el.dbStatusBadge.classList.add("local");
    el.dbStatusText.textContent = "Local";
    el.dbStatusBadge.title = "Saving in browser localStorage (click to check Cloud DB)";
  }

  function applyAssignedOrderNumberLocally(orderId, assignedOrderNumber, seqState, todayKey) {
    const savedIdx = state.orders.findIndex((o) => o.id === orderId);
    if (savedIdx !== -1 && state.orders[savedIdx].orderNumber !== assignedOrderNumber) {
      state.orders[savedIdx].orderNumber = assignedOrderNumber;
      state.orders[savedIdx].billText = formatBillText(state.orders[savedIdx]);
      saveOrdersToStorage();
    }

    // Keep any queued edits for this same order aligned with the synced bill number
    let queueUpdated = false;
    state.offlineQueue.forEach((entry) => {
      if (
        entry.payload &&
        entry.payload.action === "updateOrder" &&
        entry.payload.order &&
        entry.payload.order.id === orderId
      ) {
        entry.payload.order.orderNumber = assignedOrderNumber;
        entry.payload.order.billText = formatBillText(entry.payload.order);
        queueUpdated = true;
      }
    });
    if (queueUpdated) saveOfflineQueue();

    if (seqState && seqState.dateKey === todayKey) {
      state.orderSeq = seqState;
      saveOrderSeq();
      if (!state.editingOrderNumber) renderCart();
    }
  }

  let activeFlushPromise = null;
  async function flushOfflineQueue() {
    if (activeFlushPromise) return activeFlushPromise;
    if (window.location.protocol === "file:" || !navigator.onLine) return false;
    if (state.dbConfigured === false || state.offlineQueue.length === 0) return false;

    activeFlushPromise = (async () => {
      state.isSyncingQueue = true;
      updateDbBadge();
      let syncedCount = 0;

      try {
        while (state.offlineQueue.length > 0) {
          if (!navigator.onLine) break;
          const entry = state.offlineQueue[0];
          const payload = entry && entry.payload;
          if (!payload) {
            state.offlineQueue.shift();
            saveOfflineQueue();
            continue;
          }

          try {
            const res = await postDbAction(payload);
            if (payload.action === "createOrder" && res && res.assignedOrderNumber && payload.order) {
              applyAssignedOrderNumberLocally(
                payload.order.id,
                res.assignedOrderNumber,
                res.seqState,
                payload.todayKey || getTodayDateKey()
              );
            }
            state.offlineQueue.shift();
            saveOfflineQueue();
            syncedCount += 1;
          } catch (err) {
            if (isNetworkOfflineError(err)) {
              state.dbConnected = false;
              break;
            }
            // Drop malformed 4xx client error so one bad record never blocks newer orders
            if (err.status >= 400 && err.status < 500) {
              state.offlineQueue.shift();
              saveOfflineQueue();
            } else {
              break;
            }
          }
        }
      } finally {
        state.isSyncingQueue = false;
        updateDbBadge();
        if (!el.historyModal.classList.contains("hidden")) {
          renderHistoryModalContent();
        }
      }

      return syncedCount > 0;
    })();

    try {
      return await activeFlushPromise;
    } finally {
      activeFlushPromise = null;
    }
  }

  function enqueueOfflineAction(payload) {
    state.offlineQueue.push({
      id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      queuedAt: Date.now(),
      payload
    });
    saveOfflineQueue();
    updateDbBadge();
    if (!el.historyModal.classList.contains("hidden")) {
      renderHistoryModalContent();
    }
  }

  let dbWriteChain = Promise.resolve();
  let activeWriteCount = 0;

  async function sendOrQueueDbAction(payload) {
    if (window.location.protocol === "file:" || state.dbConfigured === false) {
      return { ok: true, localOnly: true };
    }

    activeWriteCount += 1;
    const runTask = dbWriteChain.then(async () => {
      if (!navigator.onLine || state.offlineQueue.length > 0) {
        enqueueOfflineAction(payload);
        if (navigator.onLine) {
          flushOfflineQueue().then((didSync) => {
            if (didSync && state.offlineQueue.length === 0) syncFromDatabase(true);
          });
        }
        return { ok: true, queued: true };
      }

      try {
        return await postDbAction(payload);
      } catch (err) {
        if (isNetworkOfflineError(err)) {
          state.dbConnected = false;
          enqueueOfflineAction(payload);
          showToast("📶 Offline — saved on device, will auto-sync when Wi-Fi returns");
          return { ok: true, queued: true };
        }
        throw err;
      }
    });

    dbWriteChain = runTask.catch(() => {});
    try {
      return await runTask;
    } finally {
      activeWriteCount = Math.max(0, activeWriteCount - 1);
    }
  }

  function getDayRangeIso(dateStrStart, dateStrEnd) {
    let startIso = "";
    let endIso = "";
    if (dateStrStart) {
      const [y, m, d] = dateStrStart.split("-").map(Number);
      startIso = new Date(y, m - 1, d, 0, 0, 0, 0).toISOString();
    }
    if (dateStrEnd) {
      const [y, m, d] = dateStrEnd.split("-").map(Number);
      endIso = new Date(y, m - 1, d, 23, 59, 59, 999).toISOString();
    }
    return { startIso, endIso };
  }

  function getTodayRangeIso() {
    const today = getTodayDateKey();
    return getDayRangeIso(today, today);
  }

  async function syncFromDatabase(silent = true) {
    if (window.location.protocol === "file:") {
      state.dbConnected = false;
      updateDbBadge();
      return;
    }

    if (!navigator.onLine) {
      state.dbConnected = false;
      updateDbBadge();
      if (!silent) {
        showToast(
          state.offlineQueue.length > 0
            ? `📶 Offline — ${state.offlineQueue.length} update(s) saved locally & waiting for Wi-Fi`
            : "📶 Offline — new orders will save locally & auto-sync later"
        );
      }
      return;
    }

    try {
      if (activeWriteCount > 0) {
        await dbWriteChain;
      }

      const pendingBefore = state.offlineQueue.length;
      if (pendingBefore > 0) {
        await flushOfflineQueue();
        if (state.offlineQueue.length === 0 && pendingBefore > 0) {
          showToast(`✅ Synced ${pendingBefore} offline update(s) to Cloud DB!`);
        }
      }

      const { startIso, endIso } = getTodayRangeIso();
      const qs = new URLSearchParams({ mode: "today", startIso, endIso });
      const res = await fetch(`/api/db?${qs.toString()}`, { cache: "no-store" });
      if (!res.ok) {
        const err = new Error("DB endpoint unavailable");
        if (res.status >= 500) err.isNetworkError = true;
        throw err;
      }
      const data = await res.json();

      saveDbConfiguredFlag(Boolean(data.configured));
      if (!data.configured) {
        state.dbConnected = false;
        updateDbBadge();
        return;
      }

      state.dbConnected = true;
      if (Number.isFinite(data.totalDbOrders)) {
        state.totalDbOrders = data.totalDbOrders;
      }
      updateDbBadge();
      updateStorageMeterUI();

      // Only replace local orders/config when there are no unsynced offline or in-flight writes
      if (state.offlineQueue.length === 0 && activeWriteCount === 0) {
        if (Array.isArray(data.orders)) {
          state.orders = data.orders.map((o) => ({
            ...o,
            id: o.id || `${o.orderNumber}_${o.timestampIso || Date.now()}`,
            takenByCustomer: Boolean(o.takenByCustomer),
            takenAt: o.takenAt || null
          }));
          localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(state.orders));
          updateHistoryBadge();
        }

        if (data.settings && typeof data.settings === "object") {
          const remoteSeedVer = Number(data.settings.stockVersion) || 1;
          const remoteInv = Array.isArray(data.settings.inventory)
            ? normalizeInventoryList(data.settings.inventory)
            : normalizeInventoryList(state.settings.inventory);
          const mergedRemoteInv =
            remoteSeedVer < MENU_STOCK_SEED_VERSION
              ? mergeMissingInventoryDefaults(remoteInv)
              : remoteInv;

          state.settings = {
            shopName: data.settings.shopName || state.settings.shopName || window.CRAVORY_CONFIG.shopName,
            ownerEmail: data.settings.ownerEmail ?? state.settings.ownerEmail ?? "",
            web3formsKey: data.settings.web3formsKey ?? state.settings.web3formsKey ?? "",
            deletePassword: data.settings.deletePassword || state.settings.deletePassword || DEFAULT_DELETE_PASSWORD,
            workerPassword: data.settings.workerPassword || state.settings.workerPassword || DEFAULT_WORKER_PASSWORD,
            stockVersion: MENU_STOCK_SEED_VERSION,
            inventory: mergedRemoteInv
          };
          localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
          updateLowStockBadges();
          if (el.dashboardModal && !el.dashboardModal.classList.contains("hidden") && state.dashboard.activeTab === "stock") {
            renderStockView();
          }
        }

        if (data.menuOverrides && typeof data.menuOverrides === "object") {
          localStorage.setItem(STORAGE_KEYS.MENU_OVERRIDES, JSON.stringify(data.menuOverrides));
          state.menu = buildMenuWithOverrides();
          renderMenu();
        }
      }

      const todayKey = getTodayDateKey();
      const numericToday = state.orders
        .filter((o) => isOrderToday(o) && /^\d+$/.test(String(o.orderNumber)))
        .map((o) => parseInt(o.orderNumber, 10));

      ensureTodaySeq();
      if (numericToday.length > 0) {
        const nextExpected = Math.max(...numericToday) + 1;
        state.orderSeq = { dateKey: todayKey, seq: nextExpected };
        saveOrderSeq();
      } else if (data.seqState && data.seqState.dateKey === todayKey && Number.isFinite(data.seqState.seq)) {
        const hasLegacyToday = state.orders.some(
          (o) => isOrderToday(o) && /^CC-/i.test(String(o.orderNumber))
        );
        if (!hasLegacyToday && data.seqState.seq > state.orderSeq.seq) {
          state.orderSeq = { dateKey: todayKey, seq: data.seqState.seq };
          saveOrderSeq();
        }
      }

      renderCart();
      if (!el.historyModal.classList.contains("hidden")) {
        renderHistoryModalContent();
      }
      if (!silent) showToast("✅ Cloud DB synced!");
    } catch (err) {
      state.dbConnected = false;
      updateDbBadge();
      if (!silent) showToast(`Offline / DB sync warning: ${err.message}`);
    }
  }

  async function postDbAction(payload) {
    if (!navigator.onLine) {
      const err = new Error("Offline");
      err.isNetworkError = true;
      throw err;
    }

    let res;
    try {
      res = await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } catch (netErr) {
      netErr.isNetworkError = true;
      throw netErr;
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      const err = new Error(data.error || "Database sync failed");
      err.status = res.status;
      err.wrongPassword = Boolean(data.wrongPassword);
      if (res.status >= 502 && res.status <= 504) err.isNetworkError = true;
      throw err;
    }
    return data;
  }

  // --- Storage Helpers ---
  function normalizeInventoryList(rawList) {
    if (!Array.isArray(rawList)) {
      return DEFAULT_INVENTORY_ITEMS.map((item) => ({ ...item }));
    }
    return rawList
      .filter((it) => it && String(it.name || "").trim())
      .map((it, idx) => ({
        id: String(it.id || `stk-${Date.now()}-${idx}`).slice(0, 40),
        name: String(it.name).trim().slice(0, 48),
        qty: Math.max(0, Math.round(Number(it.qty) || 0)),
        unit: String(it.unit || "pcs").trim().slice(0, 12) || "pcs",
        minAlert: Math.max(0, Math.round(Number(it.minAlert) || 0)),
        rule: INVENTORY_RULE_LABELS[it.rule] ? it.rule : "manual"
      }));
  }

  function mergeMissingInventoryDefaults(existingList) {
    const list = normalizeInventoryList(existingList);
    const seenIds = new Set(list.map((i) => i.id));
    const seenNames = new Set(list.map((i) => i.name.toLowerCase()));
    DEFAULT_INVENTORY_ITEMS.forEach((def) => {
      if (!seenIds.has(def.id) && !seenNames.has(def.name.toLowerCase())) {
        list.push({ ...def });
      }
    });
    return list;
  }

  function loadSettings() {
    try {
      const saved =
        JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS)) ||
        JSON.parse(localStorage.getItem(STORAGE_KEYS.LEGACY_SETTINGS));
      if (saved) {
        const savedVer = Number(saved.stockVersion) || 1;
        const baseInv = normalizeInventoryList(saved.inventory);
        const finalInv =
          savedVer < MENU_STOCK_SEED_VERSION ? mergeMissingInventoryDefaults(baseInv) : baseInv;
        return {
          shopName: saved.shopName || window.CRAVORY_CONFIG.shopName,
          ownerEmail: saved.ownerEmail || "",
          web3formsKey: saved.web3formsKey || "",
          deletePassword: saved.deletePassword || DEFAULT_DELETE_PASSWORD,
          workerPassword: saved.workerPassword || DEFAULT_WORKER_PASSWORD,
          stockVersion: MENU_STOCK_SEED_VERSION,
          inventory: finalInv
        };
      }
    } catch (_) {}
    return {
      shopName: window.CRAVORY_CONFIG.shopName,
      ownerEmail: "",
      web3formsKey: "",
      deletePassword: DEFAULT_DELETE_PASSWORD,
      workerPassword: DEFAULT_WORKER_PASSWORD,
      stockVersion: MENU_STOCK_SEED_VERSION,
      inventory: normalizeInventoryList(null)
    };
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
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS)) || [];
      return parsed.map((o) => ({
        ...o,
        takenByCustomer: Boolean(o.takenByCustomer),
        takenAt: o.takenAt || null
      }));
    } catch (_) {
      return [];
    }
  }

  function saveOrdersToStorage() {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(state.orders));
    updateHistoryBadge();
  }

  function loadOrderSeq() {
    const todayKey = getTodayDateKey();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.SEQ));
      if (saved && saved.dateKey === todayKey && Number.isFinite(saved.seq)) {
        return saved;
      }
    } catch (_) {}
    return { dateKey: todayKey, seq: 1 };
  }

  function ensureTodaySeq() {
    const todayKey = getTodayDateKey();
    if (!state.orderSeq || state.orderSeq.dateKey !== todayKey || !Number.isFinite(state.orderSeq.seq)) {
      state.orderSeq = { dateKey: todayKey, seq: 1 };
      saveOrderSeq();
    }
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
    ensureTodaySeq();
    return `${state.orderSeq.seq}`;
  }

  // --- Formatting Helpers ---
  function formatCurrency(amount) {
    const num = Math.max(0, Math.round(Number(amount) || 0));
    return `${window.CRAVORY_CONFIG.currency}${num}`;
  }

  function formatWaitingElapsed(timestampIso) {
    if (!timestampIso) return "0 mins";
    const ms = Date.now() - new Date(timestampIso).getTime();
    if (!Number.isFinite(ms) || ms < 0) return "0 mins";
    const mins = Math.floor(ms / 60000);
    if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"}`;
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return remMins > 0 ? `${hrs}h ${remMins}m` : `${hrs}h`;
  }

  function refreshWaitingElapsedBadges() {
    document.querySelectorAll("[data-waiting-since]").forEach((badge) => {
      badge.textContent = `⏱ ${formatWaitingElapsed(badge.dataset.waitingSince)}`;
    });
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
      if (state.orderSeq && state.orderSeq.dateKey !== getTodayDateKey()) {
        ensureTodaySeq();
        if (!state.editingOrderNumber) renderCart();
        updateHistoryBadge();
      }
      if (now.getSeconds() % 10 === 0) {
        refreshWaitingElapsedBadges();
      }
      if (
        state.loggedRole === "admin" &&
        Date.now() - state.lastAdminActivityAt >= ADMIN_IDLE_TIMEOUT_MS
      ) {
        lockAdminToWorker(true);
      }
    };
    tick();
    setInterval(tick, 1000);
  }

  // --- Rendering Categories & Menu ---
  function getTodayWaitingOrders() {
    return state.orders.filter(
      (o) => isOrderToday(o) && o.paymentMode !== "Canceled" && !o.takenByCustomer
    );
  }

  function getTodayTakenUnpaidOrders() {
    return state.orders.filter(
      (o) =>
        isOrderToday(o) &&
        o.paymentMode === "Pending" &&
        Boolean(o.takenByCustomer)
    );
  }

  function renderCategories() {
    if (!el.categoryBar) return;
    el.categoryBar.innerHTML = "";
    const waitingCount = getTodayWaitingOrders().length;
    const unpaidTakenCount = getTodayTakenUnpaidOrders().length;
    const attentionCount = waitingCount + unpaidTakenCount;

    const waitBtn = document.createElement("button");
    waitBtn.type = "button";
    waitBtn.className = `cat-pill cat-waiting-pill${
      state.activeCategory === "__waiting__" ? " active" : ""
    }${attentionCount > 0 ? " has-waiting" : ""}`;
    waitBtn.title = `${waitingCount} waiting • ${unpaidTakenCount} taken but unpaid`;
    waitBtn.innerHTML = `
      <span>⏳</span>
      <span class="cat-waiting-lbl">Waiting Orders</span>
      <span class="cat-waiting-badge${attentionCount === 0 ? " zero" : ""}">${attentionCount}</span>
    `;
    waitBtn.addEventListener("click", openWaitingOrdersPage);
    el.categoryBar.appendChild(waitBtn);

    window.CRAVORY_CATEGORIES.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cat-pill${state.activeCategory === cat.id ? " active" : ""}`;
      btn.innerHTML = `<span>${cat.icon}</span><span>${cat.name}</span>`;
      btn.addEventListener("click", () => {
        state.activeCategory = cat.id;
        if (state.searchQuery) {
          state.searchQuery = "";
          el.searchInput.value = "";
          el.clearSearchBtn.classList.add("hidden");
        }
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

  const SEARCH_SYNONYM_MAP = {
    panir: "paneer",
    panner: "paneer",
    paneer: "paneer",
    cofe: "coffee",
    cofee: "coffee",
    kofe: "coffee",
    koffee: "coffee",
    capuchino: "cappucino",
    capucino: "cappucino",
    cappuchino: "cappucino",
    cappuccino: "cappucino",
    choc: "chocolate",
    choco: "chocolate",
    choclate: "chocolate",
    chocklate: "chocolate",
    choklet: "chocolate",
    choklate: "chocolate",
    maggi: "maggie",
    maggie: "maggie",
    magi: "maggie",
    noodle: "maggie",
    noodles: "maggie",
    chiz: "cheese",
    chese: "cheese",
    cheeze: "cheese",
    chesy: "cheesy",
    sandwitch: "sandwich",
    sanwich: "sandwich",
    sendwich: "sandwich",
    roll: "wraps",
    rolls: "wraps",
    frankie: "wraps",
    rap: "wrap",
    raps: "wraps",
    mohito: "mojito",
    mojto: "mojito",
    piza: "pizza",
    pizaa: "pizza",
    brger: "burger",
    burgr: "burger",
    fry: "fries",
    frech: "french",
    periperi: "peri",
    nutela: "nutella",
    biskoff: "biscoff",
    ferero: "ferrero",
    avacado: "avocado",
    avogado: "avocado",
    hazlenut: "hazelnut",
    heselnut: "hazelnut",
    strawbery: "strawberry",
    strabery: "strawberry",
    strobery: "strawberry",
    blubery: "blueberry",
    bluberry: "blueberry",
    watermelan: "watermelon",
    macha: "matcha",
    buba: "boba",
    bubble: "boba",
    tapioca: "boba",
    frape: "frappe",
    vafl: "waffles",
    wafel: "waffles",
    wafle: "waffles",
    pankake: "pancakes",
    browne: "brownie",
    brauni: "brownie",
    nachos: "breads",
    nacho: "breads",
    alu: "aloo",
    potato: "aloo",
    tikki: "aloo"
  };

  function normalizeSearchPhonetic(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/ph/g, "f")
      .replace(/ck/g, "k")
      .replace(/qu/g, "k")
      .replace(/w/g, "v")
      .replace(/c([aouk])/g, "k$1")
      .replace(/ch/g, "c")
      .replace(/ee/g, "i")
      .replace(/oo/g, "u")
      .replace(/([a-z])\1+/g, "$1")
      .replace(/\s+/g, " ")
      .trim();
  }

  function boundedEditDistance(a, b, maxDist) {
    const m = a.length;
    const n = b.length;
    if (Math.abs(m - n) > maxDist) return maxDist + 1;
    let prev = new Array(n + 1);
    let curr = new Array(n + 1);
    for (let j = 0; j <= n; j += 1) prev[j] = j;
    for (let i = 1; i <= m; i += 1) {
      curr[0] = i;
      let rowMin = curr[0];
      for (let j = 1; j <= n; j += 1) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
        if (curr[j] < rowMin) rowMin = curr[j];
      }
      if (rowMin > maxDist) return maxDist + 1;
      const tmp = prev;
      prev = curr;
      curr = tmp;
    }
    return prev[n];
  }

  function tokenMatchesSearchTarget(token, rawTarget, phoneticTarget, rawWords, phoneticWords) {
    if (!token) return true;
    if (rawTarget.includes(token)) return true;

    const syn = SEARCH_SYNONYM_MAP[token];
    if (syn && rawTarget.includes(syn)) return true;

    const pToken = normalizeSearchPhonetic(token);
    if (pToken.length >= 2 && phoneticTarget.includes(pToken)) return true;
    if (syn) {
      const pSyn = normalizeSearchPhonetic(syn);
      if (pSyn && phoneticTarget.includes(pSyn)) return true;
    }

    if (token.length >= 4) {
      const maxDist = token.length >= 6 ? 2 : 1;
      for (let i = 0; i < rawWords.length; i += 1) {
        const w = rawWords[i];
        if (w.length >= 3 && boundedEditDistance(token, w, maxDist) <= maxDist) {
          return true;
        }
        const pw = phoneticWords[i] || "";
        if (pw.length >= 3 && pToken.length >= 3 && boundedEditDistance(pToken, pw, 1) <= 1) {
          return true;
        }
      }
    }
    return false;
  }

  function searchMenuItems(rawQuery) {
    const q = String(rawQuery || "").trim().toLowerCase();
    if (!q) {
      return state.menu.map((item) => ({ item, score: 0 }));
    }

    const normQuery = q.replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    const tokens = normQuery.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) {
      return state.menu.map((item) => ({ item, score: 0 }));
    }

    const matched = [];
    state.menu.forEach((item) => {
      const catName = getCategoryName(item.category);
      const variantsText = Array.isArray(item.variants)
        ? item.variants.map((v) => (typeof v === "string" ? v : v.name)).join(" ")
        : "";
      const normName = item.name.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
      const rawTarget = `${item.name} ${catName} ${variantsText}`.toLowerCase();

      if (normName === normQuery) {
        matched.push({ item, score: 0 });
        return;
      }
      if (normName.startsWith(normQuery)) {
        matched.push({ item, score: 1 });
        return;
      }
      if (rawTarget.includes(q) || normName.includes(normQuery)) {
        matched.push({ item, score: 2 });
        return;
      }

      const phoneticTarget = normalizeSearchPhonetic(rawTarget);
      const rawWords = rawTarget.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
      const phoneticWords = rawWords.map((w) => normalizeSearchPhonetic(w));

      const allMatch = tokens.every((tok) =>
        tokenMatchesSearchTarget(tok, rawTarget, phoneticTarget, rawWords, phoneticWords)
      );
      if (allMatch) {
        matched.push({ item, score: 3 });
      }
    });

    matched.sort((a, b) => a.score - b.score);
    return matched;
  }

  function getFilteredMenu() {
    const q = state.searchQuery.trim().toLowerCase();
    if (!q) {
      return state.menu.filter(
        (item) => state.activeCategory === "all" || item.category === state.activeCategory
      );
    }
    return searchMenuItems(q).map((m) => m.item);
  }

  function getItemCartQty(itemId) {
    return state.cart
      .filter((c) => c.itemId === itemId)
      .reduce((sum, c) => sum + c.qty, 0);
  }

  function getOptionCartQty(itemId, variantLabel, unitPrice) {
    const key = `${itemId}__${variantLabel}__${Number(unitPrice)}`;
    const found = state.cart.find((c) => c.key === key);
    return found ? found.qty : 0;
  }

  function renderOptionButtonHtml(label, priceText, qty, dataAttrs, extraClass = "") {
    return `
      <button type="button" class="add-pill ${extraClass}${qty > 0 ? " is-selected" : ""}" ${dataAttrs}>
        <span class="size-lbl">${label}</span>
        <span>${priceText}</span>
      </button>
    `;
  }

  function buildMenuCardElement(item) {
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
      const regQty = getOptionCartQty(item.id, "Regular", item.sizes.Regular);
      const lrgQty = getOptionCartQty(item.id, "Large", item.sizes.Large);
      actionsHtml =
        renderOptionButtonHtml(
          "Reg",
          formatCurrency(item.sizes.Regular),
          regQty,
          `data-action="add-size" data-size="Regular"`,
          "primary-fill"
        ) +
        renderOptionButtonHtml(
          "Lrg",
          formatCurrency(item.sizes.Large),
          lrgQty,
          `data-action="add-size" data-size="Large"`,
          "primary-fill"
        );
    } else if (item.variants && item.allowQuickBase) {
      const plainQty = getOptionCartQty(item.id, "", item.price);
      actionsHtml =
        renderOptionButtonHtml(
          "Classic",
          formatCurrency(item.price),
          plainQty,
          `data-action="add-plain"`,
          "primary-fill"
        ) +
        `
        <button type="button" class="add-pill" data-action="open-modal">
          <span class="size-lbl">Tortilla</span>
          <span>+₹40</span>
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
      const shortAddon = addon.name
        .replace("Add Cheese Slice", "+Cheese")
        .replace("Add ", "+")
        .replace("Extra Dip", "+Dip");
      const plainQty = getOptionCartQty(item.id, "", item.price);
      const addonQty = getOptionCartQty(item.id, addon.name, item.price + addon.price);
      actionsHtml =
        renderOptionButtonHtml(
          "Add",
          formatCurrency(item.price),
          plainQty,
          `data-action="add-plain"`,
          "primary-fill"
        ) +
        renderOptionButtonHtml(
          escapeHtml(shortAddon),
          formatCurrency(item.price + addon.price),
          addonQty,
          `data-action="add-with-addon" title="${escapeHtml(addon.name)}"`,
          ""
        );
    } else if (item.isAddonItem) {
      const plainQty = getOptionCartQty(item.id, "", item.price);
      actionsHtml = renderOptionButtonHtml(
        "+ Add Wrap",
        `+${formatCurrency(item.price)}`,
        plainQty,
        `data-action="add-plain"`,
        ""
      );
    } else {
      const plainQty = getOptionCartQty(item.id, "", item.price);
      actionsHtml = renderOptionButtonHtml(
        "+ Add to Bill",
        formatCurrency(item.price),
        plainQty,
        `data-action="add-plain"`,
        "primary-fill"
      );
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

    card.querySelectorAll("button[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.action;
        if (action === "dec-option") {
          if (btn.dataset.size) {
            const size = btn.dataset.size;
            updateCartQty(`${item.id}__${size}__${Number(item.sizes[size])}`, -1);
          } else if (btn.hasAttribute("title") && item.addons && item.addons.length > 0) {
            const addon = item.addons[0];
            updateCartQty(`${item.id}__${addon.name}__${Number(item.price + addon.price)}`, -1);
          } else {
            updateCartQty(`${item.id}____${Number(item.price)}`, -1);
          }
          return;
        }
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

    return card;
  }

  function renderItemsIntoGrid(targetGrid, items, groupedAll) {
    if (items.length === 0) {
      targetGrid.innerHTML = `
        <div class="empty-menu">
          <p><strong>No matching menu items found.</strong></p>
          <p style="margin-top:6px;font-size:0.85rem;">Try another search word or click "+ Custom Item" to add a special item.</p>
        </div>
      `;
      return;
    }

    targetGrid.innerHTML = "";
    const frag = document.createDocumentFragment();

    if (groupedAll) {
      window.CRAVORY_CATEGORIES.forEach((cat) => {
        if (cat.id === "all") return;
        const catItems = items.filter((i) => i.category === cat.id);
        if (catItems.length === 0) return;

        const heading = document.createElement("div");
        heading.className = "menu-group-heading";
        heading.innerHTML = `
          <div class="menu-group-title">
            <span>${cat.icon}</span>
            <span>${escapeHtml(cat.name)}</span>
          </div>
          <span class="menu-group-count">${catItems.length} item${catItems.length === 1 ? "" : "s"}</span>
        `;
        frag.appendChild(heading);

        catItems.forEach((item) => {
          frag.appendChild(buildMenuCardElement(item));
        });
      });
    } else {
      items.forEach((item) => {
        frag.appendChild(buildMenuCardElement(item));
      });
    }

    targetGrid.appendChild(frag);
  }

  function buildWaitingCenterCard(ord, isTakenUnpaidSection = false) {
    const isUnpaid = ord.paymentMode === "Pending";
    const itemsHtml = (ord.items || [])
      .map(
        (i) =>
          `<span class="waiting-item-chip"><span class="waiting-qty-strong">${i.qty}×</span> <span>${escapeHtml(
            i.name
          )}</span>${
            i.variantLabel ? `<span class="waiting-var-tag">(${escapeHtml(i.variantLabel)})</span>` : ""
          }</span>`
      )
      .join("");

    const card = document.createElement("div");
    card.className = `waiting-center-card${isTakenUnpaidSection ? " is-unpaid-taken" : ""}`;
    card.innerHTML = `
      <div class="waiting-row-head">
        <div class="waiting-row-meta">
          <span class="waiting-num-pill">#${escapeHtml(ord.orderNumber)}</span>
          <span class="waiting-type-label">${escapeHtml(ord.orderType || "Dine-In")}${
      ord.customerName ? ` • ${escapeHtml(ord.customerName)}` : ""
    }</span>
          ${
            isTakenUnpaidSection
              ? `<span class="waiting-taken-pill">✅ Taken${
                  ord.takenAt ? ` • ${escapeHtml(ord.takenAt.split(", ")[1] || ord.takenAt)}` : ""
                }</span>`
              : `<span class="waiting-elapsed-badge" data-waiting-since="${escapeHtml(
                  ord.timestampIso || ""
                )}">⏱ ${escapeHtml(formatWaitingElapsed(ord.timestampIso))}</span>`
          }
          <span class="waiting-pay-pill${isUnpaid ? " unpaid" : ""}">${
      isUnpaid ? "💸 Unpaid" : escapeHtml(formatPaymentDisplay(ord))
    }</span>
          <span class="waiting-price-text">${formatCurrency(ord.total)}</span>
        </div>
        <div class="waiting-row-actions">
          ${
            isTakenUnpaidSection
              ? `<button type="button" class="btn-mini-icon" data-w-taken title="Move back to Waiting">↩ Wait</button>`
              : `<button type="button" class="btn-mini-taken" data-w-taken>✅ Taken</button>`
          }
          ${
            isUnpaid
              ? `<button type="button" class="btn-mini-pay cash" data-w-cash>💵 Cash</button>
                 <button type="button" class="btn-mini-pay upi" data-w-upi>📱 UPI</button>
                 <button type="button" class="btn-mini-pay split" data-w-split-toggle>🔀 Split</button>`
              : ""
          }
          <button type="button" class="btn-mini-icon" data-w-edit title="Edit Order">✏️ Edit</button>
          <button type="button" class="btn-mini-icon" data-w-print title="Print Bill / KOT">🖨️ Print</button>
        </div>
      </div>
      ${
        isUnpaid
          ? `<div class="waiting-split-inline hidden">
               <span>Cash ₹</span>
               <input type="number" min="0" max="${ord.total}" step="1" data-w-split-cash placeholder="0" />
               <span data-w-split-upi style="color:#1e3a8a;">UPI: ${formatCurrency(ord.total)}</span>
               <button type="button" class="btn-mini-taken" data-w-split-confirm>✅ Confirm Paid</button>
             </div>`
          : ""
      }
      <div class="waiting-items-line">${itemsHtml}${
      ord.notes ? `<span class="waiting-inline-note">📝 ${escapeHtml(ord.notes)}</span>` : ""
    }</div>
    `;

    card.querySelector("[data-w-taken]").addEventListener("click", () => {
      toggleOrderTaken(ord.id, ord.orderNumber);
    });
    const cashBtn = card.querySelector("[data-w-cash]");
    if (cashBtn) {
      cashBtn.addEventListener("click", () => markOrderAsPaid(ord.id, ord.orderNumber, "Cash"));
    }
    const upiBtn = card.querySelector("[data-w-upi]");
    if (upiBtn) {
      upiBtn.addEventListener("click", () => markOrderAsPaid(ord.id, ord.orderNumber, "UPI"));
    }
    const splitToggleBtn = card.querySelector("[data-w-split-toggle]");
    if (splitToggleBtn) {
      const splitBar = card.querySelector(".waiting-split-inline");
      const cashInp = card.querySelector("[data-w-split-cash]");
      const upiLbl = card.querySelector("[data-w-split-upi]");
      const confirmBtn = card.querySelector("[data-w-split-confirm]");
      splitToggleBtn.addEventListener("click", () => {
        splitBar.classList.toggle("hidden");
        if (!splitBar.classList.contains("hidden")) cashInp.focus();
      });
      cashInp.addEventListener("input", () => {
        const c = Math.max(0, Math.min(ord.total, Number(cashInp.value) || 0));
        const u = Math.max(0, ord.total - c);
        upiLbl.textContent = `UPI: ${formatCurrency(u)}`;
      });
      confirmBtn.addEventListener("click", () => {
        const c = Math.max(0, Math.min(ord.total, Number(cashInp.value) || 0));
        const u = Math.max(0, ord.total - c);
        if (c === 0) {
          markOrderAsPaid(ord.id, ord.orderNumber, "UPI");
        } else if (u === 0) {
          markOrderAsPaid(ord.id, ord.orderNumber, "Cash");
        } else {
          markOrderAsPaid(ord.id, ord.orderNumber, "Cash+UPI", { cash: c, upi: u });
        }
      });
    }
    card.querySelector("[data-w-edit]").addEventListener("click", () => {
      startEditingOrder(ord.id, ord.orderNumber);
    });
    card.querySelector("[data-w-print]").addEventListener("click", () => {
      openReceiptForPrint(ord.billText || formatBillText(ord), ord);
    });

    return card;
  }

  function openWaitingOrdersPage() {
    state.activeCategory = "__waiting__";
    if (state.searchQuery) {
      state.searchQuery = "";
      el.searchInput.value = "";
      el.clearSearchBtn.classList.add("hidden");
    }
    renderCategories();
    renderMenu();
  }

  function renderWaitingOrdersCenterView() {
    const waitingOrders = getTodayWaitingOrders();
    const unpaidTakenOrders = getTodayTakenUnpaidOrders();
    if (el.menuMetaBar) el.menuMetaBar.classList.add("hidden");

    el.menuGrid.classList.add("is-waiting-view");
    el.menuGrid.innerHTML = "";

    if (waitingOrders.length === 0 && unpaidTakenOrders.length === 0) {
      el.menuGrid.innerHTML = `
        <div class="empty-menu">
          <p><strong>🎉 All caught up! No waiting or unpaid orders right now.</strong></p>
          <p style="margin-top:6px;font-size:0.85rem;">Tap any category on the left or click below to return to the menu.</p>
          <button type="button" class="btn btn-primary" data-back-to-menu style="margin-top:12px;">🍽️ Back to Menu</button>
        </div>
      `;
      const backBtn = el.menuGrid.querySelector("[data-back-to-menu]");
      if (backBtn) {
        backBtn.addEventListener("click", () => {
          state.activeCategory = "all";
          renderCategories();
          renderMenu();
        });
      }
      return;
    }

    const frag = document.createDocumentFragment();
    if (waitingOrders.length > 0) {
      const wHead = document.createElement("div");
      wHead.className = "waiting-section-divider";
      wHead.innerHTML = `<span>⏳ Waiting for Food / Drinks (${waitingOrders.length})</span><span style="font-size:0.72rem;font-weight:700;">Tap ✅ Taken when handed to customer</span>`;
      frag.appendChild(wHead);
      waitingOrders.forEach((ord) => frag.appendChild(buildWaitingCenterCard(ord, false)));
    }

    if (unpaidTakenOrders.length > 0) {
      const uHead = document.createElement("div");
      uHead.className = "waiting-section-divider is-unpaid";
      uHead.innerHTML = `<span>💸 Already Taken • Payment Pending (${unpaidTakenOrders.length})</span><span>Collect Cash / UPI / Split below</span>`;
      frag.appendChild(uHead);
      unpaidTakenOrders.forEach((ord) => frag.appendChild(buildWaitingCenterCard(ord, true)));
    }

    el.menuGrid.appendChild(frag);
  }

  function renderMenu() {
    if (state.activeCategory === "__waiting__" && !state.searchQuery.trim()) {
      renderWaitingOrdersCenterView();
      return;
    }

    if (el.menuMetaBar) el.menuMetaBar.classList.remove("hidden");
    el.menuGrid.classList.remove("is-waiting-view");
    const items = getFilteredMenu();
    const catTitle =
      state.activeCategory === "__waiting__" ? "All Items" : getCategoryName(state.activeCategory);
    el.activeCategoryTitle.textContent = state.searchQuery.trim()
      ? `Search: "${state.searchQuery.trim()}"`
      : catTitle;
    el.menuCountText.textContent = `Showing ${items.length} item${items.length === 1 ? "" : "s"}`;

    renderItemsIntoGrid(el.menuGrid, items, state.activeCategory === "all" && !state.searchQuery.trim());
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
    const discountPercent = Math.min(100, Math.max(0, Number(state.discount) || 0));
    const discount = Math.round((subtotal * discountPercent) / 100);
    const grandTotal = Math.max(0, subtotal - discount);
    return { totalQty, subtotal, discount, discountPercent, grandTotal };
  }

  function renderCart() {
    const isEditing = Boolean(state.editingOrderNumber);
    el.editingBanner.classList.toggle("hidden", !isEditing);
    if (isEditing) {
      el.editingBillLabel.textContent = `#${state.editingOrderNumber}`;
      el.orderNumberDisplay.textContent = `Editing #${state.editingOrderNumber}`;
      el.saveOrderBtn.innerHTML = `<span>💾</span><span>Update Order #${escapeHtml(state.editingOrderNumber)}</span>`;
      el.previewSaveOrderBtn.textContent = `💾 Update Order`;
    } else {
      el.orderNumberDisplay.textContent = `Bill #${getCurrentBillNumber()}`;
      el.saveOrderBtn.innerHTML = `<span>✅</span><span>Save Order to History</span>`;
      el.previewSaveOrderBtn.textContent = `✅ Save Order`;
    }
    const { totalQty, subtotal, discount, discountPercent, grandTotal } = calculateTotals();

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

    if (discount > 0 || discountPercent > 0) {
      el.discountLine.classList.remove("hidden");
      if (el.discountPercentLabel) {
        el.discountPercentLabel.textContent = discountPercent > 0 ? `(${discountPercent}%)` : "";
      }
      el.discountAmountDisplay.textContent = `-${formatCurrency(discount)}`;
    } else {
      el.discountLine.classList.add("hidden");
    }

    el.grandTotalDisplay.textContent = formatCurrency(grandTotal);
    renderPaymentHelpersUI(grandTotal);

    const hasItems = state.cart.length > 0;
    if (el.holdOrderBtn) {
      el.holdOrderBtn.disabled = !hasItems || Boolean(state.editingOrderNumber);
    }
    el.saveOrderBtn.disabled = !hasItems;
    el.previewBillBtn.disabled = !hasItems;
    el.copyBillBtn.disabled = !hasItems;

    el.mobileQty.textContent = totalQty;
    el.mobileTotal.textContent = formatCurrency(grandTotal);
    el.mobileCartBar.classList.toggle("hidden", !hasItems);
    saveDraftCart();
  }

  function normalizeVariantOption(v) {
    return typeof v === "string" ? { name: v, price: 0 } : v;
  }

  // --- Variant / Add-on Modal ---
  function openItemModal(item) {
    const firstVar = item.variants && item.variants.length ? normalizeVariantOption(item.variants[0]).name : "";
    state.modalSelection = {
      item,
      variant: firstVar,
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
      const groupHeading = item.variantTitle || "Select Flavor / Style";
      html += `<div><div class="modal-group-title">${escapeHtml(groupHeading)}</div><div class="option-grid">`;
      item.variants.forEach((raw) => {
        const v = normalizeVariantOption(raw);
        const rightText = v.price > 0 ? `+${formatCurrency(v.price)}` : variant === v.name ? "✓" : "";
        html += `<button type="button" class="option-btn${variant === v.name ? " selected" : ""}" data-variant="${escapeHtml(v.name)}">
          <span>${escapeHtml(v.name)}</span>
          <span>${rightText}</span>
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
    const { item, variant, selectedAddons } = state.modalSelection;
    let total = item.price;
    if (item.variants && variant) {
      const matched = item.variants.map(normalizeVariantOption).find((v) => v.name === variant);
      if (matched && matched.price > 0) total += matched.price;
    }
    if (item.addons) {
      item.addons.forEach((ad) => {
        if (selectedAddons.has(ad.name)) total += ad.price;
      });
    }
    return total;
  }

  function renderPaymentHelpersUI(grandTotal = calculateTotals().grandTotal) {
    const isSplitMode = state.paymentMode === "Cash+UPI";
    if (el.splitPayBox) {
      el.splitPayBox.classList.toggle("hidden", !isSplitMode);
      if (isSplitMode) {
        const clampedCash = Math.max(0, Math.min(grandTotal, Number(state.splitCash) || 0));
        state.splitCash = clampedCash;
        state.splitUpi = Math.max(0, grandTotal - clampedCash);
        if (document.activeElement !== el.splitCashInput) {
          el.splitCashInput.value = state.splitCash > 0 ? String(state.splitCash) : "";
        }
        if (document.activeElement !== el.splitUpiInput) {
          el.splitUpiInput.value = grandTotal > 0 ? String(state.splitUpi) : "";
        }
      }
    }

    const showChangeCalc =
      state.cart.length > 0 &&
      grandTotal > 0 &&
      (state.paymentMode === "Cash" || state.paymentMode === "Cash+UPI");

    if (el.cashChangeBox) {
      el.cashChangeBox.classList.toggle("hidden", !showChangeCalc);
      if (showChangeCalc) {
        const cashDue = isSplitMode ? Math.min(grandTotal, Number(state.splitCash) || 0) : grandTotal;
        if (document.activeElement !== el.cashGivenInput) {
          el.cashGivenInput.value = state.cashGiven > 0 ? String(state.cashGiven) : "";
        }
        if (state.cashGiven > 0 && cashDue > 0) {
          const diff = state.cashGiven - cashDue;
          el.cashChangeResult.classList.remove("hidden", "return", "short", "exact");
          if (diff > 0) {
            el.cashChangeResult.classList.add("return");
            el.cashChangeResult.innerHTML = `<span>💵 Return to Customer</span><strong>${formatCurrency(diff)}</strong>`;
          } else if (diff === 0) {
            el.cashChangeResult.classList.add("exact");
            el.cashChangeResult.innerHTML = `<span>✅ Exact Cash Received</span><strong>${formatCurrency(0)}</strong>`;
          } else {
            el.cashChangeResult.classList.add("short");
            el.cashChangeResult.innerHTML = `<span>⚠️ Still Pending Cash</span><strong>${formatCurrency(Math.abs(diff))}</strong>`;
          }
        } else {
          el.cashChangeResult.classList.add("hidden");
        }
      }
    }
  }

  function getOrderCashUpiAmounts(ord) {
    if (!ord) return { cash: 0, upi: 0 };
    if (ord.paymentMode === "Cash") return { cash: Number(ord.total) || 0, upi: 0 };
    if (ord.paymentMode === "UPI") return { cash: 0, upi: Number(ord.total) || 0 };
    if (ord.paymentMode === "Cash+UPI") {
      if (Number.isFinite(Number(ord.cashAmount)) && Number.isFinite(Number(ord.upiAmount))) {
        return { cash: Number(ord.cashAmount) || 0, upi: Number(ord.upiAmount) || 0 };
      }
      const m = String(ord.billText || "").match(/Cash\s+Rs\.?\s*(\d+)\s*\+\s*UPI\s+Rs\.?\s*(\d+)/i);
      if (m) return { cash: Number(m[1]) || 0, upi: Number(m[2]) || 0 };
      return { cash: Number(ord.total) || 0, upi: 0 };
    }
    return { cash: 0, upi: 0 };
  }

  function formatPaymentDisplay(ord) {
    if (!ord) return "";
    if (ord.paymentMode === "Cash+UPI") {
      const split = getOrderCashUpiAmounts(ord);
      return `Cash+UPI (${formatCurrency(split.cash)} + ${formatCurrency(split.upi)})`;
    }
    return ord.paymentMode;
  }

  // --- Order Building & Saving ---
  function buildBillData(timestampDate = new Date(), existingOrder = null) {
    const { totalQty, subtotal, discount, discountPercent, grandTotal } = calculateTotals();
    const takenNow = Boolean(el.markTakenOnSaveCheckbox.checked);
    const ts = formatTimestamp(timestampDate);

    let takenAt = null;
    if (takenNow) {
      takenAt = existingOrder && existingOrder.takenAt ? existingOrder.takenAt : ts;
    }

    let cashAmount = 0;
    let upiAmount = 0;
    if (state.paymentMode === "Cash") {
      cashAmount = grandTotal;
    } else if (state.paymentMode === "UPI") {
      upiAmount = grandTotal;
    } else if (state.paymentMode === "Cash+UPI") {
      cashAmount = Math.max(0, Math.min(grandTotal, Number(state.splitCash) || 0));
      upiAmount = Math.max(0, grandTotal - cashAmount);
    }

    return {
      id: existingOrder
        ? existingOrder.id || `${existingOrder.orderNumber}_${existingOrder.timestampIso || Date.now()}`
        : `${getTodayDateKey()}_${getCurrentBillNumber()}_${Date.now()}`,
      orderNumber: existingOrder ? existingOrder.orderNumber : getCurrentBillNumber(),
      timestampIso: existingOrder ? existingOrder.timestampIso : timestampDate.toISOString(),
      timestampText: existingOrder ? existingOrder.timestampText : ts,
      editedAt: existingOrder ? ts : null,
      shopName: state.settings.shopName || "CRAVORY CAFE",
      orderType: state.orderType,
      customerName: el.customerNameInput.value.trim(),
      customerPhone: el.customerPhoneInput.value.trim(),
      paymentMode: state.paymentMode,
      cashAmount,
      upiAmount,
      notes: el.orderNotesInput.value.trim(),
      takenByCustomer: takenNow,
      takenAt,
      items: state.cart.map((c) => ({ ...c })),
      totalQty,
      subtotal,
      discount,
      discountPercent,
      total: grandTotal
    };
  }

  function formatKotText(bill) {
    const lines = [];
    lines.push(`*** KITCHEN ORDER (KOT) ***`);
    lines.push(`==============================`);
    lines.push(`BILL NO: #${bill.orderNumber}   [${String(bill.orderType || "Dine-In").toUpperCase()}]`);
    lines.push(`Time: ${bill.timestampText}`);
    if (bill.customerName) lines.push(`Table / Name: ${bill.customerName}`);
    lines.push(`------------------------------`);
    (bill.items || []).forEach((item) => {
      const label = item.variantLabel ? ` (${item.variantLabel})` : "";
      lines.push(`${item.qty}x ${item.name}${label}`);
    });
    lines.push(`------------------------------`);
    if (bill.notes) {
      lines.push(`*** NOTE: ${String(bill.notes).toUpperCase()} ***`);
    } else {
      lines.push(`Total Items: ${bill.totalQty}`);
    }
    lines.push(`==============================`);
    return lines.join("\n");
  }

  function applyPrintModeVisibility(hasKot = true) {
    if (!hasKot) {
      if (el.printModeTabs) el.printModeTabs.classList.add("hidden");
      if (el.customerSlipBox) {
        el.customerSlipBox.classList.remove("hidden", "print-split-break");
      }
      if (el.slipCutDivider) el.slipCutDivider.classList.add("hidden");
      if (el.kotSlipBox) el.kotSlipBox.classList.add("hidden");
      return;
    }

    if (el.printModeTabs) el.printModeTabs.classList.remove("hidden");
    document.querySelectorAll("[data-print-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.printMode === state.printMode);
    });

    const showCust = state.printMode === "both" || state.printMode === "customer";
    const showKot = state.printMode === "both" || state.printMode === "kot";
    const showCut = state.printMode === "both";

    if (el.customerSlipBox) {
      el.customerSlipBox.classList.toggle("hidden", !showCust);
      el.customerSlipBox.classList.toggle("print-split-break", showCut);
    }
    if (el.slipCutDivider) el.slipCutDivider.classList.toggle("hidden", !showCut);
    if (el.kotSlipBox) el.kotSlipBox.classList.toggle("hidden", !showKot);
  }

  function openReceiptForPrint(text, billObj = null, showSaveBtn = false) {
    el.receiptPreviewText.textContent = text;
    if (billObj && el.kotPreviewText) {
      el.kotPreviewText.textContent = formatKotText(billObj);
      applyPrintModeVisibility(true);
    } else {
      if (el.kotPreviewText) el.kotPreviewText.textContent = "";
      applyPrintModeVisibility(false);
    }
    el.previewSaveOrderBtn.classList.toggle("hidden", !showSaveBtn);
    el.previewModal.classList.remove("hidden");
  }

  function formatBillText(bill) {
    const lines = [];
    lines.push(`${bill.shopName} - ORDER BILL`);
    lines.push(`==============================`);
    lines.push(`Bill No: #${bill.orderNumber}`);
    lines.push(`Order Time: ${bill.timestampText}`);
    lines.push(`Order Type: ${bill.orderType}`);
    lines.push(
      `Pickup Status: ${
        bill.takenByCustomer
          ? `Taken by Customer${bill.takenAt ? ` (${bill.takenAt})` : ""}`
          : "Waiting for Customer"
      }`
    );
    if (bill.customerName) lines.push(`Table / Customer: ${bill.customerName}`);
    if (bill.customerPhone) lines.push(`Customer Ph: ${bill.customerPhone}`);
    lines.push(`------------------------------`);
    lines.push(`ITEMS (${bill.totalQty}):`);

    (bill.items || []).forEach((item, idx) => {
      const label = item.variantLabel ? ` (${item.variantLabel})` : "";
      const lineTotal = item.unitPrice * item.qty;
      lines.push(`${idx + 1}. ${item.qty}x ${item.name}${label} - Rs.${lineTotal}`);
    });

    lines.push(`------------------------------`);
    lines.push(`Subtotal: Rs.${bill.subtotal}`);
    if (bill.discount > 0) {
      lines.push(`Discount${bill.discountPercent ? ` (${bill.discountPercent}%)` : ""}: -Rs.${bill.discount}`);
    }
    lines.push(`GRAND TOTAL: Rs.${bill.total}`);
    if (bill.paymentMode === "Cash+UPI") {
      const split = getOrderCashUpiAmounts(bill);
      lines.push(`Payment Mode: Cash+UPI (Cash Rs.${split.cash} + UPI Rs.${split.upi})`);
    } else {
      lines.push(`Payment Mode: ${bill.paymentMode}`);
    }
    if (bill.notes) lines.push(`Note: ${bill.notes}`);
    lines.push(`------------------------------`);
    lines.push(`Thank You! Visit Again!`);
    lines.push(`==============================`);
    return lines.join("\n");
  }

  async function saveCurrentOrder() {
    if (state.isSavingOrder || state.cart.length === 0) return;

    if (state.paymentMode === "Cash+UPI") {
      const { grandTotal } = calculateTotals();
      const splitCash = Math.max(0, Math.min(grandTotal, Number(state.splitCash) || 0));
      if (grandTotal > 0 && splitCash <= 0 && el.splitCashInput && el.splitCashInput.value.trim() === "") {
        showToast("Enter Cash ₹ amount (UPI auto-calculates)");
        el.splitCashInput.focus();
        return;
      }
    }

    state.isSavingOrder = true;
    el.saveOrderBtn.disabled = true;
    el.previewSaveOrderBtn.disabled = true;

    try {
      if (state.editingOrderNumber) {
        const idx = state.orders.findIndex((o) =>
          state.editingOrderId ? o.id === state.editingOrderId : o.orderNumber === state.editingOrderNumber
        );
        if (idx !== -1) {
          const updatedBill = buildBillData(new Date(), state.orders[idx]);
          updatedBill.billText = formatBillText(updatedBill);
          state.orders[idx] = updatedBill;
          saveOrdersToStorage();
          const editedNum = updatedBill.orderNumber;
          resetCurrentOrder();
          openWaitingOrdersPage();
          el.previewModal.classList.add("hidden");
          el.billPanel.classList.remove("mobile-open");
          showToast(`💾 Order #${editedNum} updated!`);
          sendOrQueueDbAction({ action: "updateOrder", order: updatedBill }).catch((err) =>
            showToast(`DB sync failed: ${err.message}`)
          );
          return;
        }
        state.editingOrderId = null;
        state.editingOrderNumber = null;
      }

      const bill = buildBillData(new Date());
      bill.billText = formatBillText(bill);

      state.orders.unshift(bill);
      saveOrdersToStorage();
      if (state.dbConnected) {
        state.totalDbOrders += 1;
        updateStorageMeterUI();
      }

      const { startIso: todayStartIso, endIso: todayEndIso } = getTodayRangeIso();
      const todayKey = getTodayDateKey();

      state.orderSeq.seq += 1;
      saveOrderSeq();

      const newlyLowStock = deductInventoryForOrder(bill);

      resetCurrentOrder();
      openWaitingOrdersPage();
      el.previewModal.classList.add("hidden");
      el.billPanel.classList.remove("mobile-open");
      if (state.loggedRole === "admin" && newlyLowStock.length > 0) {
        const names = newlyLowStock.slice(0, 2).map((s) => `${s.name} (${s.qty} ${s.unit})`).join(", ");
        showToast(`✅ #${bill.orderNumber} saved • ⚠️ Low stock: ${names}`);
      } else {
        showToast(`✅ Order #${bill.orderNumber} saved!`);
      }

      sendOrQueueDbAction({
        action: "createOrder",
        order: bill,
        todayStartIso,
        todayEndIso,
        todayKey
      })
        .then((res) => {
          if (res && res.assignedOrderNumber) {
            applyAssignedOrderNumberLocally(bill.id, res.assignedOrderNumber, res.seqState, todayKey);
            if (!el.historyModal.classList.contains("hidden")) renderHistoryModalContent();
          }
        })
        .catch((err) => showToast(`DB save failed: ${err.message}`));
    } finally {
      state.isSavingOrder = false;
      el.previewSaveOrderBtn.disabled = false;
      el.saveOrderBtn.disabled = state.cart.length === 0;
    }
  }

  function startEditingOrder(orderId, orderNumber) {
    const order = state.orders.find((o) =>
      orderId ? o.id === orderId : o.orderNumber === orderNumber
    );
    if (!order) return;

    state.editingOrderId = order.id || null;
    state.editingOrderNumber = order.orderNumber;
    state.cart = (order.items || []).map((item) => ({
      ...item,
      key: item.key || `${item.itemId}__${item.variantLabel || ""}__${item.unitPrice}`
    }));
    state.orderType = order.orderType || "Dine-In";
    state.paymentMode = order.paymentMode && order.paymentMode !== "Card" ? order.paymentMode : "Cash";
    const split = getOrderCashUpiAmounts(order);
    state.splitCash = order.paymentMode === "Cash+UPI" ? split.cash : 0;
    state.splitUpi = order.paymentMode === "Cash+UPI" ? split.upi : 0;
    state.cashGiven = 0;
    const savedDiscRs = Number(order.discount) || 0;
    const savedSub = Number(order.subtotal) || 0;
    state.discount = Number.isFinite(Number(order.discountPercent))
      ? Math.min(100, Math.max(0, Number(order.discountPercent)))
      : savedSub > 0 && savedDiscRs > 0
      ? Math.min(100, Math.round((savedDiscRs / savedSub) * 100))
      : 0;

    el.discountInput.value = String(state.discount);
    el.customerNameInput.value = order.customerName || "";
    el.customerPhoneInput.value = order.customerPhone || "";
    el.orderNotesInput.value = order.notes || "";
    el.markTakenOnSaveCheckbox.checked = Boolean(order.takenByCustomer);

    document.querySelectorAll("[data-order-type]").forEach((b) =>
      b.classList.toggle("active", b.dataset.orderType === state.orderType)
    );
    document.querySelectorAll("[data-payment]").forEach((b) =>
      b.classList.toggle("active", b.dataset.payment === state.paymentMode)
    );

    renderCart();
    renderMenu();
    el.historyModal.classList.add("hidden");
    el.billPanel.classList.add("mobile-open");
    showToast(`✏️ Editing Order #${order.orderNumber} — make changes and click Update Order`);
  }

  // --- Held / Multi-Customer Orders ---
  function loadHeldOrders() {
    try {
      const list = JSON.parse(localStorage.getItem(STORAGE_KEYS.HELD_ORDERS));
      return Array.isArray(list) ? list : [];
    } catch (_) {
      return [];
    }
  }

  function saveHeldOrders() {
    try {
      localStorage.setItem(STORAGE_KEYS.HELD_ORDERS, JSON.stringify(state.heldOrders));
    } catch (_) {}
  }

  function buildHeldSnapshotFromCurrent() {
    const { totalQty, grandTotal } = calculateTotals();
    const customerName = el.customerNameInput.value.trim();
    const nextNum = state.heldOrders.length + 1;
    const label = customerName || `Hold Order #${nextNum}`;
    return {
      heldId: `hold_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      label,
      heldAt: new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      }),
      orderType: state.orderType,
      customerName,
      customerPhone: el.customerPhoneInput.value.trim(),
      paymentMode: state.paymentMode,
      splitCash: state.splitCash,
      splitUpi: state.splitUpi,
      discount: state.discount,
      notes: el.orderNotesInput.value.trim(),
      markTaken: Boolean(el.markTakenOnSaveCheckbox.checked),
      cart: state.cart.map((c) => ({ ...c })),
      totalQty,
      total: grandTotal
    };
  }

  function holdCurrentOrder() {
    if (state.cart.length === 0 || state.editingOrderNumber) return;
    const snapshot = buildHeldSnapshotFromCurrent();
    state.heldOrders.push(snapshot);
    saveHeldOrders();
    resetCurrentOrder();
    el.billPanel.classList.remove("mobile-open");
    renderHeldOrders();
    showToast(`⏸ ${snapshot.label} put on hold — ready for next customer!`);
  }

  function resumeHeldOrder(heldId) {
    const idx = state.heldOrders.findIndex((h) => h.heldId === heldId);
    if (idx === -1) return;

    const target = state.heldOrders[idx];
    state.heldOrders.splice(idx, 1);

    // If counter currently has another active unfinished bill, auto-hold it instead of losing it
    if (state.cart.length > 0 && !state.editingOrderNumber) {
      state.heldOrders.push(buildHeldSnapshotFromCurrent());
    }
    saveHeldOrders();

    state.editingOrderId = null;
    state.editingOrderNumber = null;
    state.cart = (target.cart || []).map((c) => ({ ...c }));
    state.orderType = target.orderType || "Dine-In";
    state.paymentMode =
      target.paymentMode && target.paymentMode !== "Card" ? target.paymentMode : "Cash";
    state.splitCash = Math.max(0, Number(target.splitCash) || 0);
    state.splitUpi = Math.max(0, Number(target.splitUpi) || 0);
    state.cashGiven = 0;
    state.discount = Math.max(0, Number(target.discount) || 0);

    el.discountInput.value = String(state.discount);
    el.customerNameInput.value = target.customerName || "";
    el.customerPhoneInput.value = target.customerPhone || "";
    el.orderNotesInput.value = target.notes || "";
    el.markTakenOnSaveCheckbox.checked = Boolean(target.markTaken);

    document.querySelectorAll("[data-order-type]").forEach((b) =>
      b.classList.toggle("active", b.dataset.orderType === state.orderType)
    );
    document.querySelectorAll("[data-payment]").forEach((b) =>
      b.classList.toggle("active", b.dataset.payment === state.paymentMode)
    );

    renderCart();
    renderMenu();
    renderHeldOrders();
    showToast(`▶ Resumed ${target.label} — add items or Save Order!`);
  }

  function discardHeldOrder(heldId) {
    state.heldOrders = state.heldOrders.filter((h) => h.heldId !== heldId);
    saveHeldOrders();
    renderHeldOrders();
    showToast("Removed held order");
  }

  function renderHeldOrders() {
    if (!el.heldOrdersSection || !el.heldOrdersList) return;
    const list = state.heldOrders || [];
    if (list.length === 0) {
      el.heldOrdersSection.classList.add("hidden");
      el.heldOrdersList.innerHTML = "";
      return;
    }

    el.heldOrdersSection.classList.remove("hidden");
    el.heldOrdersCount.textContent = String(list.length);
    el.heldOrdersList.innerHTML = "";

    list.forEach((h) => {
      const itemsSummary = (h.cart || [])
        .map((i) => `${i.qty}× ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ""}`)
        .join(", ");

      const card = document.createElement("div");
      card.className = "held-order-card";
      card.innerHTML = `
        <div class="held-card-top">
          <span class="held-card-title">${escapeHtml(h.label)} • ${escapeHtml(h.orderType)}</span>
          <span class="held-card-amount">${formatCurrency(h.total)}</span>
        </div>
        <div class="held-card-items">${escapeHtml(itemsSummary)}</div>
        <div class="held-card-actions">
          <span class="held-card-time">🕒 ${escapeHtml(h.heldAt)}</span>
          <div style="display:flex;gap:5px;">
            <button type="button" class="btn-discard-held" title="Delete held order">✕</button>
            <button type="button" class="btn-resume-order">▶ Resume</button>
          </div>
        </div>
      `;
      card.querySelector(".btn-resume-order").addEventListener("click", () => {
        resumeHeldOrder(h.heldId);
      });
      card.querySelector(".btn-discard-held").addEventListener("click", () => {
        discardHeldOrder(h.heldId);
      });
      el.heldOrdersList.appendChild(card);
    });
  }

  function resetCurrentOrder() {
    state.editingOrderId = null;
    state.editingOrderNumber = null;
    state.cart = [];
    state.discount = 0;
    state.splitCash = 0;
    state.splitUpi = 0;
    state.cashGiven = 0;
    if (el.splitCashInput) el.splitCashInput.value = "";
    if (el.splitUpiInput) el.splitUpiInput.value = "";
    if (el.cashGivenInput) el.cashGivenInput.value = "";
    el.discountInput.value = "0";
    el.customerNameInput.value = "";
    el.customerPhoneInput.value = "";
    el.orderNotesInput.value = "";
    el.markTakenOnSaveCheckbox.checked = false;
    localStorage.removeItem(STORAGE_KEYS.DRAFT_CART);
    renderCart();
    renderMenu();
  }

  function isOrderToday(order) {
    if (order && order.timestampIso) {
      const d = new Date(order.timestampIso);
      if (!Number.isNaN(d.getTime())) {
        const now = new Date();
        return (
          d.getFullYear() === now.getFullYear() &&
          d.getMonth() === now.getMonth() &&
          d.getDate() === now.getDate()
        );
      }
    }
    const todayPrefix = formatTimestamp(new Date()).split(",")[0];
    return String((order && order.timestampText) || "").startsWith(todayPrefix);
  }

  // --- Order History, Taken Status & Password Delete ---
  function updateHistoryBadge() {
    const todayCount = state.orders.filter(
      (o) => isOrderToday(o) && o.paymentMode !== "Canceled"
    ).length;
    el.todayCountBadge.textContent = todayCount;
    renderCategories();
    if (state.activeCategory === "__waiting__" && !state.searchQuery.trim()) {
      renderMenu();
    }
  }

  function findOrderEverywhere(orderId, orderNumber) {
    const match = (o) => (orderId ? o.id === orderId : o.orderNumber === orderNumber);
    return state.orders.find(match) || state.archive.orders.find(match) || null;
  }

  function syncOrderUpdateAcrossViews(updatedOrder) {
    const match = (o) => (updatedOrder.id ? o.id === updatedOrder.id : o.orderNumber === updatedOrder.orderNumber);
    const idxToday = state.orders.findIndex(match);
    if (idxToday !== -1) state.orders[idxToday] = updatedOrder;
    const idxArch = state.archive.orders.findIndex(match);
    if (idxArch !== -1) state.archive.orders[idxArch] = updatedOrder;
    saveOrdersToStorage();
  }

  function cancelOrRestoreOrder(orderId, orderNumber) {
    const order = findOrderEverywhere(orderId, orderNumber);
    if (!order) return;

    if (order.paymentMode !== "Canceled") {
      state.pendingCancelTarget = { id: order.id, orderNumber: order.orderNumber };
      el.confirmCancelText.innerHTML = `Are you sure you want to mark <strong>Order #${escapeHtml(
        order.orderNumber
      )}</strong> (${formatCurrency(order.total)}) as <strong>Canceled</strong>?`;
      el.confirmCancelModal.classList.remove("hidden");
      return;
    }

    applyOrderCancelOrRestore(order, true);
  }

  async function applyOrderCancelOrRestore(order, isRestore) {
    if (!order) return;

    if (isRestore) {
      order.paymentMode = "Pending";
    } else {
      order.paymentMode = "Canceled";
      order.takenByCustomer = false;
      order.takenAt = null;
    }

    order.editedAt = formatTimestamp(new Date());
    order.billText = formatBillText(order);
    syncOrderUpdateAcrossViews(order);
    if (!el.historyModal.classList.contains("hidden")) renderHistoryModalContent();
    if (!el.archiveModal.classList.contains("hidden")) renderArchiveList();

    sendOrQueueDbAction({ action: "updateOrder", order }).catch((err) =>
      showToast(`DB sync failed: ${err.message}`)
    );

    showToast(
      isRestore
        ? `↩ Order #${order.orderNumber} restored as Unpaid (Pending)`
        : `❌ Order #${order.orderNumber} marked Canceled`
    );
  }

  async function markOrderAsPaid(orderId, orderNumber, method, splitAmounts = null) {
    const order = findOrderEverywhere(orderId, orderNumber);
    if (!order) return;

    order.paymentMode = method;
    if (method === "Cash+UPI" && splitAmounts) {
      order.cashAmount = Math.max(0, Number(splitAmounts.cash) || 0);
      order.upiAmount = Math.max(0, Number(splitAmounts.upi) || 0);
    } else if (method === "Cash") {
      order.cashAmount = order.total || 0;
      order.upiAmount = 0;
    } else if (method === "UPI") {
      order.cashAmount = 0;
      order.upiAmount = order.total || 0;
    } else {
      order.cashAmount = 0;
      order.upiAmount = 0;
    }
    order.editedAt = formatTimestamp(new Date());
    order.billText = formatBillText(order);
    syncOrderUpdateAcrossViews(order);
    if (!el.historyModal.classList.contains("hidden")) renderHistoryModalContent();
    if (!el.archiveModal.classList.contains("hidden")) renderArchiveList();

    sendOrQueueDbAction({ action: "updateOrder", order }).catch((err) =>
      showToast(`DB sync failed: ${err.message}`)
    );

    showToast(`💰 #${order.orderNumber} marked Paid via ${formatPaymentDisplay(order)}!`);
  }

  function toggleOrderTaken(orderId, orderNumber) {
    const order = findOrderEverywhere(orderId, orderNumber);
    if (!order) return;

    order.takenByCustomer = !order.takenByCustomer;
    order.takenAt = order.takenByCustomer ? formatTimestamp(new Date()) : null;
    syncOrderUpdateAcrossViews(order);
    if (!el.historyModal.classList.contains("hidden")) renderHistoryModalContent();
    if (!el.archiveModal.classList.contains("hidden")) renderArchiveList();

    sendOrQueueDbAction({
      action: "toggleTaken",
      id: order.id,
      takenByCustomer: order.takenByCustomer,
      takenAt: order.takenAt
    }).catch((err) => showToast(`DB sync failed: ${err.message}`));

    showToast(
      order.takenByCustomer
        ? `✅ #${order.orderNumber} marked as Taken by Customer`
        : `⏳ #${order.orderNumber} marked as Waiting`
    );
  }

  function requestDeleteWithPassword(action) {
    state.pendingDeleteAction = action;
    el.deletePasswordInput.value = "";
    el.passwordErrorText.classList.add("hidden");
    const rangeLabel =
      action.type === "archiveFiltered"
        ? state.archive.fromDate || state.archive.toDate
          ? `${state.archive.fromDate || "Start"} to ${state.archive.toDate || "Now"}`
          : "All Matching Orders"
        : "";
    el.passwordModalSub.textContent =
      action.type === "all"
        ? "Enter password to delete ALL order history"
        : action.type === "archiveFiltered"
        ? `Enter Admin password to delete ${state.archive.totalCount} filtered order(s) (${rangeLabel})`
        : `Enter password to delete Order #${action.orderNumber}`;
    el.passwordModal.classList.remove("hidden");
    setTimeout(() => el.deletePasswordInput.focus(), 50);
  }

  async function executeConfirmedDelete() {
    const entered = el.deletePasswordInput.value;
    const expected = state.settings.deletePassword || DEFAULT_DELETE_PASSWORD;

    if (!state.dbConnected && entered !== expected) {
      el.passwordErrorText.classList.remove("hidden");
      el.deletePasswordInput.select();
      return;
    }

    const action = state.pendingDeleteAction;
    if (!action) return;

    if (state.dbConnected) {
      el.confirmDeleteBtn.disabled = true;
      try {
        if (action.type === "archiveFiltered") {
          const { startIso, endIso } = getDayRangeIso(state.archive.fromDate, state.archive.toDate);
          await postDbAction({
            action: "clearOrders",
            password: entered,
            startIso,
            endIso,
            payment: state.archive.payment,
            taken: state.archive.taken,
            search: state.archive.search
          });
        } else {
          const { startIso, endIso } = getTodayRangeIso();
          await postDbAction(
            action.type === "all"
              ? { action: "clearOrders", password: entered, startIso, endIso }
              : { action: "deleteOrder", id: action.id, password: entered }
          );
        }
      } catch (err) {
        el.confirmDeleteBtn.disabled = false;
        if (err.wrongPassword) {
          el.passwordErrorText.classList.remove("hidden");
          el.deletePasswordInput.select();
        } else {
          showToast(`DB delete failed: ${err.message}`);
        }
        return;
      }
      el.confirmDeleteBtn.disabled = false;
    }

    if (action.type === "all") {
      state.orders = state.orders.filter((o) => !isOrderToday(o));
      saveOrdersToStorage();
      showToast("Today's orders cleared");
    } else if (action.type === "archiveFiltered") {
      const idsToRemove = new Set(getLocalFilteredArchiveMatches().map((o) => o.id));
      state.orders = state.orders.filter((o) => !idsToRemove.has(o.id));
      saveOrdersToStorage();
      state.archive.orders = [];
      state.archive.totalCount = 0;
      showToast("Filtered orders deleted from database!");
      if (state.dbConnected) {
        syncFromDatabase(true);
      }
      loadArchivePage(1);
    } else if (action.type === "single") {
      const keep = (o) => (action.id ? o.id !== action.id : o.orderNumber !== action.orderNumber);
      state.orders = state.orders.filter(keep);
      state.archive.orders = state.archive.orders.filter(keep);
      if (state.archive.totalCount > 0) state.archive.totalCount -= 1;
      if (state.dbConnected && state.totalDbOrders > 0) state.totalDbOrders -= 1;
      saveOrdersToStorage();
      updateStorageMeterUI();
      showToast(`Order #${action.orderNumber} deleted`);
    }

    state.pendingDeleteAction = null;
    el.passwordModal.classList.add("hidden");
    if (!el.historyModal.classList.contains("hidden")) renderHistoryModalContent();
    if (!el.archiveModal.classList.contains("hidden") && action.type !== "archiveFiltered") {
      renderArchiveList();
    }
  }

  function openStatPasswordModal(statKey) {
    const statLabels = {
      sales: "Today's Sales",
      cash: "💵 Cash Today",
      upi: "📱 UPI Today"
    };
    state.pendingStatRevealKey = statKey;
    el.statPasswordInput.value = "";
    el.statPasswordErrorText.classList.add("hidden");
    el.statPasswordModalSub.textContent = `Password required to view ${statLabels[statKey] || "amount"}`;
    el.statPasswordModal.classList.remove("hidden");
    setTimeout(() => el.statPasswordInput.focus(), 50);
  }

  function submitStatPassword() {
    const key = state.pendingStatRevealKey;
    if (!key) return;
    if (el.statPasswordInput.value !== WORKER_SALES_REVEAL_PASSWORD) {
      el.statPasswordErrorText.classList.remove("hidden");
      el.statPasswordInput.select();
      return;
    }
    state.revealedStats[key] = true;
    state.pendingStatRevealKey = null;
    el.statPasswordModal.classList.add("hidden");
    if (!el.historyModal.classList.contains("hidden")) {
      renderHistoryModalContent();
    }
  }

  function openHistoryModal() {
    state.historyFilter = "waiting";
    state.revealedStats = { sales: false, cash: false, upi: false };
    state.pendingStatRevealKey = null;
    renderHistoryModalContent();
    el.historyModal.classList.remove("hidden");
    if (state.dbConnected) {
      syncFromDatabase(true);
    }
  }

  function openOrderDetailModal(ord) {
    state.activeDetailOrder = ord;
    const isCanceled = ord.paymentMode === "Canceled";
    const isUnpaid = ord.paymentMode === "Pending";

    el.orderDetailTitle.textContent = `Order #${ord.orderNumber}`;
    el.orderDetailSub.textContent = `${ord.orderType} • ${ord.timestampText}`;

    let statusBadge = "";
    if (isCanceled) {
      statusBadge = `<span class="status-badge canceled">❌ Canceled</span>`;
    } else if (ord.takenByCustomer) {
      statusBadge = `<span class="status-badge taken">✅ Taken by Customer${
        ord.takenAt ? ` • ${escapeHtml(ord.takenAt)}` : ""
      }</span>`;
    } else {
      const waitElapsed = formatWaitingElapsed(ord.timestampIso);
      statusBadge = `<span class="status-badge waiting">⏳ Waiting for Customer</span><span class="waiting-elapsed-badge" data-waiting-since="${escapeHtml(
        ord.timestampIso || ""
      )}">⏱ ${escapeHtml(waitElapsed)}</span>`;
    }

    const paymentBadge = isCanceled
      ? ""
      : isUnpaid
      ? `<span class="pay-badge-unpaid">💸 Unpaid (Pay Later)</span>`
      : `<span class="card-cat-tag" style="margin-bottom:0;font-size:0.78rem;padding:4px 10px;">💳 ${escapeHtml(
          formatPaymentDisplay(ord)
        )}</span>`;

    const rowsHtml = (ord.items || [])
      .map((item, idx) => {
        const variant = item.variantLabel
          ? `<div style="font-size:0.76rem;color:var(--text-muted);">${escapeHtml(
              item.variantLabel
            )}</div>`
          : "";
        return `
          <tr>
            <td>${idx + 1}</td>
            <td><strong>${escapeHtml(item.name)}</strong>${variant}</td>
            <td class="num">${item.qty}</td>
            <td class="num">${formatCurrency(item.unitPrice)}</td>
            <td class="num"><strong>${formatCurrency(item.unitPrice * item.qty)}</strong></td>
          </tr>
        `;
      })
      .join("");

    const noteHtml = ord.notes
      ? `<div class="history-note">📝 <strong>Order Note:</strong> ${escapeHtml(ord.notes)}</div>`
      : "";

    el.orderDetailBody.innerHTML = `
      <div class="detail-badges-row">
        ${statusBadge}
        ${paymentBadge}
      </div>

      <div class="detail-info-grid">
        <div>
          <div class="detail-info-label">Order Time</div>
          <div class="detail-info-val">${escapeHtml(ord.timestampText)}</div>
        </div>
        <div>
          <div class="detail-info-label">Order Type</div>
          <div class="detail-info-val">${escapeHtml(ord.orderType)}</div>
        </div>
        <div>
          <div class="detail-info-label">Table / Customer</div>
          <div class="detail-info-val">${escapeHtml(ord.customerName || "Walk-in")}</div>
        </div>
        <div>
          <div class="detail-info-label">Customer Mobile</div>
          <div class="detail-info-val">${escapeHtml(ord.customerPhone || "—")}</div>
        </div>
      </div>

      <table class="detail-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Item</th>
            <th class="num">Qty</th>
            <th class="num">Rate</th>
            <th class="num">Amount</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>

      ${noteHtml}

      <div class="detail-totals-box">
        <div class="total-line">
          <span>Subtotal (${ord.totalQty} items)</span>
          <span>${formatCurrency(ord.subtotal)}</span>
        </div>
        ${
          ord.discount > 0
            ? `<div class="total-line discount-line">
                <span>Discount</span>
                <span>-${formatCurrency(ord.discount)}</span>
              </div>`
            : ""
        }
        <div class="total-line grand-total">
          <span>Grand Total</span>
          <span>${formatCurrency(ord.total)}</span>
        </div>
      </div>
    `;

    el.orderDetailModal.classList.remove("hidden");
  }

  function createOrderCardElement(ord, options = {}) {
    const allowDelete = Boolean(options.allowDelete);
    const isCanceled = ord.paymentMode === "Canceled";
    const isUnpaid = ord.paymentMode === "Pending";
    const card = document.createElement("div");
    card.className = `history-card${ord.takenByCustomer && !isCanceled ? " is-taken" : ""}${
      isUnpaid ? " is-unpaid" : ""
    }${isCanceled ? " is-canceled" : ""}`;
    const summary = (ord.items || [])
      .map((i) => `${i.qty}x ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ""}`)
      .join(", ");

    let statusBadge = "";
    if (isCanceled) {
      statusBadge = `<span class="status-badge canceled">❌ Canceled</span>`;
    } else if (ord.takenByCustomer) {
      statusBadge = `<span class="status-badge taken">✅ Taken${
        ord.takenAt ? ` • ${escapeHtml(ord.takenAt.split(", ")[1] || ord.takenAt)}` : ""
      }</span>`;
    } else {
      const waitElapsed = formatWaitingElapsed(ord.timestampIso);
      statusBadge = `<span class="status-badge waiting">⏳ Waiting</span><span class="waiting-elapsed-badge" data-waiting-since="${escapeHtml(
        ord.timestampIso || ""
      )}">⏱ ${escapeHtml(waitElapsed)}</span>`;
    }

    let paymentBadge = "";
    if (isCanceled) {
      paymentBadge = "";
    } else if (isUnpaid) {
      paymentBadge = `<span class="pay-badge-unpaid">💸 Unpaid (Pay Later)</span>`;
    } else {
      paymentBadge = `<span class="card-cat-tag" style="margin-bottom:0;font-size:0.74rem;padding:3px 9px;">${escapeHtml(
        formatPaymentDisplay(ord)
      )}</span>`;
    }

    const collectPayHtml =
      isUnpaid && !isCanceled
        ? `<div class="collect-pay-bar">
            <span class="collect-pay-label">Payment received?</span>
            <button type="button" class="btn btn-collect-pay" data-pay="Cash">💵 Paid Cash</button>
            <button type="button" class="btn btn-collect-pay" data-pay="UPI">📱 Paid UPI</button>
            <button type="button" class="btn btn-collect-pay" data-pay-split-toggle>🔀 Cash+UPI</button>
            <div class="collect-split-inline hidden">
              <span style="font-size:0.74rem;font-weight:700;color:#9f1239;">Cash ₹</span>
              <input type="number" min="0" max="${ord.total}" step="1" data-split-cash-inline placeholder="0" />
              <span style="font-size:0.74rem;font-weight:700;color:#1e3a8a;" data-split-upi-inline>UPI: ${formatCurrency(ord.total)}</span>
              <button type="button" class="btn btn-collect-pay" data-split-confirm>✅ Confirm Split</button>
            </div>
          </div>`
        : "";

    const noteHtml = ord.notes
      ? `<div class="history-note">📝 <strong>Note:</strong> ${escapeHtml(ord.notes)}</div>`
      : "";

    const cancelOrRestoreBtn = isCanceled
      ? `<button type="button" class="btn btn-restore-order" data-cancel-toggle>↩ Restore</button>`
      : `<button type="button" class="btn btn-cancel-order" data-cancel-toggle>❌ Cancel Order</button>`;

    const deleteBtnHtml = allowDelete
      ? `<button type="button" class="btn btn-delete-order" data-delete>🗑️ Delete</button>`
      : "";

    card.innerHTML = `
      <div class="history-card-top">
        <div>
          <div class="history-bill-title">
            #${escapeHtml(ord.orderNumber)} • ${escapeHtml(ord.orderType)}${
      ord.customerName ? ` • ${escapeHtml(ord.customerName)}` : ""
    }
          </div>
          <div class="history-meta-sub">
            🕒 ${escapeHtml(ord.timestampText)}${ord.editedAt ? ` • Edited: ${escapeHtml(ord.editedAt)}` : ""}
          </div>
        </div>
        <div class="history-right-badges">
          ${isOrderPendingSync(ord.id) ? `<span class="sync-pending-badge">📶 Offline Pending</span>` : ""}
          ${statusBadge}
          ${paymentBadge}
          <span class="history-total-amount">${formatCurrency(ord.total)}</span>
        </div>
      </div>
      <div class="history-items-box">${escapeHtml(summary)}</div>
      ${noteHtml}
      ${collectPayHtml}
      <div class="history-actions">
        ${
          !isCanceled
            ? `<button type="button" class="btn btn-taken-toggle${
                ord.takenByCustomer ? " taken" : ""
              }" data-toggle-taken>
                ${ord.takenByCustomer ? "↩ Mark Waiting" : "✅ Mark Taken"}
              </button>`
            : ""
        }
        ${!isCanceled ? `<button type="button" class="btn btn-edit-order" data-edit>✏️ Edit</button>` : ""}
        <button type="button" class="btn btn-print-order" data-print>🖨️ Print</button>
        <button type="button" class="btn btn-print-order" data-copy>📋 Copy</button>
        ${allowDelete ? deleteBtnHtml : cancelOrRestoreBtn}
      </div>
    `;

    card.querySelectorAll("[data-pay]").forEach((btn) => {
      btn.addEventListener("click", () => {
        markOrderAsPaid(ord.id, ord.orderNumber, btn.dataset.pay);
      });
    });

    const splitToggleBtn = card.querySelector("[data-pay-split-toggle]");
    if (splitToggleBtn) {
      const splitBox = card.querySelector(".collect-split-inline");
      const cashInp = card.querySelector("[data-split-cash-inline]");
      const upiLabel = card.querySelector("[data-split-upi-inline]");
      const confirmSplitBtn = card.querySelector("[data-split-confirm]");
      splitToggleBtn.addEventListener("click", () => {
        splitBox.classList.toggle("hidden");
        if (!splitBox.classList.contains("hidden")) cashInp.focus();
      });
      cashInp.addEventListener("input", () => {
        const c = Math.max(0, Math.min(ord.total, Number(cashInp.value) || 0));
        const u = Math.max(0, ord.total - c);
        upiLabel.textContent = `UPI: ${formatCurrency(u)}`;
      });
      confirmSplitBtn.addEventListener("click", () => {
        const c = Math.max(0, Math.min(ord.total, Number(cashInp.value) || 0));
        const u = Math.max(0, ord.total - c);
        markOrderAsPaid(ord.id, ord.orderNumber, "Cash+UPI", { cash: c, upi: u });
      });
    }

    const toggleTakenBtn = card.querySelector("[data-toggle-taken]");
    if (toggleTakenBtn) {
      toggleTakenBtn.addEventListener("click", () => {
        toggleOrderTaken(ord.id, ord.orderNumber);
      });
    }
    const editBtn = card.querySelector("[data-edit]");
    if (editBtn) {
      editBtn.addEventListener("click", () => {
        startEditingOrder(ord.id, ord.orderNumber);
      });
    }
    card.querySelector("[data-print]").addEventListener("click", () => {
      openReceiptForPrint(formatBillText(ord), ord, false);
    });
    card.querySelector("[data-copy]").addEventListener("click", () => {
      copyToClipboard(formatBillText(ord));
    });

    const cancelToggleBtn = card.querySelector("[data-cancel-toggle]");
    if (cancelToggleBtn) {
      cancelToggleBtn.addEventListener("click", () => {
        cancelOrRestoreOrder(ord.id, ord.orderNumber);
      });
    }

    const delBtn = card.querySelector("[data-delete]");
    if (delBtn) {
      delBtn.addEventListener("click", () => {
        requestDeleteWithPassword({ type: "single", id: ord.id, orderNumber: ord.orderNumber });
      });
    }

    card.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      openOrderDetailModal(ord);
    });

    return card;
  }

  const EYE_OPEN_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
  const EYE_OFF_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

  /** Render a summary stat card whose currency amount stays hidden until its eye icon is clicked. */
  function renderRevealableStatCard({ label, amount, statKey, filterKey, isActive = false }) {
    const isRevealed = Boolean(state.revealedStats[statKey]);
    const displayValue = isRevealed ? formatCurrency(amount) : "₹••••";
    const actionLabel = isRevealed ? `Hide ${label}` : `Show ${label}`;
    return `
      <div role="button" tabindex="0" class="stat-card${isActive ? " active" : ""}" data-history-filter="${filterKey}">
        <div class="stat-label">${label}</div>
        <div class="stat-value-row">
          <div class="stat-value${isRevealed ? "" : " is-masked"}">${displayValue}</div>
          <button
            type="button"
            class="stat-eye-btn${isRevealed ? " is-revealed" : ""}"
            data-toggle-stat="${statKey}"
            aria-label="${actionLabel}"
            aria-pressed="${isRevealed}"
            title="${isRevealed ? "Hide amount" : "Show amount"}"
          >
            ${isRevealed ? EYE_OFF_SVG : EYE_OPEN_SVG}
          </button>
        </div>
      </div>
    `;
  }

  function renderHistoryModalContent() {
    if (el.historyModalTitle) {
      el.historyModalTitle.textContent = "Today's Orders & Sales";
    }

    const todayOrdersAll = state.orders.filter(isOrderToday);
    const activeTodayOrders = todayOrdersAll.filter((o) => o.paymentMode !== "Canceled");
    const canceledTodayCount = todayOrdersAll.length - activeTodayOrders.length;

    const waitingCount = activeTodayOrders.filter((o) => !o.takenByCustomer).length;
    const takenCount = activeTodayOrders.filter((o) => o.takenByCustomer).length;
    const unpaidOrders = activeTodayOrders.filter((o) => o.paymentMode === "Pending");
    const unpaidTotal = unpaidOrders.reduce((s, o) => s + (o.total || 0), 0);

    const todayTotal = activeTodayOrders.reduce((s, o) => s + (o.total || 0), 0);
    const cashTotal = activeTodayOrders.reduce((s, o) => s + getOrderCashUpiAmounts(o).cash, 0);
    const upiTotal = activeTodayOrders.reduce((s, o) => s + getOrderCashUpiAmounts(o).upi, 0);

    el.salesSummaryGrid.classList.remove("worker-view");
    el.salesSummaryGrid.innerHTML = `
      <button type="button" class="stat-card${state.historyFilter === "all" ? " active" : ""}" data-history-filter="all">
        <div class="stat-label">Today's Orders</div>
        <div class="stat-value">${activeTodayOrders.length}</div>
      </button>
      ${renderRevealableStatCard({
        label: "Today's Sales",
        amount: todayTotal,
        statKey: "sales",
        filterKey: "all"
      })}
      <button type="button" class="stat-card stat-waiting${state.historyFilter === "waiting" ? " active" : ""}" data-history-filter="waiting">
        <div class="stat-label">⏳ Waiting</div>
        <div class="stat-value">${waitingCount}</div>
      </button>
      <button type="button" class="stat-card stat-taken${state.historyFilter === "taken" ? " active" : ""}" data-history-filter="taken">
        <div class="stat-label">✅ Taken</div>
        <div class="stat-value">${takenCount}</div>
      </button>
      <button type="button" class="stat-card stat-unpaid${state.historyFilter === "unpaid" ? " active" : ""}" data-history-filter="unpaid">
        <div class="stat-label">💸 Unpaid (${unpaidOrders.length})</div>
        <div class="stat-value">${formatCurrency(unpaidTotal)}</div>
      </button>
      <button type="button" class="stat-card stat-canceled${state.historyFilter === "canceled" ? " active" : ""}" data-history-filter="canceled">
        <div class="stat-label">❌ Canceled</div>
        <div class="stat-value">${canceledTodayCount}</div>
      </button>
      ${renderRevealableStatCard({
        label: "💵 Cash Today",
        amount: cashTotal,
        statKey: "cash",
        filterKey: "cash",
        isActive: state.historyFilter === "cash"
      })}
      ${renderRevealableStatCard({
        label: "📱 UPI Today",
        amount: upiTotal,
        statKey: "upi",
        filterKey: "upi",
        isActive: state.historyFilter === "upi"
      })}
    `;

    const filterTitles = {
      all: "All Today's Orders",
      waiting: "⏳ Waiting Orders",
      taken: "✅ Taken Orders",
      unpaid: "💸 Unpaid Orders",
      canceled: "❌ Canceled Orders",
      cash: "💵 Cash Orders",
      upi: "📱 UPI Orders"
    };
    if (el.historyFilterLabel) {
      el.historyFilterLabel.textContent = `Showing: ${filterTitles[state.historyFilter] || "All Today's Orders"} • Tap a box above to filter`;
    }

    const filteredOrders = todayOrdersAll.filter((o) => {
      if (state.historyFilter === "canceled") return o.paymentMode === "Canceled";
      if (o.paymentMode === "Canceled") return state.historyFilter === "all";
      if (state.historyFilter === "waiting") return !o.takenByCustomer;
      if (state.historyFilter === "taken") return Boolean(o.takenByCustomer);
      if (state.historyFilter === "unpaid") return o.paymentMode === "Pending";
      if (state.historyFilter === "cash") return o.paymentMode === "Cash" || (o.paymentMode === "Cash+UPI" && getOrderCashUpiAmounts(o).cash > 0);
      if (state.historyFilter === "upi") return o.paymentMode === "UPI" || (o.paymentMode === "Cash+UPI" && getOrderCashUpiAmounts(o).upi > 0);
      return true;
    });

    if (filteredOrders.length === 0) {
      const emptyMsg =
        state.historyFilter === "waiting"
          ? "No waiting orders right now."
          : "No orders in today's view yet.";
      el.historyList.innerHTML = `<p style="color:var(--text-muted);text-align:center;padding:24px 0;">${emptyMsg}</p>`;
      return;
    }

    el.historyList.innerHTML = "";
    const frag = document.createDocumentFragment();
    filteredOrders.forEach((ord) =>
      frag.appendChild(createOrderCardElement(ord, { allowDelete: false }))
    );
    el.historyList.appendChild(frag);
  }

  // --- All Orders Archive (Date Filter + Paginated for Lakh Scale) ---
  function formatDateInputValue(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function applyArchivePreset(preset) {
    state.archive.preset = preset;
    const now = new Date();
    let from = "";
    let to = "";

    if (preset === "today") {
      from = formatDateInputValue(now);
      to = from;
    } else if (preset === "yesterday") {
      const yest = new Date(now);
      yest.setDate(now.getDate() - 1);
      from = formatDateInputValue(yest);
      to = from;
    } else if (preset === "7days") {
      const start = new Date(now);
      start.setDate(now.getDate() - 6);
      from = formatDateInputValue(start);
      to = formatDateInputValue(now);
    } else if (preset === "month") {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      from = formatDateInputValue(start);
      to = formatDateInputValue(now);
    } else {
      from = "";
      to = "";
    }

    state.archive.fromDate = from;
    state.archive.toDate = to;
    el.archiveFromDate.value = from;
    el.archiveToDate.value = to;

    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.preset === preset);
    });

    loadArchivePage(1);
  }

  function openArchiveModal() {
    if (state.loggedRole !== "admin") {
      showToast("Only Admin can access All Orders.");
      return;
    }
    el.archiveModal.classList.remove("hidden");
    if (!state.archive.fromDate && !state.archive.toDate && state.archive.preset === "7days") {
      applyArchivePreset("7days");
    } else {
      loadArchivePage(state.archive.page || 1);
    }
  }

  function getLocalFilteredArchiveMatches() {
    const { startIso, endIso } = getDayRangeIso(state.archive.fromDate, state.archive.toDate);
    const qLower = (state.archive.search || "").toLowerCase();
    const startMs = startIso ? new Date(startIso).getTime() : null;
    const endMs = endIso ? new Date(endIso).getTime() : null;

    return state.orders.filter((o) => {
      const t = o.timestampIso ? new Date(o.timestampIso).getTime() : 0;
      if (startMs && t < startMs) return false;
      if (endMs && t > endMs) return false;
      if (state.archive.payment !== "all" && o.paymentMode !== state.archive.payment) return false;
      if (state.archive.taken === "waiting" && o.takenByCustomer) return false;
      if (state.archive.taken === "taken" && !o.takenByCustomer) return false;
      if (qLower) {
        const hay = `${o.orderNumber} ${o.customerName || ""} ${o.customerPhone || ""} ${o.notes || ""}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }

  async function exportAllArchiveMatchesCsv() {
    if (state.archive.totalCount === 0) {
      showToast("No matching orders to export!");
      return;
    }

    if (state.dbConnected && state.archive.totalCount > state.archive.orders.length) {
      el.archiveCsvBtn.disabled = true;
      showToast(`Exporting ${state.archive.totalCount.toLocaleString("en-IN")} orders to CSV...`);
      try {
        const { startIso, endIso } = getDayRangeIso(state.archive.fromDate, state.archive.toDate);
        const chunkSize = 1000;
        const totalPages = Math.ceil(state.archive.totalCount / chunkSize);
        const allRows = [];

        for (let p = 1; p <= totalPages; p += 1) {
          const qs = new URLSearchParams({
            mode: "archive",
            export: "1",
            page: String(p),
            pageSize: String(chunkSize)
          });
          if (startIso) qs.set("startIso", startIso);
          if (endIso) qs.set("endIso", endIso);
          if (state.archive.search) qs.set("search", state.archive.search);
          if (state.archive.payment !== "all") qs.set("payment", state.archive.payment);
          if (state.archive.taken !== "all") qs.set("taken", state.archive.taken);

          const res = await fetch(`/api/db?${qs.toString()}`, { cache: "no-store" });
          const data = await res.json();
          if (!res.ok || !data.ok) throw new Error(data.error || "Export failed");
          const chunk = data.orders || [];
          allRows.push(...chunk);
          if (chunk.length < chunkSize) break;
        }

        downloadOrdersCsv(allRows, "cravory-filtered-orders");
        return;
      } catch (err) {
        showToast(`CSV export failed: ${err.message}`);
      } finally {
        el.archiveCsvBtn.disabled = false;
      }
      return;
    }

    const listToExport = state.dbConnected
      ? state.archive.orders
      : getLocalFilteredArchiveMatches();
    downloadOrdersCsv(listToExport, "cravory-filtered-orders");
  }

  async function loadArchivePage(page = 1) {
    state.archive.page = Math.max(1, page);
    state.archive.fromDate = el.archiveFromDate.value;
    state.archive.toDate = el.archiveToDate.value;
    state.archive.search = el.archiveSearchInput.value.trim();
    state.archive.payment = el.archivePaymentFilter.value;
    state.archive.taken = el.archiveTakenFilter.value;

    el.archiveSummaryText.textContent = "Loading orders...";
    el.archiveList.innerHTML = `<p style="color:var(--text-muted);text-align:center;padding:24px 0;">Loading...</p>`;

    const { startIso, endIso } = getDayRangeIso(state.archive.fromDate, state.archive.toDate);

    if (state.dbConnected) {
      try {
        const qs = new URLSearchParams({
          mode: "archive",
          page: String(state.archive.page),
          pageSize: String(state.archive.pageSize)
        });
        if (startIso) qs.set("startIso", startIso);
        if (endIso) qs.set("endIso", endIso);
        if (state.archive.search) qs.set("search", state.archive.search);
        if (state.archive.payment !== "all") qs.set("payment", state.archive.payment);
        if (state.archive.taken !== "all") qs.set("taken", state.archive.taken);

        const res = await fetch(`/api/db?${qs.toString()}`, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || "Failed to load archive");

        state.archive.orders = data.orders || [];
        state.archive.totalCount = Number(data.totalCount) || 0;
        renderArchiveList();
        return;
      } catch (err) {
        showToast(`Archive load error: ${err.message}`);
      }
    }

    // Local fallback filtering + pagination
    const matching = getLocalFilteredArchiveMatches();
    state.archive.totalCount = matching.length;
    const startIdx = (state.archive.page - 1) * state.archive.pageSize;
    state.archive.orders = matching.slice(startIdx, startIdx + state.archive.pageSize);
    renderArchiveList();
  }

  function renderArchiveList() {
    const { page, pageSize, totalCount, orders } = state.archive;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    const pageSum = orders.reduce((s, o) => s + (o.total || 0), 0);

    if (totalCount === 0) {
      el.archiveSummaryText.textContent = "0 matching orders found";
      el.archiveList.innerHTML = `<p style="color:var(--text-muted);text-align:center;padding:24px 0;">No orders match this date or filter.</p>`;
    } else {
      const fromIdx = (page - 1) * pageSize + 1;
      const toIdx = fromIdx + orders.length - 1;
      el.archiveSummaryText.textContent = `Showing ${fromIdx}–${toIdx} of ${totalCount.toLocaleString("en-IN")} orders • Page Total: ${formatCurrency(pageSum)}`;

      el.archiveList.innerHTML = "";
      const frag = document.createDocumentFragment();
      orders.forEach((ord) =>
        frag.appendChild(createOrderCardElement(ord, { allowDelete: true }))
      );
      el.archiveList.appendChild(frag);
    }

    el.archivePageIndicator.textContent = `Page ${page} of ${totalPages}`;
    el.archivePrevBtn.disabled = page <= 1;
    el.archiveNextBtn.disabled = page >= totalPages;
    el.archiveDeleteFilteredBtn.disabled = totalCount === 0;
    updateStorageMeterUI();
  }

  // --- Email & CSV Export Helpers ---
  function buildOrdersEmailReport(ordersList, titleLabel = "TODAY'S ORDERS REPORT") {
    const shop = state.settings.shopName || "CRAVORY CAFE";
    const activeOrders = ordersList.filter((o) => o.paymentMode !== "Canceled");
    const totalSales = activeOrders.reduce((s, o) => s + (o.total || 0), 0);
    const takenCount = activeOrders.filter((o) => o.takenByCustomer).length;
    const waitingCount = activeOrders.length - takenCount;
    const canceledCount = ordersList.length - activeOrders.length;

    const lines = [];
    lines.push(`${shop} - ${titleLabel}`);
    lines.push(`Generated At: ${formatTimestamp(new Date())}`);
    lines.push(`Active Orders: ${activeOrders.length} (Taken: ${takenCount}, Waiting: ${waitingCount}, Canceled: ${canceledCount})`);
    if (state.loggedRole === "admin") {
      lines.push(`Total Revenue: Rs.${totalSales}`);
    }
    lines.push(`========================================`);
    lines.push("");

    ordersList.forEach((ord, idx) => {
      const itemsText = (ord.items || [])
        .map((i) => `${i.qty}x ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ""} [Rs.${i.unitPrice * i.qty}]`)
        .join(", ");
      const pickupText = ord.takenByCustomer
        ? `Taken${ord.takenAt ? ` at ${ord.takenAt}` : ""}`
        : "Waiting for Customer";

      lines.push(`${idx + 1}. Bill #${ord.orderNumber} | ${ord.timestampText}`);
      lines.push(`   Type: ${ord.orderType}${ord.customerName ? ` | Customer: ${ord.customerName}` : ""}`);
      lines.push(`   Status: ${pickupText} | Payment: ${formatPaymentDisplay(ord)} | Total: Rs.${ord.total}`);
      lines.push(`   Items: ${itemsText}`);
      if (ord.notes) lines.push(`   Note: ${ord.notes}`);
      lines.push("");
    });

    return lines.join("\n");
  }

  function requestEmailConfirmation(ordersList, titleLabel = "TODAY'S ORDERS REPORT") {
    if (state.loggedRole !== "admin") {
      showToast("Only Admin can email orders.");
      return;
    }
    if (!ordersList || ordersList.length === 0) {
      showToast("No saved orders to email yet!");
      return;
    }

    const ownerEmail = (state.settings.ownerEmail || "").trim();
    const web3Key = (state.settings.web3formsKey || "").trim();
    if (!web3Key && !ownerEmail) {
      showToast("Add your Email (and optional Web3Forms Key) in Menu / Setup!");
      openSettingsModal();
      return;
    }

    state.pendingEmailPayload = { ordersList, titleLabel };
    const targetText = ownerEmail ? ` to <strong>${escapeHtml(ownerEmail)}</strong>` : "";
    el.confirmEmailText.innerHTML = `Are you sure you want to send <strong>${escapeHtml(
      titleLabel
    )}</strong> (${ordersList.length} order${ordersList.length === 1 ? "" : "s"})${targetText}?`;
    el.confirmEmailModal.classList.remove("hidden");
  }

  async function triggerEmailOrders(ordersList, titleLabel = "TODAY'S ORDERS REPORT") {
    if (state.loggedRole !== "admin") {
      showToast("Only Admin can email orders.");
      return;
    }
    if (!ordersList || ordersList.length === 0) {
      showToast("No saved orders to email yet!");
      return;
    }

    const reportText = buildOrdersEmailReport(ordersList, titleLabel);
    const subject = `${state.settings.shopName || "Cravory Cafe"} - ${titleLabel} (${ordersList.length} Orders)`;
    const web3Key = (state.settings.web3formsKey || "").trim();
    const ownerEmail = (state.settings.ownerEmail || "").trim();

    if (web3Key) {
      const btns = [el.emailOrdersTopBtn, el.emailAllOrdersBtn, el.archiveEmailBtn].filter(Boolean);
      btns.forEach((b) => (b.disabled = true));
      showToast("Sending email report...");

      try {
        const payload = {
          access_key: web3Key,
          subject,
          from_name: state.settings.shopName || "Cravory Cafe POS",
          message: reportText
        };
        if (ownerEmail) payload.email = ownerEmail;

        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok && data.success) {
          showToast(`📧 Email sent with ${ordersList.length} orders!`);
          return;
        }
        throw new Error(data.message || "Email failed");
      } catch (err) {
        showToast(`Email failed: ${err.message}`);
      } finally {
        btns.forEach((b) => (b.disabled = false));
      }
      return;
    }

    if (!ownerEmail) {
      showToast("Add your Email (and optional Web3Forms Key) in Menu / Setup!");
      openSettingsModal();
      return;
    }

    copyToClipboard(reportText, true);
    const maxMailtoBody = 1750;
    const mailBody =
      reportText.length > maxMailtoBody
        ? `${reportText.slice(0, maxMailtoBody)}\n\n... (Full report copied to clipboard — paste if needed, or add a free Web3Forms key in Menu / Setup for full background emails.)`
        : reportText;

    const mailtoUrl = `mailto:${encodeURIComponent(ownerEmail)}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(mailBody)}`;
    window.location.href = mailtoUrl;
    showToast("📧 Email app opened! Full report also copied to clipboard.");
  }

  function downloadOrdersCsv(ordersList, filePrefix = "cravory-orders") {
    if (!ordersList || ordersList.length === 0) {
      showToast("No orders to export yet!");
      return;
    }

    const headers = [
      "Bill No",
      "Order Time",
      "Order Type",
      "Customer",
      "Phone",
      "Status",
      "Taken At",
      "Payment Mode",
      "Cash ₹",
      "UPI ₹",
      "Items",
      "Note",
      "Subtotal",
      "Discount ₹",
      "Total ₹"
    ];

    const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;

    const rows = ordersList.map((o) => {
      const itemsSummary = (o.items || [])
        .map((i) => `${i.qty}x ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ""}`)
        .join("; ");
      const split = getOrderCashUpiAmounts(o);
      return [
        o.orderNumber,
        o.timestampText,
        o.orderType,
        o.customerName || "",
        o.customerPhone || "",
        o.paymentMode === "Canceled" ? "Canceled" : o.takenByCustomer ? "Taken by Customer" : "Waiting",
        o.takenAt || "",
        formatPaymentDisplay(o),
        split.cash,
        split.upi,
        itemsSummary,
        o.notes || "",
        o.subtotal,
        o.discount || 0,
        o.total
      ]
        .map(escapeCsv)
        .join(",");
    });

    const csvContent = "\uFEFF" + [headers.map(escapeCsv).join(","), ...rows].join("\n");
    triggerCsvFileDownload(csvContent, `${filePrefix}-${getTodayDateKey()}.csv`, "Downloaded Excel/CSV report!");
  }

  function triggerCsvFileDownload(csvWithBom, filename, toastMsg = "Excel file downloaded!") {
    const blob = new Blob([csvWithBom], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(toastMsg);
  }

  // --- Admin Business & Sales Dashboard ---
  function openDashboardModal(initialTab = null) {
    if (state.loggedRole !== "admin") {
      showToast("Only Admin can access Business Dashboard.");
      return;
    }
    el.dashboardModal.classList.remove("hidden");
    const targetTab = initialTab || state.dashboard.activeTab || "analytics";
    switchDashboardTab(targetTab);
    if (targetTab === "analytics") {
      if (!state.dashboard.fromDate && !state.dashboard.toDate) {
        applyDashboardPreset("7days");
      } else {
        loadDashboardData();
      }
    }
  }

  function switchDashboardTab(tab) {
    const nextTab = tab === "stock" ? "stock" : "analytics";
    state.dashboard.activeTab = nextTab;
    const isStock = nextTab === "stock";

    if (el.dashTabAnalyticsBtn) {
      el.dashTabAnalyticsBtn.classList.toggle("active", !isStock);
      el.dashTabAnalyticsBtn.setAttribute("aria-selected", String(!isStock));
    }
    if (el.dashTabStockBtn) {
      el.dashTabStockBtn.classList.toggle("active", isStock);
      el.dashTabStockBtn.setAttribute("aria-selected", String(isStock));
    }
    if (el.dashAnalyticsView) el.dashAnalyticsView.classList.toggle("hidden", isStock);
    if (el.dashStockView) el.dashStockView.classList.toggle("hidden", !isStock);
    if (el.dashAnalyticsFooterBtns) el.dashAnalyticsFooterBtns.classList.toggle("hidden", isStock);
    if (el.dashStockFooterBtns) el.dashStockFooterBtns.classList.toggle("hidden", !isStock);

    if (isStock) {
      renderStockView();
    } else if (!state.dashboard.metrics) {
      if (!state.dashboard.fromDate && !state.dashboard.toDate) {
        applyDashboardPreset("7days");
      } else {
        loadDashboardData();
      }
    }
  }

  function getLowStockItems() {
    const list = Array.isArray(state.settings.inventory) ? state.settings.inventory : [];
    return list.filter((it) => Number(it.qty) <= Number(it.minAlert));
  }

  function updateLowStockBadges() {
    const isAdmin = state.loggedRole === "admin";
    const lowList = isAdmin ? getLowStockItems() : [];
    const lowCount = lowList.length;

    if (el.lowStockNavBadge) {
      el.lowStockNavBadge.textContent = String(lowCount);
      el.lowStockNavBadge.classList.toggle("hidden", !isAdmin || lowCount === 0);
      if (lowCount > 0) {
        el.lowStockNavBadge.title = `Low stock: ${lowList.map((i) => i.name).join(", ")}`;
      }
    }
    if (el.dashLowStockTabBadge) {
      el.dashLowStockTabBadge.textContent = `${lowCount} Low`;
      el.dashLowStockTabBadge.classList.toggle("hidden", lowCount === 0);
    }
  }

  function persistInventoryChange() {
    state.settings.stockVersion = MENU_STOCK_SEED_VERSION;
    state.settings.inventory = normalizeInventoryList(state.settings.inventory);
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
    updateLowStockBadges();
    sendOrQueueDbAction({
      action: "saveConfig",
      settings: state.settings
    }).catch(() => {});
  }

  function deductInventoryForOrder(bill) {
    const inv = state.settings.inventory;
    if (!Array.isArray(inv) || inv.length === 0 || !bill || !Array.isArray(bill.items)) {
      return [];
    }

    const menuCatMap = new Map(state.menu.map((m) => [m.id, m.category]));
    const coldDrinkCats = new Set(["cold-coffee", "mojitos", "coolers", "exotic-shake", "classic-shake"]);
    const hotDrinkCats = new Set(["hot-coffee", "hot-chocolate"]);
    const foodCats = new Set(["sandwich", "wraps", "pizza", "burger", "fries", "breads", "pasta", "maggie", "desserts"]);
    const isTakeawayOrDelivery = bill.orderType === "Takeaway" || bill.orderType === "Delivery";

    const counts = {
      boba_reg: 0,
      boba_lrg: 0,
      boba_any: 0,
      cold_drinks: 0,
      cold_drinks_reg: 0,
      cold_drinks_lrg: 0,
      cold_drinks_any: 0,
      hot_drinks: 0,
      wraps_main: 0,
      wraps_special: 0,
      pizza_items: 0,
      pizza_takeaway: 0,
      burger_buns: 0,
      burger_veg: 0,
      cheese_slices: 0,
      fries_items: 0,
      maggie_packs: 0,
      brownie_pieces: 0,
      food_takeaway: 0
    };

    bill.items.forEach((it) => {
      const qty = Math.max(0, Number(it.qty) || 0);
      if (!qty) return;
      const itemId = String(it.itemId || "");
      const cat = menuCatMap.get(itemId) || "";
      const vLabel = String(it.variantLabel || "").toLowerCase();
      const nameLower = String(it.name || "").toLowerCase();

      if (cat === "boba") {
        counts.boba_any += qty;
        if (vLabel.includes("large")) counts.boba_lrg += qty;
        else counts.boba_reg += qty;
        return;
      }

      if (coldDrinkCats.has(cat)) {
        counts.cold_drinks += qty;
        counts.cold_drinks_any += qty;
        if (vLabel.includes("large")) counts.cold_drinks_lrg += qty;
        else counts.cold_drinks_reg += qty;
        return;
      }

      if (hotDrinkCats.has(cat)) {
        counts.hot_drinks += qty;
        return;
      }

      if (cat === "wraps") {
        if (itemId === "wr-4" || itemId === "wr-5" || itemId === "wr-6" || /spinach|multigrain|beetroot/.test(nameLower)) {
          counts.wraps_special += qty;
        } else {
          counts.wraps_main += qty;
          if (isTakeawayOrDelivery) counts.food_takeaway += qty;
        }
        return;
      }

      if (cat === "pizza") {
        counts.pizza_items += qty;
        if (isTakeawayOrDelivery) counts.pizza_takeaway += qty;
        return;
      }

      if (cat === "burger") {
        if (itemId === "bg-3" || nameLower.includes("extra cheese slice")) {
          counts.cheese_slices += qty;
        } else {
          counts.burger_buns += qty;
          if (itemId !== "bg-2" && !nameLower.includes("paneer")) {
            counts.burger_veg += qty;
          }
          if (vLabel.includes("cheese slice")) {
            counts.cheese_slices += qty;
          }
          if (isTakeawayOrDelivery) counts.food_takeaway += qty;
        }
        return;
      }

      if (cat === "fries") {
        if (itemId !== "fr-5" && !nameLower.includes("extra dip")) {
          counts.fries_items += qty;
          if (isTakeawayOrDelivery) counts.food_takeaway += qty;
        }
        return;
      }

      if (cat === "maggie") {
        counts.maggie_packs += qty;
        if (isTakeawayOrDelivery) counts.food_takeaway += qty;
        return;
      }

      if (cat === "desserts") {
        if (itemId === "ds-1" || itemId === "ds-2" || itemId === "ds-4" || nameLower.includes("brownie")) {
          counts.brownie_pieces += qty;
        }
        if (isTakeawayOrDelivery) counts.food_takeaway += qty;
        return;
      }

      if (isTakeawayOrDelivery && foodCats.has(cat)) {
        counts.food_takeaway += qty;
      }
    });

    let changed = false;
    const newlyLow = [];

    inv.forEach((item) => {
      const deduct = counts[item.rule] || 0;
      if (deduct > 0 && item.qty > 0) {
        const wasAboveMin = item.qty > item.minAlert;
        item.qty = Math.max(0, item.qty - deduct);
        changed = true;
        if (wasAboveMin && item.qty <= item.minAlert) {
          newlyLow.push(item);
        } else if (item.qty === 0) {
          newlyLow.push(item);
        }
      }
    });

    if (changed) {
      persistInventoryChange();
      if (el.dashboardModal && !el.dashboardModal.classList.contains("hidden") && state.dashboard.activeTab === "stock") {
        renderStockView();
      }
    }
    return newlyLow;
  }

  function renderStockView() {
    if (!el.dashStockList) return;
    const list = normalizeInventoryList(state.settings.inventory);
    state.settings.inventory = list;
    const lowItems = list.filter((it) => it.qty <= it.minAlert);

    if (el.dashSubtitle) {
      el.dashSubtitle.textContent = `${list.length} consumable(s) tracked • ${lowItems.length} low-stock alert(s)`;
    }

    if (el.dashLowStockBanner) {
      if (lowItems.length > 0) {
        el.dashLowStockBanner.classList.remove("hidden");
        el.dashLowStockBanner.innerHTML = `
          <span>⚠️ <strong>${lowItems.length} item(s) running low:</strong> ${lowItems
            .map((i) => `${escapeHtml(i.name)} (${i.qty} ${escapeHtml(i.unit)})`)
            .join(", ")}</span>
        `;
      } else {
        el.dashLowStockBanner.classList.add("hidden");
        el.dashLowStockBanner.innerHTML = "";
      }
    }

    if (list.length === 0) {
      el.dashStockList.innerHTML = `<div class="dash-empty" style="grid-column:1/-1;">No stock items yet. Add one above or click "Add Missing Starter Items".</div>`;
      return;
    }

    // Show low stock cards first so urgent items stay on top
    const sorted = [...list].sort((a, b) => {
      const aLow = a.qty <= a.minAlert ? 0 : 1;
      const bLow = b.qty <= b.minAlert ? 0 : 1;
      return aLow - bLow;
    });

    el.dashStockList.innerHTML = sorted
      .map((item) => {
        const isLow = item.qty <= item.minAlert;
        const barMax = Math.max(item.minAlert * 3, item.qty, 10);
        const pct = Math.min(100, Math.round((item.qty / barMax) * 100));
        const ruleText = INVENTORY_RULE_LABELS[item.rule] || INVENTORY_RULE_LABELS.manual;
        return `
          <div class="stock-card ${isLow ? "is-low" : ""}" data-stock-id="${escapeHtml(item.id)}">
            <div class="stock-card-top">
              <div>
                <div class="stock-item-title">${escapeHtml(item.name)}</div>
                <div class="stock-item-rule">${escapeHtml(ruleText)}</div>
              </div>
              <span class="stock-status-pill ${isLow ? "low" : ""}">${isLow ? "LOW STOCK" : "IN STOCK"}</span>
            </div>
            <div class="stock-meter-row">
              <span><strong>${item.qty}</strong> ${escapeHtml(item.unit)} left</span>
              <span>Alert ≤ ${item.minAlert} ${escapeHtml(item.unit)}</span>
            </div>
            <div class="stock-bar-track">
              <div class="stock-bar-fill" style="width:${pct}%"></div>
            </div>
            <div class="stock-qty-controls">
              <button type="button" class="stock-step-btn" data-stock-delta="-10">−10</button>
              <button type="button" class="stock-step-btn" data-stock-delta="-1">−1</button>
              <input type="number" min="0" step="1" class="stock-direct-input" data-stock-qty value="${item.qty}" aria-label="Current stock for ${escapeHtml(item.name)}" />
              <button type="button" class="stock-step-btn restock" data-stock-delta="1">+1</button>
              <button type="button" class="stock-step-btn restock" data-stock-delta="10">+10</button>
              <label class="stock-min-label" title="Low stock alert threshold">
                Min
                <input type="number" min="0" step="1" class="stock-min-input" data-stock-min value="${item.minAlert}" />
              </label>
              <button type="button" class="stock-del-btn" data-stock-delete title="Remove stock item">🗑️</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function exportInventoryCsv() {
    const list = normalizeInventoryList(state.settings.inventory);
    if (list.length === 0) {
      showToast("No stock items to export!");
      return;
    }
    const headers = ["Item Name", "Current Stock", "Unit", "Low Alert At", "Status", "Auto-Deduct Rule"];
    const rows = list.map((it) => [
      it.name,
      it.qty,
      it.unit,
      it.minAlert,
      it.qty <= it.minAlert ? "LOW STOCK" : "OK",
      INVENTORY_RULE_LABELS[it.rule] || "Manual"
    ]);
    const csvLines = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    triggerCsvFileDownload("\uFEFF" + csvLines, `cravory-stock-${getTodayDateKey()}.csv`, "Stock sheet downloaded!");
  }

  function applyDashboardPreset(preset) {
    state.dashboard.preset = preset;
    const now = new Date();
    let from = "";
    let to = formatDateInputValue(now);

    if (preset === "today") {
      from = to;
    } else if (preset === "yesterday") {
      const yest = new Date(now);
      yest.setDate(now.getDate() - 1);
      from = formatDateInputValue(yest);
      to = from;
    } else if (preset === "7days") {
      const start = new Date(now);
      start.setDate(now.getDate() - 6);
      from = formatDateInputValue(start);
    } else if (preset === "month") {
      from = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
    } else if (preset === "30days") {
      const start = new Date(now);
      start.setDate(now.getDate() - 29);
      from = formatDateInputValue(start);
    }

    state.dashboard.fromDate = from;
    state.dashboard.toDate = to;
    el.dashFromDate.value = from;
    el.dashToDate.value = to;

    document.querySelectorAll("[data-dash-preset]").forEach((b) =>
      b.classList.toggle("active", b.dataset.dashPreset === preset)
    );
    loadDashboardData();
  }

  async function loadDashboardData() {
    if (state.loggedRole !== "admin") return;
    state.dashboard.fromDate = el.dashFromDate.value;
    state.dashboard.toDate = el.dashToDate.value;
    state.dashboard.loading = true;
    el.dashSubtitle.textContent = "Loading sales & analytics...";

    const from = state.dashboard.fromDate;
    const to = state.dashboard.toDate;
    let fetchedOrders = [];
    let isRemote = false;

    if (state.dbConnected && navigator.onLine) {
      try {
        const { startIso, endIso } = getDayRangeIso(from, to);
        const qs = new URLSearchParams({ mode: "analytics" });
        if (startIso) qs.set("startIso", startIso);
        if (endIso) qs.set("endIso", endIso);

        const res = await fetch(`/api/db?${qs.toString()}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.ok && Array.isArray(data.orders)) {
            fetchedOrders = data.orders;
            isRemote = true;
          }
        }
      } catch (_) {}
    }

    if (!isRemote) {
      const { startIso, endIso } = getDayRangeIso(from, to);
      const startMs = startIso ? new Date(startIso).getTime() : 0;
      const endMs = endIso ? new Date(endIso).getTime() : Infinity;
      fetchedOrders = state.orders.filter((o) => {
        const t = o.timestampIso ? new Date(o.timestampIso).getTime() : Date.now();
        return t >= startMs && t <= endMs;
      });
    } else if (state.offlineQueue.length > 0) {
      const { startIso, endIso } = getDayRangeIso(from, to);
      const startMs = startIso ? new Date(startIso).getTime() : 0;
      const endMs = endIso ? new Date(endIso).getTime() : Infinity;
      const existingIds = new Set(fetchedOrders.map((o) => o.id));
      state.orders.forEach((o) => {
        if (existingIds.has(o.id)) return;
        const t = o.timestampIso ? new Date(o.timestampIso).getTime() : Date.now();
        if (t >= startMs && t <= endMs) fetchedOrders.push(o);
      });
    }

    state.dashboard.orders = fetchedOrders;
    state.dashboard.loading = false;
    state.dashboard.metrics = computeDashboardMetrics(fetchedOrders, from && to && from === to);
    const [weeklyComp, monthlyComp] = await Promise.all([
      computeTodayVsLastWeekComparison(fetchedOrders, from, to, isRemote),
      computeMonthlyPaceComparison(fetchedOrders, from, to, isRemote)
    ]);
    state.dashboard.weeklyComparison = weeklyComp;
    state.dashboard.monthlyComparison = monthlyComp;
    renderDashboardUI(isRemote);
  }

  function summarizeDayOrders(list) {
    const active = (list || []).filter((o) => o && o.paymentMode !== "Canceled");
    const revenue = active.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const count = active.length;
    return {
      revenue,
      count,
      aov: count > 0 ? Math.round(revenue / count) : 0
    };
  }

  function filterOrdersByLocalDateKey(orders, dateKey) {
    return (orders || []).filter((o) => {
      const d = o.timestampIso ? new Date(o.timestampIso) : new Date();
      return !Number.isNaN(d.getTime()) && formatDateInputValue(d) === dateKey;
    });
  }

  function filterOrdersByDateRange(orders, startKey, endKey) {
    return (orders || []).filter((o) => {
      const d = o.timestampIso ? new Date(o.timestampIso) : new Date();
      if (Number.isNaN(d.getTime())) return false;
      const k = formatDateInputValue(d);
      return k >= startKey && k <= endKey;
    });
  }

  async function fetchRemoteDayOrders(startKey, endKey = startKey) {
    const { startIso, endIso } = getDayRangeIso(startKey, endKey);
    const qs = new URLSearchParams({ mode: "analytics", startIso, endIso });
    const res = await fetch(`/api/db?${qs.toString()}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.ok && Array.isArray(data.orders) ? data.orders : null;
  }

  async function resolveOrdersForDateRange(startKey, endKey, fetchedOrders, fromDate, toDate, isRemote) {
    if (isRemote && fromDate && toDate && fromDate <= startKey && toDate >= endKey) {
      return filterOrdersByDateRange(fetchedOrders, startKey, endKey);
    }
    let list = filterOrdersByDateRange(state.orders, startKey, endKey);
    if (state.dbConnected && navigator.onLine) {
      try {
        const remote = await fetchRemoteDayOrders(startKey, endKey);
        if (Array.isArray(remote)) {
          list = remote;
          if (state.offlineQueue.length > 0) {
            const seen = new Set(list.map((o) => o.id));
            filterOrdersByDateRange(state.orders, startKey, endKey).forEach((o) => {
              if (!seen.has(o.id)) list.push(o);
            });
          }
        }
      } catch (_) {}
    }
    return list;
  }

  function formatPaceDelta(currVal, prevVal) {
    if (prevVal <= 0) {
      return currVal > 0 ? { cls: "up", text: "New ↑" } : { cls: "flat", text: "0%" };
    }
    const pct = Math.round(((currVal - prevVal) / prevVal) * 100);
    if (pct > 0) return { cls: "up", text: `+${pct}% ↑` };
    if (pct < 0) return { cls: "down", text: `${pct}% ↓` };
    return { cls: "flat", text: "0%" };
  }

  async function computeMonthlyPaceComparison(fetchedOrders, fromDate, toDate, isRemote) {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const dayOfMonth = now.getDate();

    const currStartKey = `${y}-${String(m + 1).padStart(2, "0")}-01`;
    const currEndKey = formatDateInputValue(now);

    const prevMonthEndObj = new Date(y, m, 0);
    const py = prevMonthEndObj.getFullYear();
    const pm = prevMonthEndObj.getMonth();
    const prevEndDay = Math.min(dayOfMonth, prevMonthEndObj.getDate());

    const prevStartKey = `${py}-${String(pm + 1).padStart(2, "0")}-01`;
    const prevEndKey = `${py}-${String(pm + 1).padStart(2, "0")}-${String(prevEndDay).padStart(2, "0")}`;

    const currMonthName = now.toLocaleDateString("en-IN", { month: "short" });
    const prevMonthName = prevMonthEndObj.toLocaleDateString("en-IN", { month: "short" });

    const [currList, prevList] = await Promise.all([
      resolveOrdersForDateRange(currStartKey, currEndKey, fetchedOrders, fromDate, toDate, isRemote),
      resolveOrdersForDateRange(prevStartKey, prevEndKey, fetchedOrders, fromDate, toDate, isRemote)
    ]);

    return {
      currLabel: `1–${dayOfMonth} ${currMonthName}`,
      prevLabel: `1–${prevEndDay} ${prevMonthName}`,
      curr: summarizeDayOrders(currList),
      prev: summarizeDayOrders(prevList)
    };
  }

  function renderMonthlyPaceBanner() {
    if (!el.dashMonthlyCompareBanner) return;
    const mc = state.dashboard.monthlyComparison;
    if (!mc) {
      el.dashMonthlyCompareBanner.classList.add("hidden");
      return;
    }

    const revDelta = formatPaceDelta(mc.curr.revenue, mc.prev.revenue);
    const ordDelta = formatPaceDelta(mc.curr.count, mc.prev.count);
    const aovDelta = formatPaceDelta(mc.curr.aov, mc.prev.aov);

    el.dashMonthlyCompareBanner.classList.remove("hidden");
    el.dashMonthlyCompareBanner.innerHTML = `
      <div class="monthly-pace-title">
        <strong>📅 Fair Monthly Pace (${escapeHtml(mc.currLabel)} vs ${escapeHtml(mc.prevLabel)})</strong>
        <span>Same-day prorated comparison against last month</span>
      </div>
      <div class="monthly-pace-metrics">
        <div class="pace-stat-chip">
          <span class="pace-stat-label">Revenue</span>
          <div class="pace-stat-vals">
            <span>${formatCurrency(mc.curr.revenue)}</span>
            <span class="pace-delta-tag ${revDelta.cls}">${revDelta.text}</span>
          </div>
          <span class="pace-stat-prev">vs ${formatCurrency(mc.prev.revenue)}</span>
        </div>
        <div class="pace-stat-chip">
          <span class="pace-stat-label">Orders</span>
          <div class="pace-stat-vals">
            <span>${mc.curr.count}</span>
            <span class="pace-delta-tag ${ordDelta.cls}">${ordDelta.text}</span>
          </div>
          <span class="pace-stat-prev">vs ${mc.prev.count} orders</span>
        </div>
        <div class="pace-stat-chip">
          <span class="pace-stat-label">Avg Bill Value</span>
          <div class="pace-stat-vals">
            <span>${formatCurrency(mc.curr.aov)}</span>
            <span class="pace-delta-tag ${aovDelta.cls}">${aovDelta.text}</span>
          </div>
          <span class="pace-stat-prev">vs ${formatCurrency(mc.prev.aov)}</span>
        </div>
      </div>
    `;
  }

  async function computeTodayVsLastWeekComparison(fetchedOrders, fromDate, toDate, isRemote) {
    const now = new Date();
    const lastWeekDate = new Date(now);
    lastWeekDate.setDate(now.getDate() - 7);

    const todayKey = formatDateInputValue(now);
    const lastWeekKey = formatDateInputValue(lastWeekDate);
    const dayName = now.toLocaleDateString("en-IN", { weekday: "short" });
    const lastWeekShortDate = lastWeekDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short"
    });

    let todayList = state.orders.filter(isOrderToday);
    if (isRemote && fromDate && toDate && fromDate <= todayKey && toDate >= todayKey) {
      todayList = filterOrdersByLocalDateKey(fetchedOrders, todayKey);
    }

    let lastWeekList = filterOrdersByLocalDateKey(state.orders, lastWeekKey);
    if (fromDate && toDate && fromDate <= lastWeekKey && toDate >= lastWeekKey) {
      lastWeekList = filterOrdersByLocalDateKey(fetchedOrders, lastWeekKey);
    } else if (state.dbConnected && navigator.onLine) {
      try {
        const remotePrev = await fetchRemoteDayOrders(lastWeekKey);
        if (Array.isArray(remotePrev)) lastWeekList = remotePrev;
      } catch (_) {}
    }

    const todayStats = summarizeDayOrders(todayList);
    const lastWeekStats = summarizeDayOrders(lastWeekList);

    return {
      dayName,
      lastWeekShortDate,
      todayRev: todayStats.revenue,
      todayCount: todayStats.count,
      lastWeekRev: lastWeekStats.revenue,
      lastWeekCount: lastWeekStats.count
    };
  }

  function renderWeeklyComparisonBanner() {
    if (!el.dashWeeklyCompareBanner) return;
    const w = state.dashboard.weeklyComparison;
    if (!w) {
      el.dashWeeklyCompareBanner.classList.add("hidden");
      return;
    }

    const diff = w.todayRev - w.lastWeekRev;
    let badgeClass = "flat";
    let badgeText = "Same as last week";
    if (w.lastWeekRev === 0 && w.todayRev > 0) {
      badgeClass = "up";
      badgeText = `↑ +${formatCurrency(w.todayRev)} vs ₹0 last ${w.dayName}`;
    } else if (w.lastWeekRev > 0) {
      const pct = Math.round((diff / w.lastWeekRev) * 100);
      if (diff > 0) {
        badgeClass = "up";
        badgeText = `+${pct}% (+${formatCurrency(diff)}) ↑ Ahead of last ${w.dayName}`;
      } else if (diff < 0) {
        badgeClass = "down";
        badgeText = `${pct}% (-${formatCurrency(Math.abs(diff))}) ↓ Behind last ${w.dayName}`;
      }
    }

    el.dashWeeklyCompareBanner.classList.remove("hidden");
    el.dashWeeklyCompareBanner.innerHTML = `
      <div class="weekly-comp-left">
        <span class="weekly-comp-metric">📅 Today (${escapeHtml(w.dayName)}): <strong>${formatCurrency(
      w.todayRev
    )}</strong> (${w.todayCount} bills)</span>
        <span class="weekly-comp-vs">vs</span>
        <span class="weekly-comp-metric">Last ${escapeHtml(w.dayName)} (${escapeHtml(
      w.lastWeekShortDate
    )}): <strong>${formatCurrency(w.lastWeekRev)}</strong> (${w.lastWeekCount} bills)</span>
      </div>
      <span class="weekly-delta-pill ${badgeClass}">${badgeText}</span>
    `;
  }

  function formatHourLabel(hourNum) {
    const h = Number(hourNum) % 24;
    if (h === 0) return "12 AM";
    if (h < 12) return `${h} AM`;
    if (h === 12) return "12 PM";
    return `${h - 12} PM`;
  }

  function computeDashboardMetrics(orders, isSingleDay) {
    const activeOrders = orders.filter((o) => o.paymentMode !== "Canceled");
    const canceledOrders = orders.filter((o) => o.paymentMode === "Canceled");

    let netRevenue = 0;
    let totalDiscounts = 0;
    let cashTotal = 0;
    let upiTotal = 0;
    let unpaidTotal = 0;
    let unpaidCount = 0;
    let splitCount = 0;
    let takenCount = 0;
    let waitingCount = 0;

    const channelMap = {
      "Dine-In": { count: 0, total: 0 },
      Takeaway: { count: 0, total: 0 },
      Delivery: { count: 0, total: 0 }
    };

    const dailyMap = new Map();
    const hourlyMap = new Map();
    const itemMap = new Map();
    const menuSoldQtyMap = new Map();
    const categoryMap = new Map();

    const menuLookup = new Map();
    state.menu.forEach((m) => menuLookup.set(m.id, m));

    activeOrders.forEach((o) => {
      const total = Number(o.total) || 0;
      const disc = Number(o.discount) || 0;
      netRevenue += total;
      totalDiscounts += disc;

      if (o.takenByCustomer) takenCount += 1;
      else waitingCount += 1;

      const split = getOrderCashUpiAmounts(o);
      cashTotal += split.cash;
      upiTotal += split.upi;
      if (o.paymentMode === "Cash+UPI") splitCount += 1;
      if (o.paymentMode === "Pending") {
        unpaidCount += 1;
        unpaidTotal += total;
      }

      const chKey = channelMap[o.orderType] ? o.orderType : "Dine-In";
      channelMap[chKey].count += 1;
      channelMap[chKey].total += total;

      const dObj = o.timestampIso ? new Date(o.timestampIso) : new Date();
      const validDate = !Number.isNaN(dObj.getTime()) ? dObj : new Date();
      const dayKey = formatDateInputValue(validDate);
      const dayLabel = validDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });

      if (!dailyMap.has(dayKey)) {
        dailyMap.set(dayKey, {
          dateKey: dayKey,
          label: dayLabel,
          orders: 0,
          canceled: 0,
          cash: 0,
          upi: 0,
          unpaid: 0,
          discount: 0,
          revenue: 0
        });
      }
      const dEntry = dailyMap.get(dayKey);
      dEntry.orders += 1;
      dEntry.cash += split.cash;
      dEntry.upi += split.upi;
      if (o.paymentMode === "Pending") dEntry.unpaid += total;
      dEntry.discount += disc;
      dEntry.revenue += total;

      const hr = validDate.getHours();
      if (!hourlyMap.has(hr)) {
        hourlyMap.set(hr, { hour: hr, label: formatHourLabel(hr), orders: 0, revenue: 0 });
      }
      const hEntry = hourlyMap.get(hr);
      hEntry.orders += 1;
      hEntry.revenue += total;

      (o.items || []).forEach((it) => {
        const qty = Number(it.qty) || 0;
        const rev = (Number(it.unitPrice) || 0) * qty;
        const itemKey = `${it.name}${it.variantLabel ? ` (${it.variantLabel})` : ""}`;
        const matchedMenu = menuLookup.get(it.itemId);
        const catName = matchedMenu ? getCategoryName(matchedMenu.category) : "Custom / Other";

        if (!itemMap.has(itemKey)) {
          itemMap.set(itemKey, { name: itemKey, category: catName, qty: 0, revenue: 0 });
        }
        const iEntry = itemMap.get(itemKey);
        iEntry.qty += qty;
        iEntry.revenue += rev;

        if (it.itemId) {
          menuSoldQtyMap.set(it.itemId, (menuSoldQtyMap.get(it.itemId) || 0) + qty);
        }

        if (!categoryMap.has(catName)) {
          categoryMap.set(catName, { category: catName, qty: 0, revenue: 0 });
        }
        const cEntry = categoryMap.get(catName);
        cEntry.qty += qty;
        cEntry.revenue += rev;
      });
    });

    canceledOrders.forEach((o) => {
      const dObj = o.timestampIso ? new Date(o.timestampIso) : new Date();
      if (Number.isNaN(dObj.getTime())) return;
      const dayKey = formatDateInputValue(dObj);
      if (dailyMap.has(dayKey)) {
        dailyMap.get(dayKey).canceled += 1;
      }
    });

    const dailyList = Array.from(dailyMap.values()).sort((a, b) => a.dateKey.localeCompare(b.dateKey));
    const hourlyList = Array.from(hourlyMap.values()).sort((a, b) => a.hour - b.hour);
    const topItems = Array.from(itemMap.values()).sort((a, b) => b.revenue - a.revenue || b.qty - a.qty);
    const slowItems = state.menu
      .filter((m) => !m.isAddonItem)
      .map((m) => {
        const soldQty = menuSoldQtyMap.get(m.id) || 0;
        const unitPrice = m.sizes ? Number(m.sizes.Regular) || 0 : Number(m.price) || 0;
        return {
          id: m.id,
          name: m.name,
          category: getCategoryName(m.category),
          qty: soldQty,
          unitPrice
        };
      })
      .filter((m) => m.qty <= 2)
      .sort((a, b) => a.qty - b.qty || a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
    const topCategories = Array.from(categoryMap.values()).sort((a, b) => b.revenue - a.revenue);
    const peakHours = [...hourlyList].sort((a, b) => b.orders - a.orders || b.revenue - a.revenue).slice(0, 4);

    const aov = activeOrders.length > 0 ? Math.round(netRevenue / activeOrders.length) : 0;

    return {
      isSingleDay,
      activeCount: activeOrders.length,
      canceledCount: canceledOrders.length,
      netRevenue,
      totalDiscounts,
      aov,
      cashTotal,
      upiTotal,
      unpaidTotal,
      unpaidCount,
      splitCount,
      takenCount,
      waitingCount,
      channelMap,
      dailyList,
      hourlyList,
      topItems,
      slowItems,
      topCategories,
      peakHours
    };
  }

  function renderDashboardItemsPanel() {
    const m = state.dashboard.metrics;
    if (!m || !el.dashTopItems) return;

    const view = state.dashboard.itemsView === "slow" ? "slow" : "top";
    if (el.dashItemsTabTopBtn) el.dashItemsTabTopBtn.classList.toggle("active", view === "top");
    if (el.dashItemsTabSlowBtn) el.dashItemsTabSlowBtn.classList.toggle("active", view === "slow");
    if (el.dashSlowCountBadge) el.dashSlowCountBadge.textContent = String((m.slowItems || []).length);

    if (view === "slow") {
      const slow = m.slowItems || [];
      const zeroCount = slow.filter((s) => s.qty === 0).length;
      el.dashItemsMeta.textContent = `${zeroCount} zero-sale • ${slow.length} total (0–2 sold)`;
      if (slow.length === 0) {
        el.dashTopItems.innerHTML = `<p style="color:var(--text-muted);font-size:0.84rem;padding:18px 0;">🎉 Every menu item sold 3+ times in this period!</p>`;
        return;
      }
      el.dashTopItems.innerHTML = slow
        .map((item, idx) => {
          const isZero = item.qty === 0;
          return `
            <div class="top-item-row">
              <span class="top-item-rank">${idx + 1}</span>
              <div>
                <div class="top-item-name">${escapeHtml(item.name)}</div>
                <div class="top-item-sub">${escapeHtml(item.category)} • ${formatCurrency(item.unitPrice)}</div>
              </div>
              <div class="top-item-rev">
                <span class="slow-item-badge${isZero ? "" : " low-qty"}">${
            isZero ? "0 sold" : `${item.qty} sold`
          }</span>
              </div>
            </div>
          `;
        })
        .join("");
      return;
    }

    const top10 = m.topItems.slice(0, 10);
    el.dashItemsMeta.textContent = `${m.topItems.length} unique items sold`;
    if (top10.length === 0) {
      el.dashTopItems.innerHTML = `<p style="color:var(--text-muted);font-size:0.84rem;padding:18px 0;">No items sold in this period.</p>`;
    } else {
      el.dashTopItems.innerHTML = top10
        .map((item, idx) => {
          const share = m.netRevenue > 0 ? Math.round((item.revenue / m.netRevenue) * 100) : 0;
          const rankClass = idx === 0 ? " top1" : idx === 1 ? " top2" : idx === 2 ? " top3" : "";
          return `
            <div class="top-item-row">
              <span class="top-item-rank${rankClass}">${idx + 1}</span>
              <div>
                <div class="top-item-name">${escapeHtml(item.name)}</div>
                <div class="top-item-sub">${escapeHtml(item.category)} • ${item.qty} sold</div>
              </div>
              <div class="top-item-rev">
                <div>${formatCurrency(item.revenue)}</div>
                <div class="top-item-sub">${share}% share</div>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  function renderDashboardUI(isRemote) {
    const m = state.dashboard.metrics;
    if (!m) return;

    renderWeeklyComparisonBanner();
    renderMonthlyPaceBanner();

    const from = state.dashboard.fromDate || "Start";
    const to = state.dashboard.toDate || "Today";
    el.dashSubtitle.textContent = `${from} to ${to} • ${
      isRemote ? "Live Cloud DB Analytics" : "Local Device Orders Only"
    }`;

    const cashPct = m.netRevenue > 0 ? Math.round((m.cashTotal / m.netRevenue) * 100) : 0;
    const upiPct = m.netRevenue > 0 ? Math.round((m.upiTotal / m.netRevenue) * 100) : 0;
    const unpaidPct = m.netRevenue > 0 ? Math.round((m.unpaidTotal / m.netRevenue) * 100) : 0;

    el.dashKpiGrid.innerHTML = `
      <div class="kpi-card kpi-revenue">
        <div class="kpi-label">💰 Net Revenue</div>
        <div class="kpi-value">${formatCurrency(m.netRevenue)}</div>
        <div class="kpi-sub">${m.totalDiscounts > 0 ? `After ${formatCurrency(m.totalDiscounts)} discounts` : "No discounts given"}</div>
      </div>
      <div class="kpi-card kpi-orders">
        <div class="kpi-label">🧾 Total Orders</div>
        <div class="kpi-value">${m.activeCount}</div>
        <div class="kpi-sub">${m.takenCount} Taken • ${m.waitingCount} Waiting${m.canceledCount ? ` • ${m.canceledCount} Canceled` : ""}</div>
      </div>
      <div class="kpi-card kpi-aov">
        <div class="kpi-label">🎯 Avg Bill Value</div>
        <div class="kpi-value">${formatCurrency(m.aov)}</div>
        <div class="kpi-sub">Per active order</div>
      </div>
      <div class="kpi-card kpi-cash">
        <div class="kpi-label">💵 Cash Collected</div>
        <div class="kpi-value">${formatCurrency(m.cashTotal)}</div>
        <div class="kpi-sub">${cashPct}% of revenue</div>
      </div>
      <div class="kpi-card kpi-upi">
        <div class="kpi-label">📱 UPI Collected</div>
        <div class="kpi-value">${formatCurrency(m.upiTotal)}</div>
        <div class="kpi-sub">${upiPct}% of revenue${m.splitCount ? ` (${m.splitCount} split)` : ""}</div>
      </div>
      <div class="kpi-card kpi-unpaid">
        <div class="kpi-label">⏳ Pending Unpaid</div>
        <div class="kpi-value">${formatCurrency(m.unpaidTotal)}</div>
        <div class="kpi-sub">${m.unpaidCount} unpaid bill${m.unpaidCount === 1 ? "" : "s"}</div>
      </div>
    `;

    const series = m.isSingleDay ? m.hourlyList : m.dailyList;
    el.dashTrendTitle.textContent = m.isSingleDay ? "⏰ Hourly Sales Breakdown" : "📈 Daily Sales Trend";
    el.dashTrendMeta.textContent = `${series.length} ${m.isSingleDay ? "active hours" : "days"}`;

    if (series.length === 0) {
      el.dashTrendChart.innerHTML = `<p style="margin:auto;color:var(--text-muted);font-size:0.84rem;">No sales data in selected period.</p>`;
    } else {
      const maxRev = Math.max(...series.map((s) => s.revenue), 1);
      el.dashTrendChart.innerHTML = series
        .map((s) => {
          const pctH = Math.max(5, Math.round((s.revenue / maxRev) * 100));
          return `
            <div class="trend-col" title="${escapeHtml(s.label)}: ${formatCurrency(s.revenue)} (${s.orders} orders)">
              <span class="trend-bar-val">${formatCurrency(s.revenue)}</span>
              <div class="trend-bar" style="height:${pctH}%;"></div>
              <span class="trend-bar-lbl">${escapeHtml(s.label)}</span>
            </div>
          `;
        })
        .join("");
    }

    el.dashMixMeta.textContent = `${m.activeCount} active orders`;
    const dineIn = m.channelMap["Dine-In"];
    const takeaway = m.channelMap.Takeaway;
    const delivery = m.channelMap.Delivery;
    const chTotal = Math.max(1, m.netRevenue);

    el.dashBreakdownPanel.innerHTML = `
      <div>
        <div class="mix-group-title">Payment Methods</div>
        <div class="mix-row">
          <div class="mix-row-top"><span>💵 Cash</span><span>${formatCurrency(m.cashTotal)} (${cashPct}%)</span></div>
          <div class="mix-track"><div class="mix-fill cash" style="width:${cashPct}%;"></div></div>
        </div>
        <div class="mix-row">
          <div class="mix-row-top"><span>📱 UPI</span><span>${formatCurrency(m.upiTotal)} (${upiPct}%)</span></div>
          <div class="mix-track"><div class="mix-fill upi" style="width:${upiPct}%;"></div></div>
        </div>
        <div class="mix-row">
          <div class="mix-row-top"><span>⏳ Pending Unpaid</span><span>${formatCurrency(m.unpaidTotal)} (${unpaidPct}%)</span></div>
          <div class="mix-track"><div class="mix-fill pending" style="width:${unpaidPct}%;"></div></div>
        </div>
      </div>
      <div>
        <div class="mix-group-title">Order Channels</div>
        <div class="mix-row">
          <div class="mix-row-top"><span>🍽️ Dine-In (${dineIn.count})</span><span>${formatCurrency(dineIn.total)}</span></div>
          <div class="mix-track"><div class="mix-fill dinein" style="width:${Math.round((dineIn.total / chTotal) * 100)}%;"></div></div>
        </div>
        <div class="mix-row">
          <div class="mix-row-top"><span>🥡 Takeaway (${takeaway.count})</span><span>${formatCurrency(takeaway.total)}</span></div>
          <div class="mix-track"><div class="mix-fill takeaway" style="width:${Math.round((takeaway.total / chTotal) * 100)}%;"></div></div>
        </div>
        <div class="mix-row">
          <div class="mix-row-top"><span>🛵 Delivery (${delivery.count})</span><span>${formatCurrency(delivery.total)}</span></div>
          <div class="mix-track"><div class="mix-fill delivery" style="width:${Math.round((delivery.total / chTotal) * 100)}%;"></div></div>
        </div>
      </div>
    `;

    renderDashboardItemsPanel();

    const topCats = m.topCategories.slice(0, 6);
    const catsHtml =
      topCats.length === 0
        ? `<p style="color:var(--text-muted);font-size:0.82rem;">No category sales yet.</p>`
        : topCats
            .map((c) => {
              const pct = m.netRevenue > 0 ? Math.round((c.revenue / m.netRevenue) * 100) : 0;
              return `
                <div class="mix-row">
                  <div class="mix-row-top"><span>${escapeHtml(c.category)} (${c.qty})</span><span>${formatCurrency(c.revenue)} (${pct}%)</span></div>
                  <div class="mix-track"><div class="mix-fill" style="width:${pct}%;"></div></div>
                </div>
              `;
            })
            .join("");

    const hoursHtml =
      m.peakHours.length === 0
        ? `<p style="color:var(--text-muted);font-size:0.82rem;">No hourly data yet.</p>`
        : `<div class="peak-hours-grid">${m.peakHours
            .map(
              (h) => `
              <div class="peak-hour-box">
                <div class="peak-hour-time">⏰ ${escapeHtml(h.label)}</div>
                <div class="peak-hour-val">${h.orders} orders • ${formatCurrency(h.revenue)}</div>
              </div>
            `
            )
            .join("")}</div>`;

    el.dashCategoriesAndHours.innerHTML = `
      <div>
        <div class="mix-group-title">Top Categories</div>
        ${catsHtml}
      </div>
      <div>
        <div class="mix-group-title">Peak Rush Hours</div>
        ${hoursHtml}
      </div>
    `;
  }

  function exportDashboardDailyExcel() {
    const m = state.dashboard.metrics;
    if (!m || m.dailyList.length === 0) {
      showToast("No daily sales to export!");
      return;
    }
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const headers = ["Date", "Active Orders", "Canceled", "Cash ₹", "UPI ₹", "Unpaid ₹", "Discount ₹", "Net Revenue ₹", "Avg Bill ₹"];
    const rows = m.dailyList.map((d) =>
      [
        d.dateKey,
        d.orders,
        d.canceled,
        d.cash,
        d.upi,
        d.unpaid,
        d.discount,
        d.revenue,
        d.orders > 0 ? Math.round(d.revenue / d.orders) : 0
      ]
        .map(esc)
        .join(",")
    );
    triggerCsvFileDownload(
      "\uFEFF" + [headers.map(esc).join(","), ...rows].join("\n"),
      `cravory-daily-sales-${state.dashboard.fromDate || "all"}-to-${state.dashboard.toDate || "now"}.csv`,
      "Downloaded Daily Sales Excel!"
    );
  }

  function exportDashboardItemsExcel() {
    const m = state.dashboard.metrics;
    if (!m || m.topItems.length === 0) {
      showToast("No item sales to export!");
      return;
    }
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const headers = ["Rank", "Item Name", "Category", "Qty Sold", "Revenue ₹", "Revenue Share %"];
    const rows = m.topItems.map((it, idx) =>
      [
        idx + 1,
        it.name,
        it.category,
        it.qty,
        it.revenue,
        m.netRevenue > 0 ? `${Math.round((it.revenue / m.netRevenue) * 100)}%` : "0%"
      ]
        .map(esc)
        .join(",")
    );
    triggerCsvFileDownload(
      "\uFEFF" + [headers.map(esc).join(","), ...rows].join("\n"),
      `cravory-item-sales-${state.dashboard.fromDate || "all"}-to-${state.dashboard.toDate || "now"}.csv`,
      "Downloaded Item Sales Excel!"
    );
  }

  function buildDashboardSummaryText() {
    const m = state.dashboard.metrics;
    if (!m) return "";
    const shop = state.settings.shopName || "CRAVORY CAFE";
    const lines = [
      `${shop} - SALES & ANALYTICS SUMMARY`,
      `Period: ${state.dashboard.fromDate || "Start"} to ${state.dashboard.toDate || "Today"}`,
      `Generated: ${formatTimestamp(new Date())}`,
      `========================================`,
      `Net Revenue: Rs.${m.netRevenue}`,
      `Active Orders: ${m.activeCount} (Taken: ${m.takenCount}, Waiting: ${m.waitingCount}, Canceled: ${m.canceledCount})`,
      `Avg Bill Value: Rs.${m.aov}`,
      `Total Discounts: Rs.${m.totalDiscounts}`,
      `Cash Collected: Rs.${m.cashTotal}`,
      `UPI Collected: Rs.${m.upiTotal}`,
      `Pending Unpaid: Rs.${m.unpaidTotal} (${m.unpaidCount} bills)`,
      ``,
      `TOP SELLING ITEMS:`
    ];
    m.topItems.slice(0, 10).forEach((it, idx) => {
      lines.push(`${idx + 1}. ${it.name} (${it.qty} sold) - Rs.${it.revenue}`);
    });
    lines.push(`========================================`);
    return lines.join("\n");
  }

  // --- Settings & Price Editor ---
  function openSettingsModal() {
    if (state.loggedRole !== "admin") {
      showToast("Only Admin can access Menu / Setup.");
      return;
    }
    el.shopNameSetting.value = state.settings.shopName;
    el.ownerEmailSetting.value = state.settings.ownerEmail || "";
    el.web3formsKeySetting.value = state.settings.web3formsKey || "";
    el.currentPasswordSetting.value = "";
    el.newPasswordSetting.value = "";
    el.workerPasswordSetting.value = state.settings.workerPassword || DEFAULT_WORKER_PASSWORD;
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
    const ownerEmail = el.ownerEmailSetting.value.trim();
    const web3formsKey = el.web3formsKeySetting.value.trim();

    let nextPassword = state.settings.deletePassword || DEFAULT_DELETE_PASSWORD;
    const currentPwd = el.currentPasswordSetting.value;
    const newPwd = el.newPasswordSetting.value.trim();

    if (newPwd) {
      if (currentPwd !== nextPassword) {
        showToast("❌ Current delete password is wrong. Password not changed.");
        return;
      }
      nextPassword = newPwd;
    }

    const nextWorkerPassword = el.workerPasswordSetting.value.trim() || DEFAULT_WORKER_PASSWORD;

    state.settings = {
      shopName: newShop,
      ownerEmail,
      web3formsKey,
      deletePassword: nextPassword,
      workerPassword: nextWorkerPassword,
      stockVersion: MENU_STOCK_SEED_VERSION,
      inventory: normalizeInventoryList(state.settings.inventory)
    };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));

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

    sendOrQueueDbAction({
      action: "saveConfig",
      settings: state.settings,
      menuOverrides: overrides
    }).catch((err) => showToast(`DB config sync failed: ${err.message}`));
  }

  // --- Utilities ---
  function copyToClipboard(text, silent = false) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => { if (!silent) showToast("Bill copied to clipboard!"); },
        () => fallbackCopy(text, silent)
      );
    } else {
      fallbackCopy(text, silent);
    }
  }

  function fallbackCopy(text, silent = false) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    if (!silent) showToast("Bill copied to clipboard!");
  }

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add("hidden"), 2600);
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
    let searchTimer = null;
    el.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      el.clearSearchBtn.classList.toggle("hidden", !state.searchQuery);
      clearTimeout(searchTimer);
      searchTimer = setTimeout(renderMenu, 90);
    });

    el.searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.searchQuery) {
        state.searchQuery = "";
        el.searchInput.value = "";
        el.clearSearchBtn.classList.add("hidden");
        renderMenu();
      }
    });

    el.clearSearchBtn.addEventListener("click", () => {
      state.searchQuery = "";
      el.searchInput.value = "";
      el.clearSearchBtn.classList.add("hidden");
      renderMenu();
    });

    // --- Voice Search & Voice Order Entry (Web Speech API) ---
    const VOICE_NUMBER_WORDS = {
      one: 1,
      won: 1,
      two: 2,
      to: 2,
      too: 2,
      tu: 2,
      three: 3,
      tree: 3,
      four: 4,
      for: 4,
      five: 5,
      six: 6,
      seven: 7,
      eight: 8,
      nine: 9,
      ten: 10,
      eleven: 11,
      twelve: 12
    };

    const VOICE_PHRASE_FIXES = [
      [/\beyes\s+(latte|tea|mocha|americano|vietnamese)\b/gi, "iced $1"],
      [/\bice\s+(latte|tea|mocha|americano|vietnamese)\b/gi, "iced $1"],
      [/\biced?\s+late\b/gi, "iced latte"],
      [/\b(?:very\s+very|perry\s+perry|pari\s+pari|fairy\s+fairy|berry\s+berry)\b/gi, "peri peri"],
      [/\b(?:frap|frappy|frappey|frappi)\b/gi, "frappe"],
      [/\b(?:mohito|moheto|mahito)\b/gi, "mojito"],
      [/\b(?:maggi|maggies|maggis)\b/gi, "maggie"],
      [/\b(?:baba|bobba|booba)\b/gi, "boba"],
      [/\b(?:tarot|tero|terro)\b/gi, "taro"],
      [/\b(?:new\s+tella|nutela)\b/gi, "nutella"],
      [/\b(?:hazel\s+nut|hazelnat)\b/gi, "hazelnut"],
      [/\b(?:lotus\s+biscof|lotus\s+biscuit)\b/gi, "lotus biscoff"],
      [/\b(?:panir|panneer)\b/gi, "paneer"],
      [/\b(?:capachino|capuccino|cappuccino)\b/gi, "cappucino"],
      [/\b(?:brauni|browny)\b/gi, "brownie"]
    ];

    function normalizeVoiceTranscript(rawText) {
      let text = String(rawText || "").toLowerCase();
      VOICE_PHRASE_FIXES.forEach(([pattern, replacement]) => {
        text = text.replace(pattern, replacement);
      });
      return text.replace(/\s+/g, " ").trim();
    }

    function applyMenuSearchQuery(query) {
      state.searchQuery = query;
      el.searchInput.value = query;
      el.clearSearchBtn.classList.toggle("hidden", !query);
      renderMenu();
    }

    function parseVoiceOrderSegment(rawSegment) {
      let text = normalizeVoiceTranscript(rawSegment)
        .replace(/[^a-z0-9\s-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      text = text.replace(/^(?:add|please|give me|get me|get|i want|order|make)\s+/i, "").trim();
      text = text.replace(/\s+please$/i, "").trim();

      let qty = 1;
      let hasExplicitQty = false;

      const digitMatch = text.match(/^(\d+)\s+(.+)$/);
      if (digitMatch) {
        qty = Math.min(50, Math.max(1, parseInt(digitMatch[1], 10) || 1));
        hasExplicitQty = true;
        text = digitMatch[2].trim();
      } else {
        const wordMatch = text.match(
          /^(one|won|two|to|too|tu|three|tree|four|for|five|six|seven|eight|nine|ten|eleven|twelve|a|an)\s+(.+)$/i
        );
        if (wordMatch) {
          const w = wordMatch[1].toLowerCase();
          if (VOICE_NUMBER_WORDS[w]) {
            qty = VOICE_NUMBER_WORDS[w];
            hasExplicitQty = true;
          }
          text = wordMatch[2].trim();
        }
      }

      let requestedSize = null;
      if (/\b(large|lrg|big)\b/i.test(text)) {
        requestedSize = "Large";
        text = text.replace(/\b(large|lrg|big)\b/gi, " ").replace(/\s+/g, " ").trim();
      } else if (/\b(regular|reg|small|medium)\b/i.test(text)) {
        requestedSize = "Regular";
        text = text.replace(/\b(regular|reg|small|medium)\b/gi, " ").replace(/\s+/g, " ").trim();
      }

      return { qty, hasExplicitQty, requestedSize, itemQuery: text };
    }

    function matchVariantFromVoice(item, queryText) {
      if (!Array.isArray(item.variants) || item.variants.length === 0) return null;
      const normQuery = queryText.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
      let best = null;
      item.variants.forEach((v) => {
        const vName = typeof v === "string" ? v : v.name;
        const normV = vName.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
        if (normQuery.includes(normV) && (!best || normV.length > best.normLen)) {
          best = { variant: v, vName, normLen: normV.length };
        }
      });
      return best;
    }

    function scoreVoiceAlternative(transcript) {
      const cleaned = normalizeVoiceTranscript(transcript);
      if (!cleaned) return -1;
      const parsed = parseVoiceOrderSegment(cleaned);
      if (!parsed.itemQuery) return -1;

      const fullMatches = searchMenuItems(parsed.itemQuery);
      if (fullMatches.length > 0) {
        return 100 - fullMatches[0].score * 20 + (fullMatches.length === 1 ? 15 : 0);
      }

      if (/,|\band\b|\bplus\b/i.test(cleaned)) {
        const segs = cleaned.split(/,|\band\b|\bplus\b/i).map((s) => s.trim()).filter(Boolean);
        let segHits = 0;
        let segScoreSum = 0;
        segs.forEach((s) => {
          const p = parseVoiceOrderSegment(s);
          const m = p.itemQuery ? searchMenuItems(p.itemQuery) : [];
          if (m.length > 0) {
            segHits += 1;
            segScoreSum += 100 - m[0].score * 20;
          }
        });
        if (segHits > 0) return segScoreSum + segHits * 10;
      }

      return 0;
    }

    function pickBestVoiceAlternative(alternatives) {
      const list = (alternatives || []).map((t) => String(t || "").trim()).filter(Boolean);
      if (list.length === 0) return "";
      let bestText = list[0];
      let bestScore = scoreVoiceAlternative(list[0]);
      for (let i = 1; i < list.length; i += 1) {
        const sc = scoreVoiceAlternative(list[i]);
        if (sc > bestScore) {
          bestScore = sc;
          bestText = list[i];
        }
      }
      return bestText;
    }

    function handleVoiceTranscript(rawTranscriptOrAlts) {
      const alts = Array.isArray(rawTranscriptOrAlts) ? rawTranscriptOrAlts : [rawTranscriptOrAlts];
      const bestRaw = pickBestVoiceAlternative(alts);
      const cleaned = normalizeVoiceTranscript(bestRaw);
      if (!cleaned) return;

      const parsedFull = parseVoiceOrderSegment(cleaned);
      const fullMatches = parsedFull.itemQuery ? searchMenuItems(parsedFull.itemQuery) : [];
      const hasFullDirectMatch = fullMatches.length > 0 && fullMatches[0].score === 0;

      const segments =
        !hasFullDirectMatch && (/,|\band\b|\bplus\b/i.test(cleaned))
          ? cleaned.split(/,|\band\b|\bplus\b/i).map((s) => s.trim()).filter(Boolean)
          : [cleaned];

      const addedLabels = [];
      let fallbackFilterQuery = "";
      let fallbackMessage = "";
      let unmatchedHeard = "";

      segments.forEach((seg) => {
        const parsed = parseVoiceOrderSegment(seg);
        if (!parsed.itemQuery) return;

        const matches = searchMenuItems(parsed.itemQuery);
        if (matches.length === 0) {
          if (!unmatchedHeard) unmatchedHeard = parsed.itemQuery;
          return;
        }

        const top = matches[0];
        const isUnambiguous =
          matches.length === 1 ||
          top.score === 0 ||
          (parsed.hasExplicitQty && matches.length > 1 && top.score < matches[1].score);

        if (!isUnambiguous) {
          fallbackFilterQuery = parsed.itemQuery;
          fallbackMessage = `🎤 Showing ${matches.length} matches for "${parsed.itemQuery}"`;
          return;
        }

        const item = top.item;

        if (item.sizes) {
          if (parsed.requestedSize || parsed.hasExplicitQty) {
            const size = parsed.requestedSize || "Regular";
            addToCart({
              itemId: item.id,
              name: item.name,
              unitPrice: item.sizes[size],
              variantLabel: size,
              qty: parsed.qty
            });
            addedLabels.push(`${parsed.qty}x ${item.name} (${size})`);
          } else {
            fallbackFilterQuery = item.name;
            fallbackMessage = `🎤 Tap Reg or Lrg for ${item.name}`;
          }
          return;
        }

        if (item.variants && item.variants.length > 0 && !item.allowQuickBase) {
          const matchedVar = matchVariantFromVoice(item, parsed.itemQuery);
          if (matchedVar) {
            const unitPrice =
              typeof matchedVar.variant === "string"
                ? item.price
                : item.price + (matchedVar.variant.extra || 0);
            addToCart({
              itemId: item.id,
              name: item.name,
              unitPrice,
              variantLabel: matchedVar.vName,
              qty: parsed.qty
            });
            addedLabels.push(`${parsed.qty}x ${item.name} (${matchedVar.vName})`);
          } else {
            fallbackFilterQuery = item.name;
            fallbackMessage = `🎤 Choose flavor for ${item.name}`;
            if (segments.length === 1) {
              openItemModal(item);
            }
          }
          return;
        }

        addToCart({
          itemId: item.id,
          name: item.name,
          unitPrice: item.price,
          variantLabel: "",
          qty: parsed.qty
        });
        addedLabels.push(`${parsed.qty}x ${item.name}`);
      });

      if (fallbackFilterQuery) {
        applyMenuSearchQuery(fallbackFilterQuery);
        if (addedLabels.length > 0) {
          showToast(`🎤 Added ${addedLabels.join(", ")} • ${fallbackMessage.replace(/^🎤\s*/, "")}`);
        } else {
          showToast(fallbackMessage);
        }
      } else if (addedLabels.length > 0) {
        applyMenuSearchQuery("");
        showToast(
          unmatchedHeard
            ? `🎤 Added ${addedLabels.join(", ")} (ignored "${unmatchedHeard}")`
            : `🎤 Added ${addedLabels.join(", ")}`
        );
      } else if (unmatchedHeard) {
        el.searchInput.value = state.searchQuery;
        showToast(`🎤 Heard "${unmatchedHeard}" — not matched, tap 🎤 & speak closer`);
      }
    }

    if (el.voiceSearchBtn) {
      const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
      const defaultSearchPlaceholder = "Search or tap 🎤 (e.g. '2 Iced Latte', 'Peri Peri Fries')...";
      let activeRecognition = null;
      let isListening = false;
      let previousSearchBeforeVoice = "";
      let voiceHandledFinal = false;
      let latestInterimTranscript = "";

      const setListeningUI = (listening) => {
        isListening = listening;
        el.voiceSearchBtn.classList.toggle("is-listening", listening);
        el.voiceSearchBtn.setAttribute("aria-pressed", listening ? "true" : "false");
        el.voiceSearchBtn.title = listening
          ? "Listening... tap to stop"
          : "Voice Search / Order (e.g. '2 Iced Latte' or 'Peri Peri Fries')";
      };

      const stopVoiceListening = (abort = false) => {
        if (!activeRecognition && !isListening) return;
        const rec = activeRecognition;
        activeRecognition = null;
        latestInterimTranscript = "";
        setListeningUI(false);
        el.searchInput.placeholder = defaultSearchPlaceholder;
        if (!voiceHandledFinal && el.searchInput.value !== state.searchQuery) {
          el.searchInput.value = state.searchQuery;
        }
        if (rec) {
          try {
            if (abort) {
              rec.abort();
            } else {
              rec.stop();
            }
          } catch (_) {}
        }
      };

      ["pointerdown", "focus"].forEach((evtName) => {
        el.searchInput.addEventListener(evtName, () => {
          if (isListening || activeRecognition) {
            stopVoiceListening(true);
          }
        });
      });

      el.voiceSearchBtn.addEventListener("click", () => {
        if (!SpeechRecognitionCtor) {
          showToast("Voice order requires Chrome or Edge browser");
          return;
        }

        if (isListening && activeRecognition) {
          stopVoiceListening(false);
          return;
        }

        previousSearchBeforeVoice = state.searchQuery;
        voiceHandledFinal = false;
        latestInterimTranscript = "";

        const recognition = new SpeechRecognitionCtor();
        recognition.lang = "en-IN";
        recognition.interimResults = true;
        recognition.continuous = false;
        recognition.maxAlternatives = 5;
        activeRecognition = recognition;

        recognition.onstart = () => {
          if (recognition !== activeRecognition) return;
          setListeningUI(true);
          el.searchInput.value = "";
          el.searchInput.placeholder = "Listening... speak clearly (e.g. '2 Iced Latte')";
        };

        recognition.onresult = (event) => {
          if (recognition !== activeRecognition) return;
          let interim = "";
          let finalAlts = [];
          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const res = event.results[i];
            if (res.isFinal) {
              for (let a = 0; a < res.length; a += 1) {
                const txt = res[a] && res[a].transcript ? res[a].transcript.trim() : "";
                if (txt) finalAlts.push(txt);
              }
            } else {
              interim += res[0].transcript;
            }
          }
          if (interim && finalAlts.length === 0) {
            latestInterimTranscript = interim.trim();
            el.searchInput.value = interim;
          }
          if (finalAlts.length > 0) {
            voiceHandledFinal = true;
            latestInterimTranscript = "";
            handleVoiceTranscript(finalAlts);
          }
        };

        recognition.onerror = (event) => {
          if (recognition !== activeRecognition) return;
          const errCode = event && event.error ? event.error : "";
          if (!voiceHandledFinal) {
            el.searchInput.value = previousSearchBeforeVoice;
          }
          if (errCode === "not-allowed" || errCode === "service-not-allowed") {
            showToast("Microphone permission blocked — allow mic access in browser");
          } else if (errCode === "no-speech") {
            showToast("Didn't hear clearly — tap 🎤 and speak closer to mic");
          } else if (errCode === "audio-capture") {
            showToast("No microphone detected on this device");
          } else if (errCode === "network") {
            showToast("Voice recognition needs internet connection");
          } else if (errCode && errCode !== "aborted") {
            showToast("Voice input stopped — try again");
          }
        };

        recognition.onend = () => {
          if (recognition !== activeRecognition) return;
          const pendingInterim = !voiceHandledFinal ? latestInterimTranscript.trim() : "";
          activeRecognition = null;
          latestInterimTranscript = "";
          setListeningUI(false);
          el.searchInput.placeholder = defaultSearchPlaceholder;
          if (pendingInterim) {
            voiceHandledFinal = true;
            handleVoiceTranscript([pendingInterim]);
          } else if (!voiceHandledFinal && el.searchInput.value !== state.searchQuery) {
            el.searchInput.value = state.searchQuery;
          }
        };

        try {
          recognition.start();
        } catch (_) {
          activeRecognition = null;
          setListeningUI(false);
          showToast("Could not start microphone — try again");
        }
      });
    }

    document.querySelectorAll("[data-order-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.orderType = btn.dataset.orderType;
        document.querySelectorAll("[data-order-type]").forEach((b) =>
          b.classList.toggle("active", b === btn)
        );
        saveDraftCart();
      });
    });

    document.querySelectorAll("[data-payment]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.paymentMode = btn.dataset.payment;
        document.querySelectorAll("[data-payment]").forEach((b) =>
          b.classList.toggle("active", b === btn)
        );
        if (state.paymentMode !== "Cash" && state.paymentMode !== "Cash+UPI") {
          state.cashGiven = 0;
        }
        renderPaymentHelpersUI();
        saveDraftCart();
        if (state.paymentMode === "Cash+UPI" && el.splitCashInput && state.cart.length > 0) {
          setTimeout(() => el.splitCashInput.focus(), 20);
        }
      });
    });

    if (el.splitCashInput) {
      el.splitCashInput.addEventListener("input", () => {
        const { grandTotal } = calculateTotals();
        const val = Math.max(0, Math.min(grandTotal, Number(el.splitCashInput.value) || 0));
        state.splitCash = val;
        state.splitUpi = Math.max(0, grandTotal - val);
        el.splitUpiInput.value = grandTotal > 0 ? String(state.splitUpi) : "";
        renderPaymentHelpersUI(grandTotal);
        saveDraftCart();
      });
    }

    if (el.splitUpiInput) {
      el.splitUpiInput.addEventListener("input", () => {
        const { grandTotal } = calculateTotals();
        const val = Math.max(0, Math.min(grandTotal, Number(el.splitUpiInput.value) || 0));
        state.splitUpi = val;
        state.splitCash = Math.max(0, grandTotal - val);
        el.splitCashInput.value = grandTotal > 0 ? String(state.splitCash) : "";
        renderPaymentHelpersUI(grandTotal);
        saveDraftCart();
      });
    }

    if (el.cashGivenInput) {
      el.cashGivenInput.addEventListener("input", () => {
        state.cashGiven = Math.max(0, Number(el.cashGivenInput.value) || 0);
        renderPaymentHelpersUI();
      });
    }

    document.querySelectorAll("[data-note]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cashGiven = Number(btn.dataset.note) || 0;
        el.cashGivenInput.value = String(state.cashGiven);
        renderPaymentHelpersUI();
      });
    });

    document.querySelectorAll("[data-note-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const addVal = Number(btn.dataset.noteAdd) || 0;
        state.cashGiven = Math.max(0, (Number(state.cashGiven) || 0) + addVal);
        el.cashGivenInput.value = String(state.cashGiven);
        renderPaymentHelpersUI();
      });
    });

    [el.customerNameInput, el.customerPhoneInput, el.orderNotesInput].forEach((inp) => {
      inp.addEventListener("input", saveDraftCart);
    });
    el.markTakenOnSaveCheckbox.addEventListener("change", saveDraftCart);

    el.discountInput.addEventListener("input", (e) => {
      const pct = Math.min(100, Math.max(0, Number(e.target.value) || 0));
      if (Number(e.target.value) > 100) e.target.value = "100";
      state.discount = pct;
      renderCart();
    });

    if (el.holdOrderBtn) {
      el.holdOrderBtn.addEventListener("click", holdCurrentOrder);
    }

    el.clearCartBtn.addEventListener("click", () => {
      if (state.cart.length === 0) return;
      resetCurrentOrder();
      showToast("Current bill cleared");
    });

    el.saveOrderBtn.addEventListener("click", saveCurrentOrder);
    el.previewSaveOrderBtn.addEventListener("click", saveCurrentOrder);

    el.previewBillBtn.addEventListener("click", () => {
      const existing = state.editingOrderNumber
        ? state.orders.find((o) => o.orderNumber === state.editingOrderNumber)
        : null;
      const bill = buildBillData(new Date(), existing);
      openReceiptForPrint(formatBillText(bill), bill, true);
    });

    document.querySelectorAll("[data-print-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.printMode = btn.dataset.printMode || "both";
        applyPrintModeVisibility(true);
      });
    });

    el.cancelEditBtn.addEventListener("click", () => {
      resetCurrentOrder();
      showToast("Cancelled order edit");
    });

    el.copyBillBtn.addEventListener("click", () => {
      const existing = state.editingOrderNumber
        ? state.orders.find((o) => o.orderNumber === state.editingOrderNumber)
        : null;
      const bill = buildBillData(new Date(), existing);
      copyToClipboard(formatBillText(bill));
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
      if (el.customPresetSelect) el.customPresetSelect.value = "";
      el.customNameInput.value = "";
      el.customPriceInput.value = "";
      el.customQtyInput.value = "1";
      el.customModal.classList.remove("hidden");
      setTimeout(() => el.customNameInput.focus(), 50);
    });

    if (el.customPresetSelect) {
      el.customPresetSelect.addEventListener("change", () => {
        const selectedId = el.customPresetSelect.value;
        if (!selectedId) {
          el.customNameInput.value = "";
          el.customPriceInput.value = "";
          el.customNameInput.focus();
          return;
        }
        const preset = CUSTOM_PRESET_ITEMS.find((p) => p.id === selectedId);
        if (!preset) return;
        el.customNameInput.value = preset.name;
        el.customPriceInput.value = String(preset.price);
        el.customQtyInput.focus();
      });
    }

    const syncCustomPresetOnManualEdit = () => {
      if (!el.customPresetSelect || !el.customPresetSelect.value) return;
      const preset = CUSTOM_PRESET_ITEMS.find((p) => p.id === el.customPresetSelect.value);
      if (
        !preset ||
        el.customNameInput.value.trim() !== preset.name ||
        Number(el.customPriceInput.value) !== preset.price
      ) {
        el.customPresetSelect.value = "";
      }
    };
    el.customNameInput.addEventListener("input", syncCustomPresetOnManualEdit);
    el.customPriceInput.addEventListener("input", syncCustomPresetOnManualEdit);

    const submitCustomItem = () => {
      const name = el.customNameInput.value.trim();
      const price = Number(el.customPriceInput.value);
      const qty = Math.max(1, parseInt(el.customQtyInput.value, 10) || 1);
      if (!name || !price || price <= 0) {
        showToast("Please enter item name and valid price");
        return;
      }
      const presetId = el.customPresetSelect ? el.customPresetSelect.value : "";
      addToCart({
        itemId: presetId ? `custom-preset-${presetId}` : `custom-${Date.now()}`,
        name,
        unitPrice: price,
        variantLabel: "Custom",
        qty
      });
      el.customModal.classList.add("hidden");
    };

    el.addCustomConfirmBtn.addEventListener("click", submitCustomItem);
    [el.customNameInput, el.customPriceInput, el.customQtyInput].forEach((inp) => {
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          submitCustomItem();
        }
      });
    });

    // Two-Role Login, Admin Idle Guard & Closing Unsynced Check
    if (el.lockAdminBtn) {
      el.lockAdminBtn.addEventListener("click", () => lockAdminToWorker(false));
    }
    ["pointerdown", "keydown", "touchstart", "scroll"].forEach((evtName) => {
      window.addEventListener(
        evtName,
        () => {
          if (state.loggedRole === "admin" && Date.now() - state.lastAdminActivityAt > 5000) {
            touchAdminActivity();
          }
        },
        { passive: true }
      );
    });

    el.logoutRoleBtn.addEventListener("click", logoutCurrentRole);
    if (el.unsyncedProceedLogoutBtn) {
      el.unsyncedProceedLogoutBtn.addEventListener("click", performLogoutToLogin);
    }
    if (el.unsyncedRetrySyncBtn) {
      el.unsyncedRetrySyncBtn.addEventListener("click", async () => {
        el.unsyncedRetrySyncBtn.disabled = true;
        el.unsyncedRetrySyncBtn.textContent = "Syncing...";
        await syncFromDatabase(false);
        el.unsyncedRetrySyncBtn.disabled = false;
        el.unsyncedRetrySyncBtn.textContent = "🔄 Retry Sync Now";
        if (state.offlineQueue.length === 0) {
          el.unsyncedLogoutModal.classList.add("hidden");
          showToast("✅ All offline orders synced to Cloud! Safe to logout or close.");
        }
      });
    }
    window.addEventListener("beforeunload", (e) => {
      if (state.offlineQueue.length > 0) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
    document.querySelectorAll("[data-login-role]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedLoginRole = btn.dataset.loginRole;
        el.loginErrorText.classList.add("hidden");
        updateLoginModalRoleUI();
        el.loginPasswordInput.focus();
      });
    });
    el.loginSubmitBtn.addEventListener("click", submitRoleLogin);
    el.loginPasswordInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") submitRoleLogin();
    });

    // History, Dashboard, Filter, Email & Password Delete
    if (el.dashboardBtn) {
      el.dashboardBtn.addEventListener("click", () => openDashboardModal());
    }
    if (el.dashTabAnalyticsBtn) {
      el.dashTabAnalyticsBtn.addEventListener("click", () => switchDashboardTab("analytics"));
    }
    if (el.dashTabStockBtn) {
      el.dashTabStockBtn.addEventListener("click", () => switchDashboardTab("stock"));
    }
    if (el.stockAddForm) {
      el.stockAddForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = (el.stockNewName.value || "").trim().slice(0, 48);
        if (!name) return;
        const qty = Math.max(0, Math.round(Number(el.stockNewQty.value) || 0));
        const unit = (el.stockNewUnit.value || "pcs").trim().slice(0, 12) || "pcs";
        const minAlert = Math.max(0, Math.round(Number(el.stockNewMin.value) || 0));
        const rule = el.stockNewRule.value || "manual";
        state.settings.inventory.push({
          id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name,
          qty,
          unit,
          minAlert,
          rule
        });
        persistInventoryChange();
        renderStockView();
        el.stockNewName.value = "";
        showToast(`📦 Added ${name} (${qty} ${unit})`);
      });
    }
    if (el.dashStockList) {
      el.dashStockList.addEventListener("click", (e) => {
        const card = e.target.closest("[data-stock-id]");
        if (!card) return;
        const id = card.dataset.stockId;
        const item = (state.settings.inventory || []).find((it) => it.id === id);
        if (!item) return;

        const stepBtn = e.target.closest("[data-stock-delta]");
        if (stepBtn) {
          const delta = Number(stepBtn.dataset.stockDelta) || 0;
          item.qty = Math.max(0, item.qty + delta);
          persistInventoryChange();
          renderStockView();
          return;
        }

        if (e.target.closest("[data-stock-delete]")) {
          state.settings.inventory = state.settings.inventory.filter((it) => it.id !== id);
          persistInventoryChange();
          renderStockView();
          showToast(`Removed ${item.name}`);
        }
      });

      el.dashStockList.addEventListener("change", (e) => {
        const card = e.target.closest("[data-stock-id]");
        if (!card) return;
        const id = card.dataset.stockId;
        const item = (state.settings.inventory || []).find((it) => it.id === id);
        if (!item) return;

        if (e.target.matches("[data-stock-qty]")) {
          item.qty = Math.max(0, Math.round(Number(e.target.value) || 0));
          persistInventoryChange();
          renderStockView();
        } else if (e.target.matches("[data-stock-min]")) {
          item.minAlert = Math.max(0, Math.round(Number(e.target.value) || 0));
          persistInventoryChange();
          renderStockView();
        }
      });
    }
    if (el.stockExportCsvBtn) {
      el.stockExportCsvBtn.addEventListener("click", exportInventoryCsv);
    }
    if (el.stockResetDefaultsBtn) {
      el.stockResetDefaultsBtn.addEventListener("click", () => {
        const existingNames = new Set((state.settings.inventory || []).map((i) => i.name.toLowerCase()));
        let added = 0;
        DEFAULT_INVENTORY_ITEMS.forEach((def) => {
          if (!existingNames.has(def.name.toLowerCase())) {
            state.settings.inventory.push({ ...def });
            added += 1;
          }
        });
        if (added === 0) {
          showToast("All starter cafe items are already in your stock list.");
          return;
        }
        persistInventoryChange();
        renderStockView();
        showToast(`✅ Added ${added} missing starter item(s)`);
      });
    }
    if (el.dashRefreshBtn) {
      el.dashRefreshBtn.addEventListener("click", () => {
        if (state.dashboard.activeTab === "stock") {
          syncFromDatabase(false).then(() => renderStockView());
        } else {
          loadDashboardData();
        }
      });
    }
    document.querySelectorAll("[data-dash-preset]").forEach((btn) => {
      btn.addEventListener("click", () => applyDashboardPreset(btn.dataset.dashPreset));
    });
    document.querySelectorAll("[data-dash-items-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.dashboard.itemsView = btn.dataset.dashItemsTab === "slow" ? "slow" : "top";
        renderDashboardItemsPanel();
      });
    });
    const onDashDateChange = () => {
      document.querySelectorAll("[data-dash-preset]").forEach((b) => b.classList.remove("active"));
      loadDashboardData();
    };
    if (el.dashFromDate) el.dashFromDate.addEventListener("change", onDashDateChange);
    if (el.dashToDate) el.dashToDate.addEventListener("change", onDashDateChange);

    if (el.dashExcelOrdersBtn) {
      el.dashExcelOrdersBtn.addEventListener("click", () => {
        if (!state.dashboard.orders.length) {
          showToast("No orders in this period to export!");
          return;
        }
        downloadOrdersCsv(
          state.dashboard.orders,
          `cravory-orders-${state.dashboard.fromDate || "all"}-to-${state.dashboard.toDate || "now"}`
        );
      });
    }
    if (el.dashExcelDailyBtn) {
      el.dashExcelDailyBtn.addEventListener("click", exportDashboardDailyExcel);
    }
    if (el.dashExcelItemsBtn) {
      el.dashExcelItemsBtn.addEventListener("click", exportDashboardItemsExcel);
    }
    if (el.dashPrintReportBtn) {
      el.dashPrintReportBtn.addEventListener("click", () => {
        const txt = buildDashboardSummaryText();
        if (!txt) {
          showToast("Load data first to print!");
          return;
        }
        openReceiptForPrint(txt);
      });
    }
    if (el.dashEmailReportBtn) {
      el.dashEmailReportBtn.addEventListener("click", () => {
        if (!state.dashboard.orders.length) {
          showToast("No orders in this period to email!");
          return;
        }
        requestEmailConfirmation(
          state.dashboard.orders,
          `SALES REPORT (${state.dashboard.fromDate || "All"} to ${state.dashboard.toDate || "Today"})`
        );
      });
    }

    el.historyBtn.addEventListener("click", openHistoryModal);
    el.archiveBtn.addEventListener("click", openArchiveModal);
    el.openArchiveFromTodayBtn.addEventListener("click", () => {
      el.historyModal.classList.add("hidden");
      openArchiveModal();
    });

    el.emailOrdersTopBtn.addEventListener("click", () => {
      requestEmailConfirmation(state.orders.filter(isOrderToday), "TODAY'S ORDERS REPORT");
    });
    el.emailAllOrdersBtn.addEventListener("click", () => {
      requestEmailConfirmation(state.orders.filter(isOrderToday), "TODAY'S ORDERS REPORT");
    });
    el.printAllOrdersBtn.addEventListener("click", () => {
      const todayList = state.orders.filter(isOrderToday);
      if (todayList.length === 0) {
        showToast("No saved orders today to print yet!");
        return;
      }
      openReceiptForPrint(buildOrdersEmailReport(todayList, "TODAY'S ORDERS REPORT"));
    });
    el.downloadCsvBtn.addEventListener("click", () => {
      downloadOrdersCsv(state.orders.filter(isOrderToday), "cravory-today-orders");
    });

    // Archive modal filters, pagination & exports
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => applyArchivePreset(btn.dataset.preset));
    });

    const onCustomDateChange = () => {
      document.querySelectorAll("[data-preset]").forEach((b) => b.classList.remove("active"));
      loadArchivePage(1);
    };
    el.archiveFromDate.addEventListener("change", onCustomDateChange);
    el.archiveToDate.addEventListener("change", onCustomDateChange);
    el.archivePaymentFilter.addEventListener("change", () => loadArchivePage(1));
    el.archiveTakenFilter.addEventListener("change", () => loadArchivePage(1));

    let archiveSearchTimer = null;
    el.archiveSearchInput.addEventListener("input", () => {
      clearTimeout(archiveSearchTimer);
      archiveSearchTimer = setTimeout(() => loadArchivePage(1), 280);
    });

    el.archivePrevBtn.addEventListener("click", () => {
      if (state.archive.page > 1) loadArchivePage(state.archive.page - 1);
    });
    el.archiveNextBtn.addEventListener("click", () => {
      loadArchivePage(state.archive.page + 1);
    });
    el.archiveEmailBtn.addEventListener("click", () => {
      requestEmailConfirmation(state.archive.orders, `ARCHIVE ORDERS (PAGE ${state.archive.page})`);
    });
    el.archivePrintBtn.addEventListener("click", () => {
      if (state.archive.orders.length === 0) {
        showToast("No orders on this page to print!");
        return;
      }
      openReceiptForPrint(
        buildOrdersEmailReport(state.archive.orders, `ARCHIVE ORDERS (PAGE ${state.archive.page})`)
      );
    });
    el.archiveCsvBtn.addEventListener("click", exportAllArchiveMatchesCsv);
    el.archiveDeleteFilteredBtn.addEventListener("click", () => {
      if (state.archive.totalCount === 0) return;
      requestDeleteWithPassword({ type: "archiveFiltered" });
    });

    el.storageAlertOpenArchiveBtn.addEventListener("click", openArchiveModal);
    el.storageAlertDismissBtn.addEventListener("click", () => {
      state.storageAlertDismissed = true;
      el.storageAlertBanner.classList.add("hidden");
    });

    el.salesSummaryGrid.addEventListener("click", (e) => {
      const eyeBtn = e.target.closest("[data-toggle-stat]");
      if (eyeBtn) {
        const key = eyeBtn.dataset.toggleStat;
        const isRevealed = Boolean(state.revealedStats[key]);
        if (state.loggedRole !== "admin" && !isRevealed) {
          openStatPasswordModal(key);
          return;
        }
        state.revealedStats[key] = !isRevealed;
        renderHistoryModalContent();
        return;
      }
      const card = e.target.closest("[data-history-filter]");
      if (!card) return;
      state.historyFilter = card.dataset.historyFilter;
      renderHistoryModalContent();
    });

    el.salesSummaryGrid.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      if (e.target.closest("[data-toggle-stat]")) return;
      const card = e.target.closest("[data-history-filter]");
      if (!card) return;
      e.preventDefault();
      state.historyFilter = card.dataset.historyFilter;
      renderHistoryModalContent();
    });

    el.confirmDeleteBtn.addEventListener("click", executeConfirmedDelete);
    el.deletePasswordInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") executeConfirmedDelete();
    });
    el.confirmStatPasswordBtn.addEventListener("click", submitStatPassword);
    el.statPasswordInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") submitStatPassword();
    });
    el.confirmCancelBtn.addEventListener("click", () => {
      if (!state.pendingCancelTarget) return;
      const { id, orderNumber } = state.pendingCancelTarget;
      state.pendingCancelTarget = null;
      el.confirmCancelModal.classList.add("hidden");
      const order = findOrderEverywhere(id, orderNumber);
      applyOrderCancelOrRestore(order, false);
    });

    el.confirmEmailBtn.addEventListener("click", () => {
      if (!state.pendingEmailPayload) return;
      const { ordersList, titleLabel } = state.pendingEmailPayload;
      state.pendingEmailPayload = null;
      el.confirmEmailModal.classList.add("hidden");
      triggerEmailOrders(ordersList, titleLabel);
    });

    el.detailPrintBtn.addEventListener("click", () => {
      if (!state.activeDetailOrder) return;
      openReceiptForPrint(formatBillText(state.activeDetailOrder), state.activeDetailOrder, false);
    });
    el.detailCopyBtn.addEventListener("click", () => {
      if (!state.activeDetailOrder) return;
      copyToClipboard(formatBillText(state.activeDetailOrder));
    });

    // Settings
    el.settingsBtn.addEventListener("click", openSettingsModal);
    el.saveSettingsBtn.addEventListener("click", saveSettingsAndPrices);
    el.testEmailBtn.addEventListener("click", async () => {
      const key = el.web3formsKeySetting.value.trim();
      const email = el.ownerEmailSetting.value.trim();
      if (!key) {
        showToast("Please paste your Web3Forms Access Key first!");
        return;
      }
      el.testEmailBtn.disabled = true;
      el.testEmailBtn.textContent = "Sending...";
      try {
        const payload = {
          access_key: key,
          subject: `${el.shopNameSetting.value.trim() || "Cravory Cafe"} - Test Email Working!`,
          from_name: el.shopNameSetting.value.trim() || "Cravory Cafe POS",
          message: `Hello! Your Cravory Cafe 1-click email setup is working properly.\nTested at: ${formatTimestamp(new Date())}`
        };
        if (email) payload.email = email;
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok && data.success) {
          showToast("✅ Test email sent! Check your inbox.");
        } else {
          throw new Error(data.message || "Web3Forms rejected key");
        }
      } catch (err) {
        showToast(`Test failed: ${err.message}`);
      } finally {
        el.testEmailBtn.disabled = false;
        el.testEmailBtn.textContent = "📧 Test Email";
      }
    });
    el.resetMenuBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEYS.MENU_OVERRIDES);
      state.menu = buildMenuWithOverrides();
      renderMenuEditor();
      renderMenu();
      showToast("Menu prices reset to default");
      sendOrQueueDbAction({ action: "saveConfig", menuOverrides: {} }).catch(() => {});
    });

    if (el.dbStatusBadge) {
      el.dbStatusBadge.addEventListener("click", () => {
        syncFromDatabase(false);
      });
    }

    window.addEventListener("online", () => {
      updateDbBadge();
      showToast("📶 Wi-Fi connected — syncing offline data...");
      syncFromDatabase(true);
    });

    window.addEventListener("offline", () => {
      state.dbConnected = false;
      updateDbBadge();
      showToast("📶 Wi-Fi disconnected — Offline Mode active, orders will sync later.");
    });

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && navigator.onLine && state.offlineQueue.length > 0) {
        syncFromDatabase(true);
      }
    });

    setInterval(() => {
      if (navigator.onLine && state.offlineQueue.length > 0 && !state.isSyncingQueue) {
        syncFromDatabase(true);
      }
    }, 15000);

    // Close modal buttons & backdrop clicks
    const resetModalCloseState = (targetId) => {
      if (targetId === "statPasswordModal") {
        state.pendingStatRevealKey = null;
      } else if (targetId === "historyModal") {
        state.revealedStats = { sales: false, cash: false, upi: false };
        state.pendingStatRevealKey = null;
      }
    };

    document.querySelectorAll(".close-modal").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.dataset.close;
        document.getElementById(targetId).classList.add("hidden");
        resetModalCloseState(targetId);
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop && backdrop.id !== "loginModal") {
          backdrop.classList.add("hidden");
          resetModalCloseState(backdrop.id);
        }
      });
    });
  }

  init();
})();
