# Environment Variables Configuration

This document lists the environment variables required for the TopTank website to function properly.

## Required Environment Variables

### Resend API Key
- **Variable:** `RESEND_API_KEY`
- **Description:** API key for Resend email service
- **How to get:** Sign up at https://resend.com/api-keys
- **Notes:** Required for sending order confirmation emails to customers and business notifications. Order submission will succeed even if this is missing, but emails will fail.

### Email From (Sender Address)
- **Variable:** `EMAIL_FROM`
- **Description:** Verified sender email address for Resend
- **Default:** `orders@toptanktanks.com`
- **Notes:** For production, you MUST use your verified domain sender. The domain `toptanktanks.com` should be verified in Resend.
- **Format:** Must be an email from your verified domain (e.g., `orders@toptanktanks.com`, `info@toptanktanks.com`)

### Order Receiver Email (Business Email)
- **Variable:** `ORDER_RECEIVER_EMAIL`
- **Description:** Email address to receive order notifications
- **Default:** `toptank662@gmail.com`
- **Notes:** Business email where order notifications are sent. Separate from customer email.

### Site URL (Optional)
- **Variable:** `NEXT_PUBLIC_SITE_URL`
- **Description:** Website URL for production
- **Default:** `https://www.toptanktanks.com`
- **Notes:** Used for generating links in emails

## Setup Instructions

### Local Development
1. Create a `.env.local` file in the project root
2. Add your Resend API key:
   ```
   RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxx
   ORDER_RECEIVER_EMAIL=toptank662@gmail.com
   EMAIL_FROM=orders@toptanktanks.com
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
3. The application will automatically load these variables

### Vercel Deployment
1. Go to your Vercel project settings
2. Navigate to Environment Variables
3. Add the following variables:
   - `RESEND_API_KEY`: Your Resend API key (REQUIRED)
   - `ORDER_RECEIVER_EMAIL`: `toptank662@gmail.com` (or your preferred business email)
   - `EMAIL_FROM`: `orders@toptanktanks.com` (your verified domain sender)
   - `NEXT_PUBLIC_SITE_URL`: `https://www.toptanktanks.com`
4. Redeploy your application

## Email Configuration Notes

### Domain Verification (REQUIRED for Production)
Before sending emails to customers, you MUST:
1. Go to https://resend.com/domains
2. Add and verify your domain: `toptanktanks.com`
3. Add DNS records as instructed by Resend (TXT for SPF, CNAME for DKIM)
4. Once verified, emails can be sent from any address at `toptanktanks.com`

### Production Mode
- **Sender Address (EMAIL_FROM):** Must be from your verified domain (e.g., `orders@toptanktanks.com`)
- **Business Recipient (ORDER_RECEIVER_EMAIL):** Configured via environment variable (default: `toptank662@gmail.com`)
- **Customer Recipient:** The email address the customer enters during checkout
- **No Hardcoded Recipients:** The customer email is always the one from the checkout form

### Testing Mode
Before domain verification, Resend restricts sending:
- Only emails to the verified recipient can be sent
- Error message: "You can only send testing emails to your own email address"
- This is a Resend restriction, not a code bug
- Solution: Verify your domain in Resend to send to any email address

## Important: Order vs Email Reliability

The system implements **order preservation**:
- Orders are accepted and saved even if email sending fails
- If `RESEND_API_KEY` is missing or Resend is down, the order still succeeds
- The success page will show a warning if emails failed
- The invoice PDF is always generated and downloadable
- This ensures no customer orders are lost due to email service issues

## Testing Email Configuration

To test if your email configuration is working:
1. Ensure RESEND_API_KEY is set correctly
2. Ensure EMAIL_FROM is set to your verified domain email
3. Ensure ORDER_RECEIVER_EMAIL is set to your business email
4. Place a test order on the website
5. Check both:
   - The business email (ORDER_RECEIVER_EMAIL) receives the order notification
   - The customer email receives the confirmation with invoice attachment
6. If emails fail, the order will still succeed and the success page will show a warning with the specific error

## Error Messages

If you see these errors on the success page:
- "Domain not verified for production" → Verify toptanktanks.com in Resend
- "Email service is not configured" → Add RESEND_API_KEY to environment variables
- "Failed to send customer email" → Check Resend API logs for specific error
