"use server";

import { Resend } from 'resend';
import { revalidatePath } from 'next/cache';
import { generateInvoicePDF, generateInvoiceNumber, InvoiceData } from '@/lib/invoice';

export interface OrderEmailData {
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
  paymentMethod?: string;
  paymentStatus?: string;
}

// Generate customer confirmation email HTML
function generateCustomerEmailHtml(orderData: OrderEmailData, orderDate: string): string {
  const {
    orderNumber,
    customerName,
    customerPhone,
    customerEmail,
    county,
    town,
    deliveryAddress,
    additionalInstructions,
    items,
    subtotal,
    deliveryFee,
    totalAmount,
    paymentStatus = 'Pending',
  } = orderData;

  const itemsHtml = items.map(item => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
        ${item.name}
        ${item.capacity ? `<br><small style="color: #6b7280;">${item.capacity.toLocaleString()}L</small>` : ''}
        ${item.color ? `<br><small style="color: #6b7280;">Color: ${item.color}</small>` : ''}
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">KSh ${item.price.toLocaleString()}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right; font-weight: bold;">KSh ${(item.price * item.quantity).toLocaleString()}</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #063B78; color: white; padding: 30px 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .header .order-number { font-size: 18px; margin-top: 10px; opacity: 0.9; }
        .content { padding: 20px; background: #f9fafb; }
        .section { margin-bottom: 24px; padding: 20px; background: white; border-radius: 8px; border: 1px solid #e5e7eb; }
        .section h2 { color: #063B78; border-bottom: 2px solid #063B78; padding-bottom: 10px; margin-top: 0; font-size: 18px; }
        .info-row { display: flex; margin-bottom: 8px; }
        .info-label { font-weight: bold; color: #374151; min-width: 120px; }
        .info-value { color: #6b7280; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th { background: #063B78; color: white; padding: 12px; text-align: left; font-size: 14px; }
        td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
        th:last-child, td:last-child { text-align: right; }
        th:nth-child(3), td:nth-child(3) { text-align: center; }
        .total-row { display: flex; justify-content: space-between; padding: 12px 0; border-top: 2px solid #063B78; margin-top: 10px; }
        .total-label { font-size: 18px; font-weight: bold; color: #063B78; }
        .total-amount { font-size: 18px; font-weight: bold; color: #063B78; }
        .payment-status { display: inline-block; padding: 4px 12px; border-radius: 4px; font-size: 12px; font-weight: bold; }
        .payment-pending { background: #fef3c7; color: #92400e; }
        .payment-paid { background: #d1fae5; color: #065f46; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; background: #f9fafb; }
        .notes { background: #dbeafe; border-left: 4px solid #3b82f6; padding: 12px; margin-top: 10px; }
        @media only screen and (max-width: 600px) {
          .container { padding: 10px; }
          .section { padding: 15px; }
          .info-row { flex-direction: column; }
          .info-label { min-width: auto; margin-bottom: 4px; }
          table { font-size: 12px; }
          th, td { padding: 8px 4px; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Thank You for Choosing TopTank</h1>
          <div class="order-number">Your Order Has Been Received</div>
        </div>
        <div class="content">
          <div class="notes">
            <p style="margin: 0; font-size: 16px;">Dear <strong>${customerName}</strong>,</p>
            <p style="margin: 8px 0;">Thank you for choosing TopTank for your water storage solutions!</p>
            <p style="margin: 8px 0;">We are pleased to inform you that we have successfully received your order.</p>
            <p style="margin: 8px 0;">Your order reference is: <strong>#${orderNumber}</strong></p>
            <p style="margin: 8px 0;">Our support team will review your order and contact you using the phone number you provided during checkout.</p>
            <p style="margin: 8px 0;">Our team will guide you through the payment process. You will receive the appropriate payment instructions through WhatsApp or direct communication from our support team.</p>
            <p style="margin: 8px 0;">Please keep your order reference for future communication.</p>
            <p style="margin: 8px 0;">Your order invoice is attached to this email. You can also download your invoice directly from our website.</p>
            <p style="margin: 8px 0 0 0;">Thank you for trusting TopTank. We appreciate your business and look forward to serving you.</p>
            <p style="margin: 8px 0 0 0;"><strong>Kind regards,</strong></p>
            <p style="margin: 0;">TOPTANK CUSTOMER SUPPORT TEAM</p>
            <p style="margin: 4px 0 0 0;"><a href="https://www.toptanktanks.com/" style="color: #063B78;">Website: https://www.toptanktanks.com/</a></p>
          </div>

          <div class="section">
            <h2>Order Details</h2>
            <div class="info-row">
              <span class="info-label">Order Number:</span>
              <span class="info-value">#${orderNumber}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Date & Time:</span>
              <span class="info-value">${orderDate}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Payment Status:</span>
              <span class="info-value">
                <span class="payment-status ${paymentStatus === 'Paid' ? 'payment-paid' : 'payment-pending'}">${paymentStatus}</span>
              </span>
            </div>
          </div>

          <div class="section">
            <h2>Your Information</h2>
            <div class="info-row">
              <span class="info-label">Name:</span>
              <span class="info-value">${customerName}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Phone:</span>
              <span class="info-value">${customerPhone}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Email:</span>
              <span class="info-value">${customerEmail}</span>
            </div>
            <div class="info-row">
              <span class="info-label">County:</span>
              <span class="info-value">${county}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Town/Area:</span>
              <span class="info-value">${town}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Delivery Address:</span>
              <span class="info-value">${deliveryAddress}</span>
            </div>
            ${additionalInstructions ? `
            <div class="notes">
              <strong>Your Notes:</strong><br>
              ${additionalInstructions}
            </div>
            ` : ''}
          </div>

          <div class="section">
            <h2>Order Items</h2>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>
            <div class="total-row">
              <span class="total-label">Subtotal:</span>
              <span class="total-amount">KSh ${subtotal.toLocaleString()}</span>
            </div>
            <div class="total-row" style="border-top: none; margin-top: 0;">
              <span class="total-label" style="font-size: 16px;">Delivery Fee:</span>
              <span class="total-amount" style="font-size: 16px;">${deliveryFee === 0 ? 'FREE' : `KSh ${deliveryFee.toLocaleString()}`}</span>
            </div>
            <div class="total-row">
              <span class="total-label">Total:</span>
              <span class="total-amount">KSh ${totalAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>
        <div class="footer">
          <p>This order was placed via TopTank Kenya website</p>
          <p>Contact: +254 731 162 624 | Email: toptank662@gmail.com</p>
          <p>Website: www.toptanktanks.com</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export async function sendOrderEmailAction(orderData: OrderEmailData) {
  console.log('[ORDER EMAIL] ==================================');
  console.log('[ORDER EMAIL] Server action called');
  console.log('[ORDER EMAIL] Order number:', orderData.orderNumber);
  console.log('[ORDER EMAIL] Customer:', orderData.customerName);
  console.log('[ORDER EMAIL] Customer Email:', orderData.customerEmail);
  console.log('[ORDER EMAIL] Items count:', orderData.items.length);
  console.log('[ORDER EMAIL] Environment RESEND_API_KEY:', process.env.RESEND_API_KEY ? 'SET' : 'NOT SET');
  console.log('[ORDER EMAIL] Environment BUSINESS_EMAIL:', process.env.BUSINESS_EMAIL || 'NOT SET');
  console.log('[ORDER EMAIL] Environment RESEND_SENDER_EMAIL:', process.env.RESEND_SENDER_EMAIL || 'NOT SET');

  const {
    orderNumber,
    customerName,
    customerPhone,
    customerEmail,
    county,
    town,
    deliveryAddress,
    additionalInstructions,
    items,
    subtotal,
    deliveryFee,
    totalAmount,
    paymentMethod = 'Pending',
    paymentStatus = 'Pending',
  } = orderData;

  // Generate order date/time
  const orderDate = new Date().toLocaleString('en-KE', {
    timeZone: 'Africa/Nairobi',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // Generate invoice number and PDF (always do this regardless of email)
  const invoiceNumber = generateInvoiceNumber();
  const invoiceData: InvoiceData = {
    invoiceNumber,
    orderNumber,
    customerName,
    customerPhone,
    customerEmail,
    county,
    town,
    deliveryAddress,
    additionalInstructions,
    items,
    subtotal,
    deliveryFee,
    totalAmount,
    orderDate,
  };
  const invoicePdf = generateInvoicePDF(invoiceData);
  const invoiceBase64 = Buffer.from(invoicePdf).toString('base64');

  console.log('[ORDER EMAIL] Invoice generated:', invoiceNumber);

  // Email results tracking
  let businessEmailResult: { success: boolean; emailId?: string; error?: string } = { success: false };
  let customerEmailResult: { success: boolean; emailId?: string; error?: string } = { success: false };

  try {
    const apiKey = process.env.RESEND_API_KEY;

    console.log('[ORDER EMAIL] RESEND_API_KEY present:', !!apiKey);
    console.log('[ORDER EMAIL] RESEND_API_KEY length:', apiKey?.length || 0);

    if (!apiKey) {
      console.error('[ORDER EMAIL] WARNING: RESEND_API_KEY is not configured');
      // Order will succeed but email will fail
      businessEmailResult.error = 'Email service is not configured. API key missing.';
      customerEmailResult.error = 'Email service is not configured. API key missing.';
    } else {
      console.log('[ORDER EMAIL] Initializing Resend client...');
      const resend = new Resend(apiKey);

      // Get business email from environment or use default
      const businessEmail = process.env.ORDER_RECEIVER_EMAIL || process.env.BUSINESS_EMAIL || 'toptank662@gmail.com';
      // Use verified domain sender for production
      const senderEmail = process.env.EMAIL_FROM || process.env.RESEND_SENDER_EMAIL || 'orders@toptanktanks.com';

      // Generate items list HTML for business email
      const itemsHtml = items.map(item => `
        <tr>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
            ${item.name}
            ${item.capacity ? `<br><small style="color: #6b7280;">${item.capacity.toLocaleString()}L</small>` : ''}
            ${item.color ? `<br><small style="color: #6b7280;">Color: ${item.color}</small>` : ''}
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">KSh ${item.price.toLocaleString()}</td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right; font-weight: bold;">KSh ${(item.price * item.quantity).toLocaleString()}</td>
        </tr>
      `).join('');

      // Business email HTML
      const businessHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #063B78; color: white; padding: 30px 20px; text-align: center; }
            .header h1 { margin: 0; font-size: 24px; }
            .header .order-number { font-size: 18px; margin-top: 10px; opacity: 0.9; }
            .content { padding: 20px; background: #f9fafb; }
            .section { margin-bottom: 24px; padding: 20px; background: white; border-radius: 8px; border: 1px solid #e5e7eb; }
            .section h2 { color: #063B78; border-bottom: 2px solid #063B78; padding-bottom: 10px; margin-top: 0; font-size: 18px; }
            .info-row { display: flex; margin-bottom: 8px; }
            .info-label { font-weight: bold; color: #374151; min-width: 120px; }
            .info-value { color: #6b7280; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th { background: #063B78; color: white; padding: 12px; text-align: left; font-size: 14px; }
            td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
            th:last-child, td:last-child { text-align: right; }
            th:nth-child(3), td:nth-child(3) { text-align: center; }
            .total-row { display: flex; justify-content: space-between; padding: 12px 0; border-top: 2px solid #063B78; margin-top: 10px; }
            .total-label { font-size: 18px; font-weight: bold; color: #063B78; }
            .total-amount { font-size: 18px; font-weight: bold; color: #063B78; }
            .payment-status { display: inline-block; padding: 4px 12px; border-radius: 4px; font-size: 12px; font-weight: bold; }
            .payment-pending { background: #fef3c7; color: #92400e; }
            .payment-paid { background: #d1fae5; color: #065f46; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; background: #f9fafb; }
            .notes { background: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px; margin-top: 10px; }
            @media only screen and (max-width: 600px) {
              .container { padding: 10px; }
              .section { padding: 15px; }
              .info-row { flex-direction: column; }
              .info-label { min-width: auto; margin-bottom: 4px; }
              table { font-size: 12px; }
              th, td { padding: 8px 4px; }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>New TopTank Order</h1>
              <div class="order-number">#${orderNumber}</div>
            </div>
            <div class="content">
              <div class="section">
                <h2>Order Details</h2>
                <div class="info-row">
                  <span class="info-label">Order Number:</span>
                  <span class="info-value">#${orderNumber}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Invoice Number:</span>
                  <span class="info-value">${invoiceNumber}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Date & Time:</span>
                  <span class="info-value">${orderDate}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Payment Method:</span>
                  <span class="info-value">${paymentMethod}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Payment Status:</span>
                  <span class="info-value">
                    <span class="payment-status ${paymentStatus === 'Paid' ? 'payment-paid' : 'payment-pending'}">${paymentStatus}</span>
                  </span>
                </div>
              </div>

              <div class="section">
                <h2>Customer Information</h2>
                <div class="info-row">
                  <span class="info-label">Name:</span>
                  <span class="info-value">${customerName}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Phone:</span>
                  <span class="info-value">${customerPhone}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Email:</span>
                  <span class="info-value">${customerEmail}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">County:</span>
                  <span class="info-value">${county}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Town/Area:</span>
                  <span class="info-value">${town}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Delivery Address:</span>
                  <span class="info-value">${deliveryAddress}</span>
                </div>
                ${additionalInstructions ? `
                <div class="notes">
                  <strong>Customer Notes:</strong><br>
                  ${additionalInstructions}
                </div>
                ` : ''}
              </div>

              <div class="section">
                <h2>Order Items</h2>
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Price</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${itemsHtml}
                  </tbody>
                </table>
                <div class="total-row">
                  <span class="total-label">Subtotal:</span>
                  <span class="total-amount">KSh ${subtotal.toLocaleString()}</span>
                </div>
                <div class="total-row" style="border-top: none; margin-top: 0;">
                  <span class="total-label" style="font-size: 16px;">Delivery Fee:</span>
                  <span class="total-amount" style="font-size: 16px;">${deliveryFee === 0 ? 'FREE' : `KSh ${deliveryFee.toLocaleString()}`}</span>
                </div>
                <div class="total-row">
                  <span class="total-label">Total:</span>
                  <span class="total-amount">KSh ${totalAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>
            <div class="footer">
              <p>This order was placed via TopTank Kenya website</p>
              <p>Contact: 0734224700</p>
              <p>Email: toptank662@gmail.com</p>
            </div>
          </div>
        </body>
        </html>
      `;

      console.log('[ORDER EMAIL] HTML emails generated');
      console.log('[ORDER EMAIL] From:', senderEmail);
      console.log('[ORDER EMAIL] Subject: New TopTank Order — #' + orderNumber);

      // Send business email
      console.log('[ORDER EMAIL] Sending business email to:', businessEmail);
      const businessResult = await resend.emails.send({
        from: senderEmail,
        to: businessEmail,
        subject: `New TopTank Order — #${orderNumber}`,
        html: businessHtml,
      });

      if (businessResult.error) {
        console.error('[ORDER EMAIL] ERROR sending business email:', JSON.stringify(businessResult.error, null, 2));
        businessEmailResult.error = businessResult.error.message || 'Failed to send business email';
        // Check if it's a domain verification error
        if (businessResult.error.message?.includes('verify a domain')) {
          businessEmailResult.error = 'Email domain not verified. Please verify toptanktanks.com in Resend.';
        }
      } else {
        console.log('[ORDER EMAIL] SUCCESS: Business email sent with ID:', businessResult.data?.id);
        businessEmailResult.success = true;
        businessEmailResult.emailId = businessResult.data?.id;
      }

      // Generate customer email HTML
      const customerHtml = generateCustomerEmailHtml(orderData, orderDate);

      // Send customer confirmation email with invoice attachment
      console.log('[ORDER EMAIL] Sending customer email to:', customerEmail);
      const customerResult = await resend.emails.send({
        from: senderEmail,
        to: customerEmail,
        subject: `Order Confirmation - #${orderNumber}`,
        html: customerHtml,
        attachments: [
          {
            filename: `Invoice-${invoiceNumber}.pdf`,
            content: invoiceBase64,
          },
        ],
      });

      if (customerResult.error) {
        console.error('[ORDER EMAIL] ERROR sending customer email:', JSON.stringify(customerResult.error, null, 2));
        customerEmailResult.error = customerResult.error.message || 'Failed to send customer email';
        // Check for specific Resend errors
        if (customerResult.error.message?.includes('testing emails')) {
          customerEmailResult.error = 'Domain not verified for production. Resend is in testing mode - only toptank662@gmail.com can receive emails.';
        } else if (customerResult.error.message?.includes('verify a domain')) {
          customerEmailResult.error = 'Email domain not verified. Please verify toptanktanks.com in Resend.';
        }
      } else {
        console.log('[ORDER EMAIL] SUCCESS: Customer email sent with ID:', customerResult.data?.id);
        customerEmailResult.success = true;
        customerEmailResult.emailId = customerResult.data?.id;
      }
    }

    revalidatePath('/checkout');

    // Return success regardless of email failures - order is preserved
    return {
      success: true,
      orderNumber,
      invoiceNumber,
      orderDate,
      businessEmailSent: businessEmailResult.success,
      businessEmailId: businessEmailResult.emailId,
      businessEmailError: businessEmailResult.error,
      customerEmailSent: customerEmailResult.success,
      customerEmailId: customerEmailResult.emailId,
      customerEmailError: customerEmailResult.error,
    };
  } catch (error) {
    console.error('[ORDER EMAIL] CATCH ERROR:', error);
    console.error('[ORDER EMAIL] Error details:', error instanceof Error ? error.message : String(error));
    // Order still succeeds even if email sending crashes
    return {
      success: true,
      orderNumber,
      invoiceNumber,
      orderDate,
      businessEmailSent: false,
      businessEmailError: error instanceof Error ? error.message : 'Unexpected error during email sending',
      customerEmailSent: false,
      customerEmailError: error instanceof Error ? error.message : 'Unexpected error during email sending',
    };
  }
}
