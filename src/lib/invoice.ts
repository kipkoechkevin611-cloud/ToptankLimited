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
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginLeft = 20;
  const marginRight = 20;
  const contentWidth = pageWidth - marginLeft - marginRight;
  
  // TopTank branding colors
  const primaryColor = [6, 59, 120] as [number, number, number];
  const accentColor = [245, 247, 250] as [number, number, number];
  
  let yPosition = 20;
  const pageBottomMargin = 20;
  
  // Helper function to check if we need a new page
  const checkPageBreak = (requiredSpace: number) => {
    if (yPosition + requiredSpace > pageHeight - pageBottomMargin) {
      doc.addPage();
      yPosition = 20;
    }
  };
  
  // Helper function to wrap text
  const wrapText = (text: string, maxWidth: number, fontSize: number = 9): string[] => {
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(text, maxWidth);
    return Array.isArray(lines) ? lines : [lines];
  };
  
  // Header Bar
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 50, 'F');
  
  // Company Name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('TopTank Kenya', marginLeft, yPosition + 15);
  
  // Invoice Title
  doc.setFontSize(14);
  doc.text('TAX INVOICE', pageWidth - marginRight, yPosition + 15, { align: 'right' });
  
  yPosition += 35;
  
  // Invoice Number and Date Section
  checkPageBreak(35);
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(marginLeft, yPosition - 5, contentWidth, 35, 'F');
  
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Invoice Number:', marginLeft + 5, yPosition + 5);
  doc.setFont('helvetica', 'normal');
  doc.text(data.invoiceNumber, marginLeft + 45, yPosition + 5);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Order Reference:', marginLeft + 5, yPosition + 15);
  doc.setFont('helvetica', 'normal');
  doc.text(data.orderNumber, marginLeft + 50, yPosition + 15);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Date:', pageWidth - marginRight - 60, yPosition + 5);
  doc.setFont('helvetica', 'normal');
  doc.text(data.orderDate, pageWidth - marginRight - 5, yPosition + 5, { align: 'right' });
  
  yPosition += 45;
  
  // Company Info Section
  checkPageBreak(45);
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(marginLeft, yPosition - 5, contentWidth, 45, 'F');
  
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('From:', marginLeft + 5, yPosition + 5);
  
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('TopTank Kenya', marginLeft + 5, yPosition + 12);
  doc.text('Email: toptank662@gmail.com', marginLeft + 5, yPosition + 18);
  doc.text('Phone: +254 731 162 624', marginLeft + 5, yPosition + 24);
  doc.text('Website: www.toptanktanks.com', marginLeft + 5, yPosition + 30);
  
  yPosition += 55;
  
  // Customer Info Section
  checkPageBreak(50);
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(marginLeft, yPosition - 5, contentWidth, 50, 'F');
  
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', marginLeft + 5, yPosition + 5);
  
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(data.customerName, marginLeft + 5, yPosition + 12);
  doc.text(data.customerEmail, marginLeft + 5, yPosition + 18);
  doc.text(data.customerPhone, marginLeft + 5, yPosition + 24);
  
  // Wrap address if too long
  const addressText = `${data.deliveryAddress}, ${data.town}`;
  const addressLines = wrapText(addressText, contentWidth - 10, 10);
  addressLines.forEach((line, idx) => {
    doc.text(line, marginLeft + 5, yPosition + 30 + (idx * 5));
  });
  
  doc.text(data.county, marginLeft + 5, yPosition + 30 + (addressLines.length * 5));
  
  yPosition += 40 + (addressLines.length * 5);
  
  // Order Items Table Header
  checkPageBreak(15);
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(marginLeft, yPosition - 5, contentWidth, 12, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Item Description', marginLeft + 5, yPosition);
  doc.text('Qty', marginLeft + 100, yPosition);
  doc.text('Unit Price (KES)', marginLeft + 130, yPosition);
  doc.text('Total (KES)', pageWidth - marginRight - 5, yPosition, { align: 'right' });
  yPosition += 10;
  
  // Order Items
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  
  data.items.forEach((item, index) => {
    checkPageBreak(15);
    const itemTotal = item.price * item.quantity;
    const itemName = item.name + (item.capacity ? ` (${item.capacity.toLocaleString()}L)` : '') + (item.color ? ` - ${item.color}` : '');
    
    // Alternate row background
    if (index % 2 === 0) {
      doc.setFillColor(250, 250, 250);
      doc.rect(marginLeft, yPosition - 4, contentWidth, 10, 'F');
    }
    
    // Wrap item name if too long
    const itemLines = wrapText(itemName, 85, 9);
    itemLines.forEach((line, idx) => {
      doc.text(line, marginLeft + 5, yPosition + (idx * 5));
    });
    
    const rowHeight = Math.max(10, itemLines.length * 5);
    doc.text(item.quantity.toString(), marginLeft + 100, yPosition);
    doc.text(`KSh ${item.price.toLocaleString()}`, marginLeft + 130, yPosition);
    doc.text(`KSh ${itemTotal.toLocaleString()}`, pageWidth - marginRight - 5, yPosition, { align: 'right' });
    yPosition += rowHeight;
  });
  
  yPosition += 15;
  
  // Totals Section
  checkPageBreak(55);
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(marginLeft + 80, yPosition - 5, contentWidth - 80, 55, 'F');
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  doc.text('Subtotal:', marginLeft + 85, yPosition + 5);
  doc.text(`KSh ${data.subtotal.toLocaleString()}`, pageWidth - marginRight - 5, yPosition + 5, { align: 'right' });
  
  doc.text('Delivery Fee:', marginLeft + 85, yPosition + 12);
  doc.text(data.deliveryFee === 0 ? 'FREE' : `KSh ${data.deliveryFee.toLocaleString()}`, pageWidth - marginRight - 5, yPosition + 12, { align: 'right' });
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('Grand Total:', marginLeft + 85, yPosition + 22);
  doc.text(`KSh ${data.totalAmount.toLocaleString()}`, pageWidth - marginRight - 5, yPosition + 22, { align: 'right' });
  
  yPosition += 45;
  
  // Payment Information Section
  checkPageBreak(60);
  doc.setFillColor(254, 243, 199);
  doc.rect(marginLeft, yPosition - 5, contentWidth, 60, 'F');
  doc.setTextColor(146, 64, 14);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('PAYMENT INFORMATION', marginLeft + 5, yPosition + 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  
  const paymentLines = [
    'Your order has been successfully received and is currently awaiting payment confirmation.',
    'Our TopTank support team will contact you using the phone number provided during checkout',
    'and share the available payment methods and official payment instructions.',
    'Please wait for communication from our support team before making payment.',
    'Payment methods and payment instructions will be provided directly by the support team.'
  ];
  
  let paymentY = yPosition + 12;
  paymentLines.forEach((line) => {
    const wrapped = wrapText(line, contentWidth - 10, 9);
    wrapped.forEach((wLine) => {
      doc.text(wLine, marginLeft + 5, paymentY);
      paymentY += 5;
    });
  });
  
  yPosition = paymentY + 10;
  
  // Order Status
  checkPageBreak(30);
  doc.setFillColor(254, 243, 199);
  doc.rect(marginLeft, yPosition - 5, contentWidth, 30, 'F');
  doc.setTextColor(146, 64, 14);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Order Status: PENDING PAYMENT', marginLeft + 5, yPosition + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('An order will remain pending payment until the required payment has been received and verified by TopTank.', marginLeft + 5, yPosition + 14);
  
  yPosition += 35;
  
  // Terms and Conditions Section
  checkPageBreak(120);
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(marginLeft, yPosition - 5, contentWidth, 120, 'F');
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('TERMS AND CONDITIONS', marginLeft + 5, yPosition + 5);
  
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
  
  let termsY = yPosition + 12;
  terms.forEach((term, index) => {
    checkPageBreak(15);
    const wrapped = wrapText(`${index + 1}. ${term}`, contentWidth - 10, 9);
    wrapped.forEach((wLine) => {
      doc.text(wLine, marginLeft + 5, termsY);
      termsY += 5;
    });
    termsY += 3;
  });
  
  yPosition = termsY + 10;
  
  // Contact Footer
  checkPageBreak(50);
  doc.setDrawColor(200, 200, 200);
  doc.line(marginLeft, yPosition, pageWidth - marginRight, yPosition);
  yPosition += 10;
  
  doc.setFontSize(9);
  doc.setTextColor(60, 60, 60);
  doc.text('For inquiries, contact us:', marginLeft + 5, yPosition);
  doc.text('Email: toptank662@gmail.com', marginLeft + 5, yPosition + 6);
  doc.text('Phone: +254 731 162 624', marginLeft + 5, yPosition + 12);
  doc.text('Website: www.toptanktanks.com', marginLeft + 5, yPosition + 18);
  
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text('Thank you for choosing TopTank!', marginLeft + 5, yPosition + 30);
  
  const arrayBuffer = doc.output('arraybuffer');
  return new Uint8Array(arrayBuffer);
}

export function generateInvoiceNumber(): string {
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `INV-${timestamp}-${random}`;
}
