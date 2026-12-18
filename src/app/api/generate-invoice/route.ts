import { NextRequest, NextResponse } from 'next/server';
import { generateInvoicePDF, InvoiceData } from '@/lib/invoice';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const invoiceData: InvoiceData = {
      invoiceNumber: body.invoiceNumber,
      orderNumber: body.orderNumber,
      customerName: body.customerName,
      customerPhone: body.customerPhone,
      customerEmail: body.customerEmail,
      county: body.county,
      town: body.town,
      deliveryAddress: body.deliveryAddress,
      additionalInstructions: body.additionalInstructions || undefined,
      items: body.items || [],
      subtotal: body.subtotal || 0,
      deliveryFee: body.deliveryFee || 0,
      totalAmount: body.totalAmount || 0,
      orderDate: body.orderDate || new Date().toLocaleString('en-KE', {
        timeZone: 'Africa/Nairobi',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    const pdfBytes = generateInvoicePDF(invoiceData);
    
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=Invoice-${invoiceData.invoiceNumber}.pdf`,
      },
    });
  } catch (error) {
    console.error('Error generating invoice:', error);
    return NextResponse.json(
      { error: 'Failed to generate invoice' },
      { status: 500 }
    );
  }
}
