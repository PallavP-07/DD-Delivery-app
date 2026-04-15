export const formatOrder = (order) => {
  return {
    orderId: String(order.order_id),

    restaurant: {
      name: order.vendor?.name,
      address: order.vendor?.address,
      latitude: order.vendor?.latitude,
      longitude: order.vendor?.longitude,
      phone: order.vendor?.phone,
      image: order.vendor?.image
        ? `https://dd-backend.webiknows.cloud/${order.vendor.image.replace(/\\/g, "/")}`
        : null,
    },

    customer: {
      name: order.customer?.name,
      phone: order.customer?.phone,
      address: `${order.customer?.building_complex_name || ""}, ${
        order.customer?.landmark || ""
      }, ${order.customer?.pincode || ""}`,
      latitude: order.customer?.latitude,
      longitude: order.customer?.longitude,
    },

    items:
      order.items?.map((item) => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        totalPrice: item.total_price,
      })) || [],

    payment: {
      mode: order.payment?.mode,
      status: order.payment?.status,
      totalAmount: order.payment?.total,
      deliveryFee: order.payment?.delivery_fee,
    },

    createdAt: order.created_at,

    // 🔥 IMPORTANT: your internal status
    status: "pending",

    raw: order,
  };
};
