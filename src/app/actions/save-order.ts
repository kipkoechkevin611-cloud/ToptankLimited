"use server";

import { saveOrder, StoredOrder } from '@/lib/order-storage';

export async function saveOrderAction(orderData: Omit<StoredOrder, 'createdAt'>) {
  console.log('[SAVE ORDER] Server action called');
  console.log('[SAVE ORDER] Order number:', orderData.orderNumber);
  
  try {
    saveOrder(orderData as StoredOrder);
    
    return {
      success: true,
      orderNumber: orderData.orderNumber,
    };
  } catch (error) {
    console.error('[SAVE ORDER] Error saving order:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to save order',
    };
  }
}
