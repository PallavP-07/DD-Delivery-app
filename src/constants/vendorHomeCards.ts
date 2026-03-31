export const vendorCards = [
  /* ================= 🍽 RESTAURANT (1) ================= */
  {
    vendorType: 1,
    label: "add_item",
    icon: { lib: "MaterialIcons", name: "menu-book" },
    route: "/(stack)/addNewItem",
  },
  {
    vendorType: 1,
    label: "edit_items",
    icon: { lib: "Ionicons", name: "fast-food" },
    route: "/(stack)/edit-item",
  },
  {
    vendorType: 1,
    label: "manage_categories",
    icon: { lib: "MaterialCommunityIcons", name: "shape-outline" },
    route: "/(stack)/edit-category",
  },
  {
    vendorType: 1,
    label: "highlight_items",
    icon: { lib: "FontAwesome6", name: "ranking-star" },
    route: "/(stack)/highligh-items",
  },
  {
    vendorType: 1,
    label: "dine_in_setup",
    icon: { lib: "MaterialCommunityIcons", name: "silverware-fork-knife" },
    route: "/(stack)/dine-in-setup",
  },
  {
    vendorType: 1,
    label: "manage_dine_in",
    icon: { lib: "MaterialCommunityIcons", name: "table-chair" },
    route: "/(stack)/dining-request",
  },

  /* ================= 🥗 TIFFIN (2) ================= */
  {
    vendorType: 2,
    label: "add_meal",
    icon: { lib: "MaterialIcons", name: "add-box" },
    route: "/(stack)/addNewItem",
  },
  {
    vendorType: 2,
    label: "edit_meals",
    icon: { lib: "Ionicons", name: "fast-food-outline" },
    route: "/(stack)/edit-item",
  },
  {
    vendorType: 2,
    label: "manage_categories",
    icon: { lib: "MaterialCommunityIcons", name: "shape-outline" },
    route: "/(stack)/edit-category",
  },
  {
    vendorType: 2,
    label: "add_tiffin_plan",
    icon: { lib: "MaterialCommunityIcons", name: "clipboard-plus-outline" },
    route: "/(stack)/tiffin-menus/create-dish",
  },
  {
    vendorType: 2,
    label: "manage_tiffin_plans",
    icon: { lib: "MaterialCommunityIcons", name: "clipboard-list-outline" },
    route: "/(stack)/tiffin-menus/manage-dish",
  },

  /* ================= 🍱 CATERING (3) ================= */
  {
    vendorType: 3,
    label: "add_item",
    icon: { lib: "MaterialIcons", name: "menu-book" },
    route: "/(stack)/addNewItem",
  },
  {
    vendorType: 3,
    label: "edit_items",
    icon: { lib: "Ionicons", name: "fast-food" },
    route: "/(stack)/edit-item",
  },
  {
    vendorType: 3,
    label: "manage_categories",
    icon: { lib: "MaterialCommunityIcons", name: "shape-outline" },
    route: "/(stack)/edit-category",
  },

  {
    vendorType: 3,
    label: "create_dish",
    icon: { lib: "MaterialCommunityIcons", name: "file-document-edit-outline" },
    route: "/(stack)/catering-menus/create-dish",
  },
  {
    vendorType: 3,
    label: "manage_dishes",
    icon: { lib: "MaterialCommunityIcons", name: "food" },
    route: "/(stack)/catering-menus/manage-dish",
  },
  {
    vendorType: 3,
    label: "manage_catering_menu",
    icon: { lib: "MaterialCommunityIcons", name: "silverware-variant" },
    route: "/(stack)/catering-menus/manage-catering-menu",
  },

  /* ================= 👨‍🍳 HOME CHEF (4) ================= */
  {
    vendorType: 4,
    label: "add_dish",
    icon: { lib: "MaterialCommunityIcons", name: "chef-hat" },
    route: "/(stack)/add-dish",
  },
  {
    vendorType: 4,
    label: "manage_dishes",
    icon: { lib: "MaterialCommunityIcons", name: "food" },
    route: "/(stack)/availability",
  },
  {
    vendorType: 4,
    label: "availability",
    icon: { lib: "MaterialCommunityIcons", name: "clock-outline" },
    route: "/(stack)/availability",
  },
];
