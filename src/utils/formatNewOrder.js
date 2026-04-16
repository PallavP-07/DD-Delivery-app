export const formatOrder = (order) => {
  const getStatus = () => {
    if (order.delivery_agent?.status === "on_way") return "on_the_way";
    if (order.order_status === "accepted") return "accepted";
    if (order.order_status === "unassigned") return "pending";
    return order.order_status || "unknown";
  };

  const status = getStatus();

  const getStatusMeta = () => {
    switch (status) {
      case "pending":
        return { label: "Pending", color: "orange" };
      case "accepted":
        return { label: "Accepted", color: "blue" };
      case "on_the_way":
        return { label: "On the way", color: "green" };
      default:
        return { label: status, color: "gray" };
    }
  };

  const items =
    order.items?.map((item) => ({
      name: item.name,
      price: Number(item.price),
      quantity: item.quantity,
      totalPrice: Number(item.total_price),
    })) || [];

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  return {
    orderId: String(order.order_id),

    status,
    statusMeta: getStatusMeta(),

    restaurant: {
      name: order.vendor?.name,
      address: order.vendor?.address,
      location: {
        lat: Number(order.vendor?.latitude),
        lng: Number(order.vendor?.longitude),
      },
      phone: order.vendor?.phone,
      image: order.vendor?.image
        ? `https://dd-backend.webiknows.cloud/${order.vendor.image.replace(/\\/g, "/")}`
        : null,
    },

    customer: {
      name: order.customer?.name,
      phone: order.customer?.phone,
      address: [
        order.customer?.building_complex_name,
        order.customer?.landmark,
        order.customer?.pincode,
      ]
        .filter(Boolean)
        .join(", "),
      location: {
        lat: Number(order.customer?.latitude),
        lng: Number(order.customer?.longitude),
      },
      instructions: order.customer?.delivery_instructions || [],
    },

    delivery: order.delivery_agent
      ? {
          agentId: order.delivery_agent.agent_id,
          status: order.delivery_agent.status,
          location: {
            lat: Number(order.delivery_agent.location?.lat),
            lng: Number(order.delivery_agent.location?.lng),
          },
        }
      : null,

    items,

    summary: {
      totalItems,
      itemsTotal: items.reduce((acc, i) => acc + i.totalPrice, 0),
      deliveryFee: Number(order.payment?.delivery_fee || 0),
      grandTotal: Number(order.payment?.total || 0),
    },

    payment: {
      mode: order.payment?.mode,
      status: order.payment?.status,
      isPaid: order.payment?.status === "paid",
    },

    timestamps: {
      createdAt: order.created_at,
      createdAtFormatted: new Date(order.created_at).toLocaleString(),
    },

    raw: order,
  };
};
