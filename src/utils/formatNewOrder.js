export const formatOrder = (order) => {
  /* ================= SAFE PARSE ================= */

  const toNum = (val) => Number(val || 0);

  /* ================= STATUS ================= */

  const status = order.delivery_order_status || "pending";
  const STATUS_META = {
    pending: { label: "New Order", color: "#FF9800" },
    on_way: { label: "On the Way", color: "#2196F3" },
    picked_up: { label: "Picked Up", color: "#9C27B0" },
    delivered: { label: "Delivered", color: "#4CAF50" },
  };

  const statusMeta = STATUS_META[status] || {
    label: status,
    color: "#9E9E9E",
  };

  /* ================= ITEMS ================= */

  const items =
    order.items?.map((item) => ({
      name: item.name,
      price: toNum(item.price),
      quantity: item.quantity,
      totalPrice: toNum(item.total_price),
    })) || [];

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const itemsTotal = items.reduce((acc, item) => acc + item.totalPrice, 0);

  /* ================= RESTAURANT ================= */

  const restaurant = {
    name: order.vendor?.name || "",
    address: order.vendor?.address || "",
    phone: order.vendor?.phone || "",
    location: {
      lat: toNum(order.vendor?.latitude),
      lng: toNum(order.vendor?.longitude),
    },
    image: order.vendor?.image
      ? `https://dd-backend.webiknows.cloud/${order.vendor.image.replace(/\\/g, "/")}`
      : null,
  };

  /* ================= CUSTOMER ================= */

  const customer = {
    name: order.customer?.name || "",
    phone: order.customer?.phone || "",
    address: [
      order.customer?.building_complex_name,
      order.customer?.landmark,
      order.customer?.pincode,
    ]
      .filter(Boolean)
      .join(", "),
    location: {
      lat: toNum(order.customer?.latitude),
      lng: toNum(order.customer?.longitude),
    },
    instructions: order.customer?.delivery_instructions || [],
  };

  /* ================= SUMMARY ================= */

  const summary = {
    totalItems,
    itemsTotal,
    deliveryFee: toNum(order.payment?.delivery_fee),
    grandTotal: toNum(order.payment?.total),

    // 🔥 UI helpers
    displayTotal: `${toNum(order.payment?.total)}`,
    displayItems: `${totalItems} item${totalItems > 1 ? "s" : ""}`,
  };

  /* ================= PAYMENT ================= */

  const payment = {
    mode: order.payment?.mode,
    status: order.payment?.status,
    label: order.payment?.mode === "cod" ? "Cash on Delivery" : "Online Paid",
  };

  /* ================= TIME ================= */

  const createdAt = order.created_at;

  const timestamps = {
    createdAt,
    createdAtFormatted: new Date(createdAt).toLocaleString(),

    // 🔥 useful later
    createdAtMs: new Date(createdAt).getTime(),
  };

  /* ================= RETURN ================= */

  return {
    dispatchId: order.dispatch_id,
    branchId: Number(order.branch_id),
    orderId: Number(order.order_id),
    status,
    statusMeta,
    restaurant,
    customer,

    delivery: {
      status,
      agentId: order.delivery_agent?.agent_id || null,
    },

    items,
    summary,
    payment,
    timestamps,

    // 🔥 super useful for card
    ui: {
      title: restaurant.name,
      subtitle: customer.address,
      amount: summary.displayTotal,
      itemCount: summary.displayItems,
      statusLabel: statusMeta.label,
    },

    raw: order,
  };
};
