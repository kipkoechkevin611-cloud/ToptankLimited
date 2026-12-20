import fs from 'fs';
import path from 'path';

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
  createdAt: number;
}

const ORDERS_FILE = path.join(process.cwd(), 'data', 'orders.json');
const ORDER_TTL = 30 * 24 * 60 * 60 * 1000; // 30 days in milliseconds

// Ensure data directory exists
function ensureDataDirectory() {
  const dataDir = path.dirname(ORDERS_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  
  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify({}));
  }
}

function loadOrders(): Record<string, StoredOrder> {
  try {
    ensureDataDirectory();
    const data = fs.readFileSync(ORDERS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('[ORDER STORAGE] Error loading orders:', error);
    return {};
  }
}

function saveOrders(orders: Record<string, StoredOrder>): void {
  try {
    ensureDataDirectory();
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
  } catch (error) {
    console.error('[ORDER STORAGE] Error saving orders:', error);
  }
}

export function saveOrder(order: Omit<StoredOrder, 'createdAt'>): void {
  const orders = loadOrders();
  orders[order.orderNumber] = {
    ...order,
    createdAt: Date.now(),
  } as StoredOrder;
  saveOrders(orders);
  console.log('[ORDER STORAGE] Order saved:', order.orderNumber);
}

export function getOrder(orderNumber: string): StoredOrder | null {
  const orders = loadOrders();
  const order = orders[orderNumber];
  
  if (!order) {
    console.log('[ORDER STORAGE] Order not found:', orderNumber);
    return null;
  }

  // Check if order has expired
  const age = Date.now() - order.createdAt;
  if (age > ORDER_TTL) {
    console.log('[ORDER STORAGE] Order expired, removing:', orderNumber);
    delete orders[orderNumber];
    saveOrders(orders);
    return null;
  }

  console.log('[ORDER STORAGE] Order retrieved:', orderNumber);
  return order;
}

export function cleanupOldOrders(): void {
  const orders = loadOrders();
  const now = Date.now();
  let cleaned = 0;
  
  for (const [orderNumber, order] of Object.entries(orders)) {
    const age = now - order.createdAt;
    if (age > ORDER_TTL) {
      delete orders[orderNumber];
      cleaned++;
    }
  }
  
  if (cleaned > 0) {
    saveOrders(orders);
    console.log(`[ORDER STORAGE] Cleaned up ${cleaned} expired orders`);
  }
}

// Run cleanup periodically (every hour)
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupOldOrders, 60 * 60 * 1000);
}
