export const orders = [
  {
    id: "ORD201",
    status: "pending", // pending | accepted | picked | delivered | cancelled
    createdAt: "2026-04-12T10:30:00Z",

    /* ---------------- PAYMENT ---------------- */
    payment: {
      method: "COD", // COD | ONLINE | WALLET
      status: "pending", // pending | paid
      totalAmount: 450,
      deliveryFee: 40,
      platformFee: 10,
      gst: 20,
      discount: 50,
      finalAmount: 420,
    },

    /* ---------------- DELIVERY EARNING ---------------- */
    earnings: {
      base: 30,
      distance: 20,
      surge: 10,
      tip: 15,
      total: 75, // what rider earns
    },

    /* ---------------- DISTANCE + TIME ---------------- */
    metrics: {
      totalDistance: 4.2,
      totalTime: 22,
    },

    /* ---------------- RESTAURANT ---------------- */
    restaurant: {
      id: "RES101",
      name: "Domino's Pizza",
      address: "Sector 17, Vashi",
      lat: 19.0756,
      lng: 72.9986,
      distance: 1.5,
      time: 6,
      phone: "02212345678",
    },

    /* ---------------- CUSTOMER ---------------- */
    customer: {
      id: "CUS101",
      name: "Rahul Sharma",
      phone: "9876543210",
      address: "Sector 19, Nerul",
      lat: 19.033,
      lng: 73.0297,
      distance: 2.7,
      time: 14,
    },

    /* ---------------- ITEMS ---------------- */
    items: [
      {
        id: "ITEM1",
        name: "Farmhouse Pizza",
        qty: 1,
        price: 299,
      },
      {
        id: "ITEM2",
        name: "Garlic Bread",
        qty: 1,
        price: 99,
      },
    ],

    instructions: "Call before arrival",
  },

  {
    id: "ORD202",
    status: "accepted",
    createdAt: "2026-04-12T10:45:00Z",

    payment: {
      method: "ONLINE",
      status: "paid",
      totalAmount: 320,
      deliveryFee: 35,
      platformFee: 8,
      gst: 15,
      discount: 20,
      finalAmount: 358,
    },

    earnings: {
      base: 25,
      distance: 18,
      surge: 0,
      tip: 10,
      total: 53,
    },

    metrics: {
      totalDistance: 3.5,
      totalTime: 18,
    },

    restaurant: {
      id: "RES102",
      name: "McDonald's",
      address: "Inorbit Mall, Vashi",
      lat: 19.0688,
      lng: 72.9982,
      distance: 1.2,
      time: 5,
      phone: "02287654321",
    },

    customer: {
      id: "CUS102",
      name: "Sneha Patil",
      phone: "9823456781",
      address: "Palm Beach Road, Nerul",
      lat: 19.0345,
      lng: 73.0188,
      distance: 2.3,
      time: 12,
    },

    items: [
      {
        id: "ITEM3",
        name: "McAloo Tikki Burger",
        qty: 2,
        price: 120,
      },
      {
        id: "ITEM4",
        name: "Fries",
        qty: 1,
        price: 80,
      },
    ],

    instructions: "Leave at security gate",
  },

  {
    id: "ORD203",
    status: "picked",
    createdAt: "2026-04-12T11:00:00Z",

    payment: {
      method: "ONLINE",
      status: "paid",
      totalAmount: 250,
      deliveryFee: 30,
      platformFee: 5,
      gst: 12,
      discount: 0,
      finalAmount: 297,
    },

    earnings: {
      base: 20,
      distance: 15,
      surge: 5,
      tip: 0,
      total: 40,
    },

    metrics: {
      totalDistance: 2.8,
      totalTime: 15,
    },

    restaurant: {
      id: "RES103",
      name: "Subway",
      address: "Seawoods Grand Central",
      lat: 19.0222,
      lng: 73.0175,
      distance: 0.8,
      time: 4,
      phone: "02211112222",
    },

    customer: {
      id: "CUS103",
      name: "Amit Verma",
      phone: "9898989898",
      address: "Sector 50, Seawoods",
      lat: 19.015,
      lng: 73.02,
      distance: 2.0,
      time: 9,
    },

    items: [
      {
        id: "ITEM5",
        name: "Veg Sub",
        qty: 1,
        price: 150,
      },
      {
        id: "ITEM6",
        name: "Cold Drink",
        qty: 1,
        price: 50,
      },
    ],

    instructions: "Ring bell twice",
  },

  {
    id: "ORD204",
    status: "pending",
    createdAt: "2026-04-12T11:10:00Z",

    payment: {
      method: "COD",
      status: "pending",
      totalAmount: 600,
      deliveryFee: 50,
      platformFee: 12,
      gst: 25,
      discount: 100,
      finalAmount: 587,
    },

    earnings: {
      base: 40,
      distance: 25,
      surge: 15,
      tip: 20,
      total: 100,
    },

    metrics: {
      totalDistance: 5.5,
      totalTime: 28,
    },

    restaurant: {
      id: "RES104",
      name: "KFC",
      address: "Orion Mall, Panvel",
      lat: 18.9894,
      lng: 73.1175,
      distance: 2.2,
      time: 8,
      phone: "02233334444",
    },

    customer: {
      id: "CUS104",
      name: "Priya Mehta",
      phone: "9765432109",
      address: "New Panvel East",
      lat: 18.9902,
      lng: 73.1277,
      distance: 3.3,
      time: 15,
    },

    items: [
      {
        id: "ITEM7",
        name: "Zinger Burger",
        qty: 2,
        price: 200,
      },
      {
        id: "ITEM8",
        name: "Chicken Bucket",
        qty: 1,
        price: 350,
      },
    ],

    instructions: "Hand over to watchman",
  },

  {
    id: "ORD205",
    status: "delivered",
    createdAt: "2026-04-12T09:50:00Z",

    payment: {
      method: "ONLINE",
      status: "paid",
      totalAmount: 180,
      deliveryFee: 25,
      platformFee: 5,
      gst: 8,
      discount: 10,
      finalAmount: 208,
    },

    earnings: {
      base: 20,
      distance: 10,
      surge: 0,
      tip: 5,
      total: 35,
    },

    metrics: {
      totalDistance: 2.1,
      totalTime: 12,
    },

    restaurant: {
      id: "RES105",
      name: "Starbucks",
      address: "Seawoods Mall",
      lat: 19.0225,
      lng: 73.018,
      distance: 0.9,
      time: 3,
      phone: "02255556666",
    },

    customer: {
      id: "CUS105",
      name: "Karan Gupta",
      phone: "9812345678",
      address: "Sector 44, Nerul",
      lat: 19.0355,
      lng: 73.022,
      distance: 1.2,
      time: 7,
    },

    items: [
      {
        id: "ITEM9",
        name: "Cold Coffee",
        qty: 1,
        price: 120,
      },
      {
        id: "ITEM10",
        name: "Blueberry Muffin",
        qty: 1,
        price: 60,
      },
    ],

    instructions: "Call on arrival",
  },
];
