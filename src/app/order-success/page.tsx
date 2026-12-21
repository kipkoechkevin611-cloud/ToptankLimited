"use client";

import { useEffect, useState, Suspense, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CheckCircle, Download, ArrowLeft, Phone, Mail, Printer } from "lucide-react";
import { formatPrice } from "@/lib/products";

interface OrderSummary {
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
}

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const [orderData, setOrderData] = useState<OrderSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDownloadingInvoice, setIsDownloadingInvoice] = useState(false);
  const hasAutoDownloaded = useRef(false);

  useEffect(() => {
    // Get order number from URL params
    const orderNumber = searchParams.get('order');
    if (orderNumber) {
      fetchOrderData(orderNumber);
    } else {
      setError('No order number provided');
      setIsLoading(false);
    }
  }, [searchParams]);

  // Auto-download invoice when order data is loaded (only if coming from checkout)
  useEffect(() => {
    if (orderData && !hasAutoDownloaded.current) {
      hasAutoDownloaded.current = true;
      // Slight delay to ensure page is rendered
      setTimeout(() => {
        handleDownloadInvoice();
      }, 1000);
    }
  }, [orderData]);

  const fetchOrderData = async (orderNumber: string) => {
    try {
      console.log('[ORDER SUCCESS] Fetching order:', orderNumber);
      const response = await fetch(`/api/orders/${orderNumber}`);
      
      if (response.ok) {
        const data = await response.json();
        setOrderData(data);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to load order');
      }
    } catch (err) {
      console.error('[ORDER SUCCESS] Error fetching order:', err);
      setError('Failed to load order. Please contact support.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadInvoice = async () => {
    if (!orderData) return;

    setIsDownloadingInvoice(true);
    try {
      // Download invoice from API endpoint
      const response = await fetch(`/api/orders/${orderData.orderNumber}/invoice`);

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `TopTank-Invoice-${orderData.orderNumber}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        const errorData = await response.json();
        alert(`Failed to generate invoice: ${errorData.error || 'Unknown error'}. Please contact support at +254 731 162 624.`);
      }
    } catch (error) {
      console.error('Error downloading invoice:', error);
      alert('Failed to download invoice. Please check your internet connection or contact support at +254 731 162 624.');
    } finally {
      setIsDownloadingInvoice(false);
    }
  };

  const handlePrintInvoice = async () => {
    if (!orderData) return;

    setIsDownloadingInvoice(true);
    try {
      // Fetch invoice PDF
      const response = await fetch(`/api/orders/${orderData.orderNumber}/invoice`);

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        
        // Open in new window for printing
        const printWindow = window.open(url, '_blank');
        if (printWindow) {
          printWindow.onload = () => {
            printWindow.print();
          };
        }
      } else {
        const errorData = await response.json();
        alert(`Failed to generate invoice for printing: ${errorData.error || 'Unknown error'}. Please contact support at +254 731 162 624.`);
      }
    } catch (error) {
      console.error('Error printing invoice:', error);
      alert('Failed to print invoice. Please check your internet connection or contact support at +254 731 162 624.');
    } finally {
      setIsDownloadingInvoice(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your order...</p>
        </div>
      </div>
    );
  }

  if (error || !orderData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8 max-w-md">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Order Not Found</h1>
          <p className="text-gray-600 mb-6">
            {error || "We couldn't find your order information. It may have expired or the link is invalid."}
          </p>
          <Link href="/">
            <Button>Return to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link href="/" className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-8">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Success Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-8 sm:p-12 text-center">
            <CheckCircle className="h-20 w-20 text-white mx-auto mb-4" />
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
              Order Placed Successfully!
            </h1>
            <p className="text-blue-100 text-lg">
              Thank you, {orderData.customerName}!
            </p>
          </div>

          <div className="p-6 sm:p-8">
            {/* Order Summary */}
            <div className="bg-blue-50 rounded-xl p-6 mb-8 border border-blue-100">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Order Number</p>
                  <p className="font-semibold text-gray-900">#{orderData.orderNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Invoice Number</p>
                  <p className="font-semibold text-gray-900">{orderData.invoiceNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                  <p className="font-semibold text-2xl text-blue-600">{formatPrice(orderData.totalAmount)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Delivery Location</p>
                  <p className="font-semibold text-gray-900 text-sm">
                    {orderData.deliveryAddress}, {orderData.town}
                  </p>
                  <p className="text-gray-600 text-sm">{orderData.county}</p>
                </div>
              </div>
            </div>

            {/* Customer Information */}
            <div className="bg-gray-50 rounded-xl p-6 mb-8 border border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Your Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Name</p>
                  <p className="font-semibold text-gray-900">{orderData.customerName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Phone</p>
                  <p className="font-semibold text-gray-900">{orderData.customerPhone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Email</p>
                  <p className="font-semibold text-gray-900">{orderData.customerEmail}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Delivery Address</p>
                  <p className="font-semibold text-gray-900">{orderData.deliveryAddress}</p>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-gray-50 rounded-xl p-6 mb-8 border border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Order Items</h2>
              <div className="space-y-3">
                {orderData.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-start bg-white p-4 rounded-lg border border-gray-200">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-600">
                        {item.capacity && `${item.capacity.toLocaleString()}L`}
                        {item.color && ` - ${item.color}`}
                      </p>
                      <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-semibold text-gray-900">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Notification */}
            {orderData.emailStatus?.businessEmailSent && orderData.emailStatus?.customerEmailSent ? (
              <div className="bg-green-50 rounded-xl p-4 mb-8 border border-green-200">
                <p className="text-sm text-green-900 flex items-start">
                  <CheckCircle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Order confirmation sent to {orderData.customerEmail}</strong>
                    <br />
                    <span className="text-green-800">We have also sent an invoice PDF with this email. Our support team will contact you using the phone number provided during checkout with payment instructions.</span>
                  </span>
                </p>
              </div>
            ) : (
              <div className="bg-yellow-50 rounded-xl p-4 mb-8 border border-yellow-200">
                <p className="text-sm text-yellow-900 flex items-start">
                  <span className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5">⚠️</span>
                  <span>
                    <strong>Your order has been received!</strong>
                    <br />
                    <span className="text-yellow-800">
                      {orderData.emailStatus?.businessEmailError || orderData.emailStatus?.customerEmailError
                        ? 'There was a temporary issue sending the confirmation email. Your order is safe and we will contact you shortly.'
                        : 'Our support team will contact you using the phone number provided during checkout with payment instructions.'}
                    </span>
                  </span>
                </p>
              </div>
            )}

            {/* Payment Information Notice */}
            <div className="bg-amber-50 rounded-xl p-4 mb-8 border border-amber-200">
              <p className="text-sm text-amber-900 font-medium mb-2">Payment Information</p>
              <p className="text-sm text-amber-800">
                Your order has been successfully received and is currently awaiting payment confirmation. Our TopTank support team will contact you using the phone number provided during checkout and share the available payment methods and official payment instructions. Please wait for communication from our support team before making payment.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
              <Button
                size="lg"
                onClick={handleDownloadInvoice}
                disabled={isDownloadingInvoice}
                className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg flex items-center justify-center text-lg py-6 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDownloadingInvoice ? (
                  <>
                    <svg className="animate-spin h-6 w-6 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating Invoice...
                  </>
                ) : (
                  <>
                    <Download className="h-6 w-6 mr-2" />
                    Download Invoice (PDF)
                  </>
                )}
              </Button>
              <Button
                size="lg"
                onClick={handlePrintInvoice}
                disabled={isDownloadingInvoice}
                variant="outline"
                className="border-blue-200 text-blue-700 hover:bg-blue-50 flex items-center justify-center text-lg py-6 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDownloadingInvoice ? (
                  <>
                    <svg className="animate-spin h-6 w-6 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating Invoice...
                  </>
                ) : (
                  <>
                    <Printer className="h-6 w-6 mr-2" />
                    Print Invoice
                  </>
                )}
              </Button>
              <Link href="/" className="block">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full border-blue-200 text-blue-700 hover:bg-blue-50 text-lg py-6"
                >
                  Continue Shopping
                </Button>
              </Link>
            </div>

            {/* Contact Support */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <p className="text-center text-gray-600 mb-4">Need help with your order?</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href="tel:+254731162624"
                  className="flex items-center justify-center text-blue-600 hover:text-blue-700"
                >
                  <Phone className="h-5 w-5 mr-2" />
                  Call +254 731 162 624
                </a>
                <a
                  href="mailto:toptank662@gmail.com"
                  className="flex items-center justify-center text-blue-600 hover:text-blue-700"
                >
                  <Mail className="h-5 w-5 mr-2" />
                  Email Support
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <OrderSuccessContent />
    </Suspense>
  );
}
