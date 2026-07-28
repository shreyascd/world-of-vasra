export const orders = [
  {
    id: 'ORD-2026-001', userId: 1, status: 'delivered',
    items: [
      { productId: 1, title: 'Classic White Tee', size: 'M', color: '#FFFFFF', qty: 2, price: 29.99, image: 'https://placehold.co/90x110/1c1c1c/C9A441?text=Tee' },
      { productId: 7, title: 'Leather Belt', size: 'M', color: '#3B2518', qty: 1, price: 39.99, image: 'https://placehold.co/90x110/1c1c1c/C9A441?text=Belt' }
    ],
    subtotal: 99.97, shipping: 0, tax: 17.99, total: 117.96,
    address: { name: 'John Doe', line1: '123 Vasra St', city: 'Mumbai', state: 'Maharashtra', pin: '400001' },
    createdAt: '2026-04-10T14:30:00', deliveredAt: '2026-04-15T16:00:00',
    tracking: { carrier: 'Delhivery', number: 'DL2026040112345' },
    timeline: [
      { status: 'placed', date: '2026-04-10T14:30:00', note: 'Order placed successfully' },
      { status: 'confirmed', date: '2026-04-10T14:32:00', note: 'Order confirmed' },
      { status: 'shipped', date: '2026-04-12T09:00:00', note: 'Shipped via Delhivery' },
      { status: 'delivered', date: '2026-04-15T16:00:00', note: 'Delivered' }
    ]
  },
  {
    id: 'ORD-2026-002', userId: 1, status: 'shipped',
    items: [
      { productId: 6, title: 'Cashmere Sweater', size: 'L', color: '#2C2C2C', qty: 1, price: 99.99, image: 'https://placehold.co/90x110/1c1c1c/C9A441?text=Sweater' }
    ],
    subtotal: 99.99, shipping: 5.99, tax: 18.00, total: 123.98,
    address: { name: 'John Doe', line1: '123 Vasra St', city: 'Mumbai', state: 'Maharashtra', pin: '400001' },
    createdAt: '2026-04-14T10:15:00', deliveredAt: null,
    tracking: { carrier: 'BlueDart', number: 'BD2026041498765' },
    timeline: [
      { status: 'placed', date: '2026-04-14T10:15:00', note: 'Order placed' },
      { status: 'confirmed', date: '2026-04-14T10:17:00', note: 'Order confirmed' },
      { status: 'shipped', date: '2026-04-16T08:00:00', note: 'Shipped via BlueDart' }
    ]
  },
  {
    id: 'ORD-2026-003', userId: 2, status: 'pending',
    items: [
      { productId: 3, title: 'Summer Dress', size: 'S', color: '#E8D5B7', qty: 1, price: 49.99, image: 'https://placehold.co/90x110/1c1c1c/C9A441?text=Dress' },
      { productId: 4, title: 'Silk Blouse', size: 'M', color: '#F5E6D3', qty: 1, price: 79.99, image: 'https://placehold.co/90x110/1c1c1c/C9A441?text=Blouse' }
    ],
    subtotal: 129.98, shipping: 0, tax: 23.40, total: 153.38,
    address: { name: 'Jane Smith', line1: '456 Fashion Ave', city: 'Delhi', state: 'Delhi', pin: '110001' },
    createdAt: '2026-04-17T09:45:00', deliveredAt: null,
    tracking: null,
    timeline: [
      { status: 'placed', date: '2026-04-17T09:45:00', note: 'Order placed' }
    ]
  },
  {
    id: 'ORD-2026-004', userId: 3, status: 'cancelled',
    items: [
      { productId: 10, title: 'Linen Blazer', size: 'M', color: '#D4C3A5', qty: 1, price: 119.99, image: 'https://placehold.co/90x110/1c1c1c/C9A441?text=Blazer' }
    ],
    subtotal: 119.99, shipping: 5.99, tax: 21.60, total: 147.58,
    address: { name: 'Alex Johnson', line1: '789 Style Blvd', city: 'Bangalore', state: 'Karnataka', pin: '560001' },
    createdAt: '2026-04-08T18:20:00', deliveredAt: null,
    tracking: null,
    timeline: [
      { status: 'placed', date: '2026-04-08T18:20:00', note: 'Order placed' },
      { status: 'cancelled', date: '2026-04-09T10:00:00', note: 'Cancelled by customer' }
    ]
  },
  {
    id: 'ORD-2026-005', userId: 2, status: 'confirmed',
    items: [
      { productId: 11, title: 'Gold Chain Necklace', size: 'One Size', color: '#C9A441', qty: 2, price: 34.99, image: 'https://placehold.co/90x110/1c1c1c/C9A441?text=Necklace' }
    ],
    subtotal: 69.98, shipping: 5.99, tax: 12.60, total: 88.57,
    address: { name: 'Jane Smith', line1: '456 Fashion Ave', city: 'Delhi', state: 'Delhi', pin: '110001' },
    createdAt: '2026-04-17T11:00:00', deliveredAt: null,
    tracking: null,
    timeline: [
      { status: 'placed', date: '2026-04-17T11:00:00', note: 'Order placed' },
      { status: 'confirmed', date: '2026-04-17T11:02:00', note: 'Order confirmed' }
    ]
  }
];

export const getOrdersByUser = (userId) => orders.filter(o => o.userId === userId);
export const getOrderById = (id) => orders.find(o => o.id === id);
