# Zenvora — Full-Stack MERN Jewelry Ecommerce

React + Vite storefront, Node.js/Express API, MongoDB, JWT authentication, inventory-aware checkout, admin dashboard, and Nodemailer email notifications.

## Email features

- Account verification email after customer registration.
- Itemized order confirmation email after checkout.
- Order status email after an admin updates an order.
- Email activity is recorded in the admin email logs.
- If SMTP is not configured, the app uses a preview transport and logs the email. Preview mode does **not** deliver a message to Gmail or a phone inbox.


## WhatsApp customer support and order confirmation

- A floating WhatsApp contact button is available across the storefront.
- The order-success page includes a WhatsApp button with a pre-filled order reference message.
- The configured store WhatsApp number is `+92 332 8363262` (international format for local number `03328363262`).
- The WhatsApp link opens a chat in WhatsApp or WhatsApp Web. The customer must press **Send**; this website button does not automatically deliver WhatsApp messages. Automatic outbound WhatsApp notifications require the official WhatsApp Business Platform/API and approved templates.

## Run locally

1. Install Node.js LTS and MongoDB (local MongoDB or MongoDB Atlas).
2. In the project root, create your environment file:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Set `MONGODB_URI` and a strong `JWT_SECRET` in `.env`.
4. Install all dependencies:
   ```powershell
   npm run install:all
   ```
5. Start the app:
   ```powershell
   npm run dev
   ```
   Storefront: `http://localhost:5173` · API: `http://localhost:5000`.

## Test email locally with Mailpit (no real email is sent)

Mailpit is a local SMTP catcher. It lets you test checkout emails without exposing credentials or emailing real customers.

1. Install Docker Desktop and start Mailpit:
   ```powershell
   docker run --rm -d --name zenvora-mailpit -p 1025:1025 -p 8025:8025 axllent/mailpit
   ```
2. Put these values in the root `.env`:
   ```env
   SMTP_HOST=127.0.0.1
   SMTP_PORT=1025
   SMTP_SECURE=false
   SMTP_USER=
   SMTP_PASS=
   EMAIL_FROM=Zenvora Jewelry <no-reply@localhost>
   ```
3. Restart the backend after editing `.env`.
4. Place a test order using an email address in checkout.
5. Open `http://localhost:8025`. The captured order confirmation will appear there. Mailpit does not send it to an external inbox; it is for local testing only.

Stop Mailpit when finished:
```powershell
docker stop zenvora-mailpit
```

## Send real emails to Gmail / mobile inboxes

For real delivery, use a Gmail App Password (not your normal Gmail password):

1. Enable 2-Step Verification on the Google account that will send store emails.
2. Open your Google Account → Security → App passwords and create an app password. If Google does not offer this option, use a transactional SMTP provider such as Brevo, Resend SMTP, or SendGrid.
3. In the root `.env`, set:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=yourgmail@gmail.com
   SMTP_PASS=your-16-character-app-password
   EMAIL_FROM=Zenvora Jewelry <yourgmail@gmail.com>
   ```
   Paste the App Password without spaces. Do not put quotes around values unless required.
4. Restart the backend (`Ctrl+C`, then `npm run dev`).
5. Place an order and enter the customer's real email address in the checkout email field. The recipient gets the confirmation in their email account, which they can read on a phone or another device.
6. Check Spam/Junk if it is not in Inbox. Keep `.env` private and never commit it to GitHub.

`SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` must all be set for SMTP mode. The API health endpoint at `http://localhost:5000/api/health` reports `emailMode: "smtp"` when these are present, otherwise `"preview"`.

## Default checkout test recipient

The checkout confirmation email field is prefilled with `aroonadanish52@gmail.com` for testing. The customer can edit this field before placing the order. The backend sends the confirmation to the email address submitted in checkout (`order.email`); it does not force all customers to receive mail at the test address. Configure Gmail SMTP or another real SMTP provider in `.env` for delivery to an external inbox.

## Important checkout behavior

- The customer must be signed in to place an order.
- The email field at checkout is the recipient address. The order is saved even if the SMTP provider is temporarily unavailable; the checkout confirmation accurately reports whether email delivery succeeded.
- Use an address you control for your own test orders. Do not send unsolicited test emails to other people.

## Production

Build the frontend and run the API in production:
```powershell
npm run build
npm start
```
Configure production `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and SMTP variables in your hosting provider's secret/environment settings. Never upload `.env` or SMTP credentials to the repository.
