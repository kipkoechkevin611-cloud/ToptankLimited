import { NextRequest, NextResponse } from 'next/server';
import { generateInvoicePDF, InvoiceData } from '@/lib/invoice';
import { getOrder } from '@/lib/order-storage';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await params;
    
    console.log('[API INVOICE] Generating invoice for order:', orderNumber);
    
    // Retrieve order from storage
    const order = getOrder(orderNumber);
    
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found or has expired' },
        { status: 404 }
      );
    }
    
    // Generate invoice PDF from stored order data
    const invoiceData: InvoiceData = {
      invoiceNumber: order.invoiceNumber,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerEmail: order.customerEmail,
      county: order.county,
      town: order.town,
      deliveryAddress: order.deliveryAddress,
      additionalInstructions: order.additionalInstructions,
      items: order.items,
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      totalAmount: order.totalAmount,
      orderDate: order.orderDate,
    };
    
    const pdfBytes = generateInvoicePDF(invoiceData);
    
    console.log('[API INVOICE] Invoice generated successfully:', order.invoiceNumber);
    
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=TopTank-Invoice-${order.orderNumber}.pdf`,
      },
    });
  } catch (error) {
    console.error('[API INVOICE] Error generating invoice:', error);
    return NextResponse.json(
      { error: 'Failed to generate invoice' },
      { status: 500 }
    );
  }
}
