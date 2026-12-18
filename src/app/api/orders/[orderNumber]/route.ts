import { NextRequest, NextResponse } from 'next/server';
import { getOrder } from '@/lib/order-storage';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await params;
    
    console.log('[API ORDERS] Retrieving order:', orderNumber);
    
    const order = getOrder(orderNumber);
    
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found or has expired' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(order);
  } catch (error) {
    console.error('[API ORDERS] Error retrieving order:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve order' },
      { status: 500 }
    );
  }
}
