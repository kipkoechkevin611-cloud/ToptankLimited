import jsPDF from 'jspdf';

export interface InvoiceData {
  invoiceNumber: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  county: string;
  town: string;
  deliveryAddress: string;
  additionalInstructions?: string;
  items: Array<{
    name: string;
    capacity?: number;
    color?: string;
    price: number;
    quantity: number;
  }>;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  orderDate: string;
}

export function generateInvoicePDF(data: InvoiceData): Uint8Array {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // TopTank branding colors
  const primaryColor = [6, 59, 120] as [number, number, number];
  const secondaryColor = [244, 244, 244] as [number, number, number];
  const accentColor = [245, 247, 250] as [number, number, number];
  
  let yPosition = 20;
  
  // Header Bar
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 45, 'F');
  
  // Company Name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('TopTank Kenya', 20, yPosition + 10);
  
  // Invoice Title
  doc.setFontSize(12);
  doc.text('TAX INVOICE', pageWidth - 20, yPosition + 10, { align: 'right' });
  
  yPosition += 30;
  
  // Invoice Number and Date Section
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(20, yPosition - 5, pageWidth - 40, 30, 'F');
  
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Invoice Number:', 25, yPosition + 5);
  doc.setFont('helvetica', 'normal');
  doc.text(data.invoiceNumber, 80, yPosition + 5);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Order Reference:', 25, yPosition + 15);
  doc.setFont('helvetica', 'normal');
  doc.text(data.orderNumber, 90, yPosition + 15);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Date:', 150, yPosition + 5);
  doc.text(data.orderDate, 170, yPosition + 5);
  
  yPosition += 45;
  
  // Company Info Section
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(20, yPosition - 5, pageWidth - 40, 40, 'F');
  
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('From:', 25, yPosition + 5);
  
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('TopTank Kenya', 25, yPosition + 12);
  doc.text('Email: toptank662@gmail.com', 25, yPosition + 18);
  doc.text('Phone: +254 731 162 624', 25, yPosition + 24);
  doc.text('Website: www.toptanktanks.com', 25, yPosition + 30);
  
  yPosition += 50;
  
  // Customer Info Section
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(20, yPosition - 5, pageWidth - 40, 45, 'F');
  
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', 25, yPosition + 5);
  
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(data.customerName, 25, yPosition + 12);
  doc.text(data.customerEmail, 25, yPosition + 18);
  doc.text(data.customerPhone, 25, yPosition + 24);
  doc.text(`${data.deliveryAddress}, ${data.town}`, 25, yPosition + 30);
  doc.text(data.county, 25, yPosition + 36);
  
  yPosition += 55;
  
  // Order Items Table Header
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(20, yPosition - 5, pageWidth - 40, 12, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Item Description', 25, yPosition);
  doc.text('Quantity', 130, yPosition);
  doc.text('Unit Price (KES)', 165, yPosition);
  doc.text('Total (KES)', pageWidth - 25, yPosition, { align: 'right' });
  yPosition += 10;
  
  // Order Items
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  
  data.items.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;
    const itemName = item.name + (item.capacity ? ` (${item.capacity.toLocaleString()}L)` : '') + (item.color ? ` - ${item.color}` : '');
    
    // Alternate row background
    if (index % 2 === 0) {
      doc.setFillColor(250, 250, 250);
      doc.rect(20, yPosition - 4, pageWidth - 40, 8, 'F');
    }
    
    doc.text(itemName.substring(0, 90), 25, yPosition);
    doc.text(item.quantity.toString(), 130, yPosition);
    doc.text(`KSh ${item.price.toLocaleString()}`, 165, yPosition);
    doc.text(`KSh ${itemTotal.toLocaleString()}`, pageWidth - 25, yPosition, { align: 'right' });
    yPosition += 8;
  });
  
  yPosition += 15;
  
  // Totals Section
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(120, yPosition - 5, pageWidth - 140, 50, 'F');
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  doc.text('Subtotal:', 125, yPosition + 5);
  doc.text(`KSh ${data.subtotal.toLocaleString()}`, pageWidth - 25, yPosition + 5, { align: 'right' });
  
  doc.text('Delivery Fee:', 125, yPosition + 12);
  doc.text(data.deliveryFee === 0 ? 'FREE' : `KSh ${data.deliveryFee.toLocaleString()}`, pageWidth - 25, yPosition + 12, { align: 'right' });
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('Grand Total:', 125, yPosition + 22);
  doc.text(`KSh ${data.totalAmount.toLocaleString()}`, pageWidth - 25, yPosition + 22, { align: 'right' });
  
  yPosition += 40;
  
  // Payment Information Section
  doc.setFillColor(254, 243, 199);
  doc.rect(20, yPosition - 5, pageWidth - 40, 55, 'F');
  doc.setTextColor(146, 64, 14);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('PAYMENT INFORMATION', 25, yPosition + 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Your order has been successfully received and is currently awaiting payment confirmation.', 25, yPosition + 12);
  doc.text('Our TopTank support team will contact you using the phone number provided during checkout', 25, yPosition + 18);
  doc.text('and share the available payment methods and official payment instructions.', 25, yPosition + 24);
  doc.text('Please wait for communication from our support team before making payment.', 25, yPosition + 30);
  doc.text('Payment methods and payment instructions will be provided directly by the support team.', 25, yPosition + 36);
  
  yPosition += 45;
  
  // Order Status
  doc.setFillColor(254, 243, 199);
  doc.rect(20, yPosition - 5, pageWidth - 40, 25, 'F');
  doc.setTextColor(146, 64, 14);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Order Status: PENDING PAYMENT', 25, yPosition + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('An order will remain pending payment until the required payment has been received and verified by TopTank.', 25, yPosition + 14);
  
  yPosition += 30;
  
  // Terms and Conditions Section
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(20, yPosition - 5, pageWidth - 40, 120, 'F');
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('TERMS AND CONDITIONS', 25, yPosition + 5);
  
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  
  const terms = [
    'Order Confirmation: This invoice acknowledges receipt of the customer\'s order. It does not, by itself, confirm that payment has been received.',
    'Payment Instructions: Available payment methods and official payment instructions will be communicated directly by the TopTank support team.',
    'Payment Verification: An order will remain pending payment until the required payment has been received and verified by TopTank.',
    'Product Availability: Product availability and fulfilment arrangements are subject to confirmation by the TopTank team.',
    'Delivery Arrangements: Delivery timelines, locations and applicable charges will be confirmed by the support team.',
    'Order Changes: Any changes or cancellations should be communicated to TopTank support as soon as possible.',
    'Proof of Payment: Customers should retain their payment confirmation and order reference for follow-up.',
    'Customer Support: Customers should use the official TopTank contact details displayed on this invoice for order enquiries.',
  ];
  
  terms.forEach((term, index) => {
    doc.text(`${index + 1}. ${term}`, 25, yPosition + 5);
    yPosition += 12;
  });
  
  yPosition += 15;
  
  // Contact Footer
  doc.setDrawColor(200, 200, 200);
  doc.line(20, yPosition, pageWidth - 20, yPosition);
  yPosition += 10;
  
  doc.setFontSize(9);
  doc.setTextColor(60, 60, 60);
  doc.text('For inquiries, contact us:', 25, yPosition);
  doc.text('Email: toptank662@gmail.com', 25, yPosition + 6);
  doc.text('Phone: +254 731 162 624', 25, yPosition + 12);
  doc.text('Website: www.toptanktanks.com', 25, yPosition + 18);
  
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text('Thank you for choosing TopTank!', 25, yPosition + 30);
  
  const arrayBuffer = doc.output('arraybuffer');
  return new Uint8Array(arrayBuffer);
}

export function generateInvoiceNumber(): string {
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `INV-${timestamp}-${random}`;
}
