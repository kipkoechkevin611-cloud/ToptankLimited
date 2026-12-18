// Simple in-memory order storage for serverless environment
// In production, this should be replaced with a database

export interface StoredOrder {
  orderNumber: string;
  invoiceNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  town: string;
  county: string;
  totalAmount: number;
  subtotal: number;
  deliveryFee: number;
  orderDate: string;
  additionalInstructions?: string;
  emailStatus?: {
    businessEmailSent: boolean;
    customerEmailSent: boolean;
    businessEmailError?: string;
    customerEmailError?: string;
  };
  items: Array<{
    name: string;
    capacity?: number;
    color?: string;
    price: number;
    quantity: number;
  }>;
  createdAt: number; // timestamp for cleanup
}

// In-memory storage - this will reset on server restart
// For production, use a database (PostgreSQL, MongoDB, etc.)
const orderStorage = new Map<string, StoredOrder>();

// Cleanup orders older than 24 hours to prevent memory leaks
const ORDER_TTL = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

export function saveOrder(order: Omit<StoredOrder, 'createdAt'>): void {
  orderStorage.set(order.orderNumber, {
    ...order,
    createdAt: Date.now(),
  } as StoredOrder);
  console.log('[ORDER STORAGE] Order saved:', order.orderNumber);
}

export function getOrder(orderNumber: string): StoredOrder | null {
  const order = orderStorage.get(orderNumber);
  
  if (!order) {
    console.log('[ORDER STORAGE] Order not found:', orderNumber);
    return null;
  }

  // Check if order has expired
  const age = Date.now() - order.createdAt;
  if (age > ORDER_TTL) {
    console.log('[ORDER STORAGE] Order expired, removing:', orderNumber);
    orderStorage.delete(orderNumber);
    return null;
  }

  console.log('[ORDER STORAGE] Order retrieved:', orderNumber);
  return order;
}

export function cleanupOldOrders(): void {
  const now = Date.now();
  let cleaned = 0;
  
  for (const [orderNumber, order] of orderStorage.entries()) {
    const age = now - order.createdAt;
    if (age > ORDER_TTL) {
      orderStorage.delete(orderNumber);
      cleaned++;
    }
  }
  
  if (cleaned > 0) {
    console.log(`[ORDER STORAGE] Cleaned up ${cleaned} expired orders`);
  }
}

// Run cleanup periodically (every hour)
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupOldOrders, 60 * 60 * 1000);
}
