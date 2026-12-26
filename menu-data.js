// Cravory Cafe - Complete Menu Data
// Prices are in INR (₹). Items with `sizes` support Regular & Large.
// Items with `variants` support flavor selection, and `addons` allow optional extras.

window.CRAVORY_CONFIG = {
  shopName: "CRAVORY CAFE",
  whatsappNumber: "918851185643", // Country code + 8851185643
  displayPhone: "8851185643",
  currency: "₹"
};

window.CRAVORY_CATEGORIES = [
  { id: "all", name: "All Items", group: "All", icon: "🍽️" },
  { id: "boba", name: "Boba & Bubble Tea", group: "Beverages", icon: "🧋" },
  { id: "cold-coffee", name: "Cold Coffee", group: "Coffee", icon: "🧊" },
  { id: "hot-coffee", name: "Hot Coffee", group: "Coffee", icon: "☕" },
  { id: "hot-chocolate", name: "Hot Chocolate", group: "Coffee", icon: "🍫" },
  { id: "mojitos", name: "Mojitos", group: "Beverages", icon: "🍋" },
  { id: "coolers", name: "Coolers", group: "Beverages", icon: "🧊" },
  { id: "exotic-shake", name: "Exotic Shakes", group: "Shakes", icon: "🥤" },
  { id: "classic-shake", name: "Classic Shakes", group: "Shakes", icon: "🥛" },
  { id: "sandwich", name: "Sandwich", group: "Food", icon: "🥪" },
  { id: "wraps", name: "Wraps", group: "Food", icon: "🌯" },
  { id: "pizza", name: "Pizza", group: "Food", icon: "🍕" },
  { id: "burger", name: "Burger", group: "Food", icon: "🍔" },
  { id: "fries", name: "Fries", group: "Food", icon: "🍟" },
  { id: "breads", name: "Breads & Nachos", group: "Food", icon: "🥖" },
  { id: "pasta", name: "Pasta", group: "Food", icon: "🍝" },
  { id: "maggie", name: "Maggie", group: "Food", icon: "🍜" },
  { id: "desserts", name: "Desserts", group: "Desserts", icon: "🧇" }
];

window.DEFAULT_MENU_ITEMS = [
  // BOBA AND BUBBLE TEA
  { id: "boba-1", category: "boba", name: "Natty Taro", sizes: { Regular: 189, Large: 219 } },
  { id: "boba-2", category: "boba", name: "Blueberry Dream Taro", sizes: { Regular: 219, Large: 240 } },
  { id: "boba-3", category: "boba", name: "Doke Tiramisu", sizes: { Regular: 170, Large: 220 } },
  { id: "boba-4", category: "boba", name: "Magical Mango", sizes: { Regular: 179, Large: 210 } },
  { id: "boba-5", category: "boba", name: "Tiger Brown Sugar", sizes: { Regular: 169, Large: 200 } },
  { id: "boba-6", category: "boba", name: "Caramel Lotus Biscoff", sizes: { Regular: 179, Large: 210 } },
  { id: "boba-7", category: "boba", name: "Chocolate Brown", sizes: { Regular: 179, Large: 210 } },
  { id: "boba-8", category: "boba", name: "Hazelnut Coffee (Boba)", sizes: { Regular: 169, Large: 199 } },
  { id: "boba-9", category: "boba", name: "Strawberry Matcha", sizes: { Regular: 199, Large: 240 } },
  { id: "boba-10", category: "boba", name: "Matcha Royale", sizes: { Regular: 189, Large: 230 } },
  { id: "boba-11", category: "boba", name: "Butterscotch Nutella", sizes: { Regular: 189, Large: 220 } },
  { id: "boba-12", category: "boba", name: "Strawberry Burst", sizes: { Regular: 179, Large: 210 } },
  { id: "boba-13", category: "boba", name: "Cranberry Cooler", sizes: { Regular: 179, Large: 210 } },
  { id: "boba-14", category: "boba", name: "Peach Fizz", sizes: { Regular: 179, Large: 210 } },
  { id: "boba-15", category: "boba", name: "Mango Bomb", sizes: { Regular: 179, Large: 210 } },
  { id: "boba-16", category: "boba", name: "Blueberry Burst", sizes: { Regular: 179, Large: 210 } },
  { id: "boba-17", category: "boba", name: "Double Berry Blast", sizes: { Regular: 179, Large: 230 } },
  { id: "boba-18", category: "boba", name: "Triple Berry Blast", sizes: { Regular: 179, Large: 240 } },
  { id: "boba-19", category: "boba", name: "Blue Pea Tea", sizes: { Regular: 179, Large: 210 } },
  { id: "boba-20", category: "boba", name: "Peach Hibiscus Tea", sizes: { Regular: 179, Large: 210 } },

  // COFFEE - COLD
  { id: "cc-1", category: "cold-coffee", name: "Classic Frappe", sizes: { Regular: 90, Large: 130 } },
  { id: "cc-2", category: "cold-coffee", name: "Iced Americano", sizes: { Regular: 90, Large: 130 } },
  { id: "cc-3", category: "cold-coffee", name: "Iced Latte", sizes: { Regular: 90, Large: 130 } },
  { id: "cc-4", category: "cold-coffee", name: "Iced Vietnamese", sizes: { Regular: 120, Large: 150 } },
  { id: "cc-5", category: "cold-coffee", name: "Hazelnut Frappe", sizes: { Regular: 120, Large: 150 } },
  { id: "cc-6", category: "cold-coffee", name: "Irish Frappe", sizes: { Regular: 120, Large: 150 } },
  { id: "cc-7", category: "cold-coffee", name: "Caramel Frappe", sizes: { Regular: 120, Large: 150 } },
  { id: "cc-8", category: "cold-coffee", name: "Brownie Frappe", sizes: { Regular: 130, Large: 170 } },
  { id: "cc-9", category: "cold-coffee", name: "Nutella Frappe", sizes: { Regular: 140, Large: 180 } },
  { id: "cc-10", category: "cold-coffee", name: "Iced Mocha", sizes: { Regular: 120, Large: 150 } },

  // COFFEE - HOT
  { id: "hc-1", category: "hot-coffee", name: "Cappucino", price: 70 },
  { id: "hc-2", category: "hot-coffee", name: "Black Coffee", price: 70 },
  { id: "hc-3", category: "hot-coffee", name: "Mocha", price: 90 },
  { id: "hc-4", category: "hot-coffee", name: "Hazelnut Coffee", price: 110 },
  { id: "hc-5", category: "hot-coffee", name: "Irish Coffee", price: 110 },
  { id: "hc-6", category: "hot-coffee", name: "Caramel Coffee", price: 110 },

  // HOT CHOCOLATE
  { id: "hch-1", category: "hot-chocolate", name: "Classic Hot Chocolate", price: 100 },
  { id: "hch-2", category: "hot-chocolate", name: "Belgian Hot Chocolate", price: 140 },

  // MOJITOS
  { id: "moj-1", category: "mojitos", name: "Virgin Mojito", price: 90 },
  { id: "moj-2", category: "mojitos", name: "Watermelon Mojito", price: 100 },
  { id: "moj-3", category: "mojitos", name: "Blueberry Mojito", price: 100 },
  { id: "moj-4", category: "mojitos", name: "Black Current Mojito", price: 100 },
  { id: "moj-5", category: "mojitos", name: "Kiwi Mojito", price: 100 },
  { id: "moj-6", category: "mojitos", name: "Peach Mojito", price: 100 },
  { id: "moj-7", category: "mojitos", name: "Green Apple Mojito", price: 100 },
  { id: "moj-8", category: "mojitos", name: "Orange Mojito", price: 100 },
  { id: "moj-9", category: "mojitos", name: "Passion Fruit Mojito", price: 100 },
  { id: "moj-10", category: "mojitos", name: "Strawberry Mojito", price: 100 },

  // COOLERS
  { id: "col-1", category: "coolers", name: "Lemon Iced Tea", sizes: { Regular: 60, Large: 80 } },
  { id: "col-2", category: "coolers", name: "Peach Iced Tea", sizes: { Regular: 60, Large: 80 } },
  { id: "col-3", category: "coolers", name: "Peach Mint Iced Tea", sizes: { Regular: 60, Large: 80 } },
  { id: "col-4", category: "coolers", name: "Strawberry Iced Tea", sizes: { Regular: 80, Large: 100 } },
  { id: "col-5", category: "coolers", name: "Blueberry Iced Tea", sizes: { Regular: 80, Large: 100 } },
  { id: "col-6", category: "coolers", name: "Blue Lagoon", sizes: { Regular: 80, Large: 100 } },
  { id: "col-7", category: "coolers", name: "Fresh Lime Soda", sizes: { Regular: 70, Large: 90 } },
  { id: "col-8", category: "coolers", name: "Watermelon Iced Tea", sizes: { Regular: 80, Large: 100 } },

  // EXOTIC SHAKES
  { id: "ex-1", category: "exotic-shake", name: "Oreo Shake", sizes: { Regular: 110, Large: 140 } },
  { id: "ex-2", category: "exotic-shake", name: "Kitkat Shake", sizes: { Regular: 110, Large: 140 } },
  { id: "ex-3", category: "exotic-shake", name: "Brownie Cookie Shake", sizes: { Regular: 130, Large: 170 } },
  { id: "ex-4", category: "exotic-shake", name: "Blueberry Shake", sizes: { Regular: 130, Large: 170 } },
  { id: "ex-5", category: "exotic-shake", name: "Ferrero Rocher Shake", sizes: { Regular: 140, Large: 180 } },
  { id: "ex-6", category: "exotic-shake", name: "Nutella Caramel Shake", sizes: { Regular: 140, Large: 180 } },
  { id: "ex-7", category: "exotic-shake", name: "Caramel Crunch Shake", sizes: { Regular: 140, Large: 180 } },
  { id: "ex-8", category: "exotic-shake", name: "Lotus Biscoff Shake", sizes: { Regular: 150, Large: 190 } },

  // CLASSIC SHAKES
  { id: "cl-1", category: "classic-shake", name: "Vanilla Shake", sizes: { Regular: 100, Large: 130 } },
  { id: "cl-2", category: "classic-shake", name: "Chocolate Shake", sizes: { Regular: 100, Large: 130 } },
  { id: "cl-3", category: "classic-shake", name: "Black Current Shake", sizes: { Regular: 100, Large: 130 } },
  { id: "cl-4", category: "classic-shake", name: "Strawberry Shake", sizes: { Regular: 100, Large: 130 } },
  { id: "cl-5", category: "classic-shake", name: "Pineapple Shake", sizes: { Regular: 100, Large: 130 } },
  { id: "cl-6", category: "classic-shake", name: "Butterscotch Shake", sizes: { Regular: 100, Large: 130 } },

  // SANDWICH
  { id: "sw-1", category: "sandwich", name: "Veg Grilled Sandwich", price: 140 },
  { id: "sw-2", category: "sandwich", name: "Corn & Cheese Grilled", price: 140 },
  { id: "sw-3", category: "sandwich", name: "Aloo Tikki & Cheese Grill", price: 150 },
  { id: "sw-4", category: "sandwich", name: "Paneer Makhani Grill", price: 170 },

  // WRAPS
  {
    id: "wr-1",
    category: "wraps",
    name: "Veggie Wrap",
    price: 140,
    allowQuickBase: true,
    variantTitle: "Choose Your Tortilla Wrap",
    variants: [
      { name: "Classic Tortilla", price: 0 },
      { name: "Spinach Wrap", price: 40 },
      { name: "Multigrain Wrap", price: 40 },
      { name: "Beetroot Wrap", price: 40 }
    ]
  },
  {
    id: "wr-2",
    category: "wraps",
    name: "Aloo Wrap",
    price: 170,
    allowQuickBase: true,
    variantTitle: "Choose Your Tortilla Wrap",
    variants: [
      { name: "Classic Tortilla", price: 0 },
      { name: "Spinach Wrap", price: 40 },
      { name: "Multigrain Wrap", price: 40 },
      { name: "Beetroot Wrap", price: 40 }
    ]
  },
  {
    id: "wr-3",
    category: "wraps",
    name: "Paneer Wrap",
    price: 190,
    allowQuickBase: true,
    variantTitle: "Choose Your Tortilla Wrap",
    variants: [
      { name: "Classic Tortilla", price: 0 },
      { name: "Spinach Wrap", price: 40 },
      { name: "Multigrain Wrap", price: 40 },
      { name: "Beetroot Wrap", price: 40 }
    ]
  },

  // PIZZA
  { id: "pz-1", category: "pizza", name: "Cheese Pizza", price: 100 },
  { id: "pz-2", category: "pizza", name: "Veg Pizza", price: 110 },
  { id: "pz-3", category: "pizza", name: "Cheese & Corn Pizza", price: 130 },
  { id: "pz-4", category: "pizza", name: "Paneer Makhani Pizza", price: 150 },
  { id: "pz-5", category: "pizza", name: "Farm Fresh Pizza", price: 150 },

  // BURGER
  {
    id: "bg-1",
    category: "burger",
    name: "Veg Burger",
    price: 80,
    addons: [{ name: "Add Cheese Slice", price: 20 }]
  },
  {
    id: "bg-2",
    category: "burger",
    name: "Paneer Burger",
    price: 110,
    addons: [{ name: "Add Cheese Slice", price: 20 }]
  },
  {
    id: "bg-4",
    category: "burger",
    name: "Veg Deluxe Burger",
    price: 180
  },
  {
    id: "bg-5",
    category: "burger",
    name: "Mexican Burger",
    price: 170
  },
  {
    id: "bg-6",
    category: "burger",
    name: "Avocado Veg Burger",
    price: 180
  },
  {
    id: "bg-3",
    category: "burger",
    name: "Extra Cheese Slice (Add-on)",
    price: 20
  },

  // FRIES
  {
    id: "fr-1",
    category: "fries",
    name: "Classic Salted Fries",
    price: 100,
    addons: [{ name: "Extra Dip", price: 10 }]
  },
  {
    id: "fr-2",
    category: "fries",
    name: "Peri-Peri Fries",
    price: 130,
    addons: [{ name: "Extra Dip", price: 10 }]
  },
  {
    id: "fr-3",
    category: "fries",
    name: "Cheesy Fries",
    price: 150,
    addons: [{ name: "Extra Dip", price: 10 }]
  },
  {
    id: "fr-4",
    category: "fries",
    name: "Cheesy Baked Fries",
    price: 200,
    addons: [{ name: "Extra Dip", price: 10 }]
  },
  {
    id: "fr-5",
    category: "fries",
    name: "Extra Dip (Add-on)",
    price: 10
  },

  // BREADS
  { id: "br-1", category: "breads", name: "Cheesy Garlic Bread", price: 100 },
  { id: "br-2", category: "breads", name: "Exotic Garlic Bread", price: 120 },
  { id: "br-3", category: "breads", name: "Cheesy Baked Nachos", price: 120 },

  // PASTA
  { id: "pa-1", category: "pasta", name: "Arrabbiata (Red Sauce)", price: 150 },
  { id: "pa-2", category: "pasta", name: "Alfredo (White Sauce)", price: 170 },
  { id: "pa-3", category: "pasta", name: "Mix Sauce Pasta", price: 180 },
  { id: "pa-4", category: "pasta", name: "Mushroom Cream Pasta", price: 200 },

  // MAGGIE
  { id: "mg-1", category: "maggie", name: "Plain Maggie", price: 60 },
  { id: "mg-2", category: "maggie", name: "Double Masala Maggie", price: 80 },
  { id: "mg-3", category: "maggie", name: "Veggie Maggie", price: 80 },
  { id: "mg-4", category: "maggie", name: "Cheesy Maggie", price: 100 },

  // DESSERTS
  { id: "ds-1", category: "desserts", name: "Hot Brownie", price: 100 },
  { id: "ds-2", category: "desserts", name: "Hot Brownie with Ice Cream", price: 130 },
  { id: "ds-3", category: "desserts", name: "Chocolate Fudge", price: 130 },
  { id: "ds-4", category: "desserts", name: "Brownie Fudge", price: 150 },
  {
    id: "ds-5",
    category: "desserts",
    name: "Waffles",
    price: 139,
    variants: ["Nutella", "Dark Chocolate", "Dark & White Chocolate"],
    addons: [{ name: "Add Ice Cream", price: 40 }]
  },
  {
    id: "ds-6",
    category: "desserts",
    name: "Mini Pancakes",
    price: 119,
    priceNote: "Verify price in Menu Editor",
    variants: ["Nutella", "Nutella & White Chocolate", "Dark Chocolate", "Dark & White Chocolate"],
    addons: [{ name: "Add Ice Cream", price: 40 }]
  }
];
