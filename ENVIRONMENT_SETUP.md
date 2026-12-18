# Environment Variables Configuration

This document lists the environment variables required for the TopTank website to function properly.

## Required Environment Variables

### Resend API Key
- **Variable:** `RESEND_API_KEY`
- **Description:** API key for Resend email service
- **How to get:** Sign up at https://resend.com/api-keys
- **Notes:** Required for sending order confirmation emails to customers and business notifications. Order submission will succeed even if this is missing, but emails will fail.

### Business Email (Optional)
- **Variable:** `BUSINESS_EMAIL`
- **Description:** Email address to receive order notifications
- **Default:** `toptank662@gmail.com`
- **Notes:** If not set, the default business email will be used.

### Resend Sender Email (Optional)
- **Variable:** `RESEND_SENDER_EMAIL`
- **Description:** Verified sender email address for Resend
- **Default:** `onboarding@resend.dev` (Resend's development sender)
- **Notes:** For production, use your verified domain sender (e.g., `orders@toptanktanks.com`)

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
   BUSINESS_EMAIL=toptank662@gmail.com
   RESEND_SENDER_EMAIL=onboarding@resend.dev
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
3. The application will automatically load these variables

### Vercel Deployment
1. Go to your Vercel project settings
2. Navigate to Environment Variables
3. Add the following variables:
   - `RESEND_API_KEY`: Your Resend API key (REQUIRED)
   - `BUSINESS_EMAIL`: `toptank662@gmail.com` (or your preferred business email)
   - `RESEND_SENDER_EMAIL`: Your verified sender email (e.g., `orders@toptanktanks.com`)
   - `NEXT_PUBLIC_SITE_URL`: `https://www.toptanktanks.com`
4. Redeploy your application

## Email Configuration Notes

### Development Mode
- The default sender is `onboarding@resend.dev` (Resend's development sender)
- This works for testing but has limitations (may be marked as spam)
- Emails sent to addresses not verified in Resend may not be delivered

### Production Mode
For production, you MUST:
1. Verify your sender domain in Resend dashboard
2. Add the `RESEND_SENDER_EMAIL` environment variable with your verified sender
3. The sender address in the code will automatically use this variable

Example production setup:
```
RESEND_SENDER_EMAIL=orders@toptanktanks.com
```

## Important: Order vs Email Reliability

The system now implements **order preservation**:
- Orders are accepted and saved even if email sending fails
- If `RESEND_API_KEY` is missing or Resend is down, the order still succeeds
- The success page will show a warning if emails failed
- The invoice PDF is always generated and downloadable
- This ensures no customer orders are lost due to email service issues

## Testing Email Configuration

To test if your email configuration is working:
1. Ensure RESEND_API_KEY is set correctly
2. Place a test order on the website
3. Check both:
   - The business email receives the order notification
   - The customer email receives the confirmation with invoice attachment
4. If emails fail, the order will still succeed and the success page will show a warning
