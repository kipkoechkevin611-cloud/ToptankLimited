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
  
  // TopTank branding colors
  const primaryColor = [6, 59, 120] as [number, number, number];
  
  let yPosition = 20;
  
  // Header - Company Name
  doc.setFontSize(24);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('TopTank Kenya', 20, yPosition);
  yPosition += 10;
  
  // Invoice Title
  doc.setFontSize(14);
  doc.setTextColor(100, 100, 100);
  doc.text('INVOICE', 20, yPosition);
  yPosition += 5;
  
  // Invoice Number and Date
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  doc.text(`Invoice #: ${data.invoiceNumber}`, 20, yPosition);
  doc.text(`Order #: ${data.orderNumber}`, 20, yPosition + 6);
  doc.text(`Date: ${data.orderDate}`, 20, yPosition + 12);
  yPosition += 25;
  
  // Company Info Section
  doc.setFillColor(245, 247, 250);
  doc.rect(20, yPosition - 5, 170, 35, 'F');
  doc.setFontSize(11);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('From:', 25, yPosition + 5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(10);
  doc.text('TopTank Kenya', 25, yPosition + 12);
  doc.text('Email: toptank662@gmail.com', 25, yPosition + 18);
  doc.text('Phone: +254 731 162 624', 25, yPosition + 24);
  yPosition += 40;
  
  // Customer Info Section
  doc.setFillColor(245, 247, 250);
  doc.rect(20, yPosition - 5, 170, 40, 'F');
  doc.setFontSize(11);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', 25, yPosition + 5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(10);
  doc.text(data.customerName, 25, yPosition + 12);
  doc.text(data.customerEmail, 25, yPosition + 18);
  doc.text(data.customerPhone, 25, yPosition + 24);
  doc.text(`${data.deliveryAddress}, ${data.town}`, 25, yPosition + 30);
  doc.text(data.county, 25, yPosition + 36);
  yPosition += 50;
  
  // Order Items Table Header
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(20, yPosition - 5, 170, 10, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Item', 25, yPosition);
  doc.text('Qty', 110, yPosition);
  doc.text('Price', 130, yPosition);
  doc.text('Total', 160, yPosition);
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
      doc.rect(20, yPosition - 4, 170, 8, 'F');
    }
    
    doc.text(itemName.substring(0, 60), 25, yPosition);
    doc.text(item.quantity.toString(), 110, yPosition);
    doc.text(`KSh ${item.price.toLocaleString()}`, 130, yPosition);
    doc.text(`KSh ${itemTotal.toLocaleString()}`, 160, yPosition);
    yPosition += 8;
  });
  
  yPosition += 10;
  
  // Totals Section
  doc.setFillColor(245, 247, 250);
  doc.rect(110, yPosition - 5, 80, 35, 'F');
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  doc.text('Subtotal:', 115, yPosition + 5);
  doc.text(`KSh ${data.subtotal.toLocaleString()}`, 175, yPosition + 5, { align: 'right' });
  
  doc.text('Delivery Fee:', 115, yPosition + 12);
  doc.text(data.deliveryFee === 0 ? 'FREE' : `KSh ${data.deliveryFee.toLocaleString()}`, 175, yPosition + 12, { align: 'right' });
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('Total:', 115, yPosition + 22);
  doc.text(`KSh ${data.totalAmount.toLocaleString()}`, 175, yPosition + 22, { align: 'right' });
  
  yPosition += 45;
  
  // Payment Status
  doc.setFillColor(254, 243, 199);
  doc.rect(20, yPosition - 5, 170, 20, 'F');
  doc.setFontSize(10);
  doc.setTextColor(146, 64, 14);
  doc.setFont('helvetica', 'bold');
  doc.text('Payment Status: Pending', 25, yPosition + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Order received. Payment will be confirmed upon delivery.', 25, yPosition + 14);
  
  yPosition += 30;
  
  // Footer
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text('Thank you for your order!', 105, yPosition, { align: 'center' });
  doc.text('For inquiries, contact us at toptank662@gmail.com or +254 731 162 624', 105, yPosition + 6, { align: 'center' });
  
  const arrayBuffer = doc.output('arraybuffer');
  return new Uint8Array(arrayBuffer);
}

export function generateInvoiceNumber(): string {
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `INV-${timestamp}-${random}`;
}
