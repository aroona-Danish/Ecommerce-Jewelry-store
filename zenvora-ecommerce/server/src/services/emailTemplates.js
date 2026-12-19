function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatPkr(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString('en-PK')}`;
}

function wrapLayout({ preheader, heading, badge, bodyHtml }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f7f5f1;font-family:'DM Sans',Arial,sans-serif;color:#211f1b;">
  <div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f7f5f1;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #eae7e1;">
          <tr>
            <td style="background:#211f1b;padding:28px 32px;text-align:center;">
              <div style="font-size:24px;font-weight:700;letter-spacing:6px;color:#ffffff;">ZENVORA</div>
              <div style="font-size:9px;letter-spacing:2.5px;color:#b89a68;margin-top:6px;">MODERN · DISTINCTIVE · PREMIUM</div>
            </td>
          </tr>
          <tr>
            <td style="padding:36px 32px;">
              ${badge ? `<div style="display:inline-block;padding:6px 12px;background:#f7f5f1;border:1px solid #e6dfd3;color:#9d8052;font-size:10px;letter-spacing:1.5px;font-weight:700;text-transform:uppercase;margin-bottom:14px;">${escapeHtml(badge)}</div>` : ''}
              <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:500;color:#211f1b;line-height:1.25;">${escapeHtml(heading)}</h1>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background:#faf9f7;border-top:1px solid #eae7e1;padding:22px 32px;text-align:center;color:#85817a;font-size:11px;line-height:1.6;">
              <div><strong>Zenvora Jewelry</strong> · Wear Your Confidence.</div>
              <div style="margin-top:4px;">Need help with your order? Reply to this email or visit our storefront.</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildVerificationEmail({ name, code, verifyUrl }) {
  const safeName = escapeHtml(name);
  const safeCode = escapeHtml(code);
  const safeUrl = escapeHtml(verifyUrl);

  const bodyHtml = `
    <p style="margin:0 0 16px;font-size:14px;line-height:1.7;color:#4a463f;">
      Hello ${safeName}, welcome to <strong>Zenvora</strong>. Please confirm your email address to complete your customer profile and receive order updates seamlessly.
    </p>
    <div style="margin:24px 0;padding:22px;background:#f7f5f1;border:1px solid #e6dfd3;text-align:center;">
      <div style="font-size:10px;letter-spacing:2px;color:#85817a;text-transform:uppercase;margin-bottom:8px;">Your Verification Code</div>
      <div style="font-size:32px;font-weight:700;letter-spacing:8px;color:#211f1b;">${safeCode}</div>
    </div>
    <p style="margin:0 0 24px;text-align:center;">
      <a href="${safeUrl}" style="display:inline-block;background:#211f1b;color:#ffffff;text-decoration:none;padding:14px 28px;font-size:11px;letter-spacing:1.5px;font-weight:700;text-transform:uppercase;">CONFIRM MY EMAIL</a>
    </p>
    <p style="margin:0;font-size:12px;line-height:1.6;color:#85817a;">
      This verification code expires in 24 hours. If you did not create a Zenvora account, you can safely ignore this message.
    </p>
  `;

  return {
    subject: 'Confirm your Zenvora account email',
    html: wrapLayout({
      preheader: `Your Zenvora verification code is ${code}`,
      heading: 'Confirm your email address',
      badge: 'Account Verification',
      bodyHtml
    }),
    text: `Hello ${name},\n\nWelcome to Zenvora! Your email verification code is: ${code}\nOr confirm directly here: ${verifyUrl}\n\nThis code expires in 24 hours.`
  };
}

export function buildOrderConfirmationEmail(order) {
  const rowsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #eae7e1;font-size:13px;color:#211f1b;">
          <strong>${escapeHtml(item.name)}</strong>
          <div style="font-size:11px;color:#85817a;margin-top:2px;">SKU: ${escapeHtml(item.productSku)} · Qty: ${Number(item.qty)}</div>
        </td>
        <td align="right" style="padding:12px 0;border-bottom:1px solid #eae7e1;font-size:13px;color:#211f1b;white-space:nowrap;">
          ${escapeHtml(formatPkr(item.price * item.qty))}
        </td>
      </tr>`
    )
    .join('');

  const bodyHtml = `
    <p style="margin:0 0 18px;font-size:14px;line-height:1.7;color:#4a463f;">
      Dear ${escapeHtml(order.name)}, thank you for shopping with <strong>Zenvora</strong>. We have received your order and our studio is preparing your pieces with care.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f7f5f1;border:1px solid #e6dfd3;padding:16px 20px;margin-bottom:24px;">
      <tr>
        <td style="font-size:12px;color:#85817a;padding-bottom:6px;">Order Number</td>
        <td align="right" style="font-size:12px;font-weight:700;color:#211f1b;padding-bottom:6px;">${escapeHtml(order.orderNumber)}</td>
      </tr>
      <tr>
        <td style="font-size:12px;color:#85817a;padding-bottom:6px;">Order Status</td>
        <td align="right" style="font-size:12px;font-weight:700;color:#9d8052;padding-bottom:6px;">${escapeHtml(order.status)}</td>
      </tr>
      <tr>
        <td style="font-size:12px;color:#85817a;">Payment Method</td>
        <td align="right" style="font-size:12px;color:#211f1b;">${escapeHtml(order.paymentMethod || 'Cash on Delivery')}</td>
      </tr>
    </table>

    <div style="font-size:10px;letter-spacing:1.5px;color:#85817a;text-transform:uppercase;font-weight:700;margin-bottom:8px;">Order Summary</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:18px;">
      ${rowsHtml}
      <tr>
        <td style="padding:12px 0 4px;font-size:12px;color:#85817a;">Subtotal</td>
        <td align="right" style="padding:12px 0 4px;font-size:12px;color:#211f1b;">${escapeHtml(formatPkr(order.subtotal))}</td>
      </tr>
      <tr>
        <td style="padding:4px 0 12px;font-size:12px;color:#85817a;">Shipping</td>
        <td align="right" style="padding:4px 0 12px;font-size:12px;color:#211f1b;">${order.shippingFee === 0 ? 'Complimentary' : escapeHtml(formatPkr(order.shippingFee))}</td>
      </tr>
      <tr>
        <td style="padding:14px 0 0;border-top:2px solid #211f1b;font-size:15px;font-weight:700;color:#211f1b;">Total</td>
        <td align="right" style="padding:14px 0 0;border-top:2px solid #211f1b;font-size:15px;font-weight:700;color:#211f1b;">${escapeHtml(formatPkr(order.total))}</td>
      </tr>
    </table>

    <div style="background:#faf9f7;border:1px solid #eae7e1;padding:16px 20px;font-size:12px;line-height:1.7;color:#4a463f;">
      <div style="font-size:10px;letter-spacing:1.5px;color:#85817a;text-transform:uppercase;font-weight:700;margin-bottom:6px;">Delivery Details</div>
      <div><strong>${escapeHtml(order.name)}</strong> · ${escapeHtml(order.phone)}</div>
      <div>${escapeHtml(order.address)}, ${escapeHtml(order.city)}${order.postalCode ? ` (${escapeHtml(order.postalCode)})` : ''}</div>
    </div>
  `;

  const textItems = order.items
    .map((i) => `- ${i.name} x${i.qty}: ${formatPkr(i.price * i.qty)}`)
    .join('\n');

  return {
    subject: `Order Confirmed · ${order.orderNumber} — Zenvora`,
    html: wrapLayout({
      preheader: `Thank you for your Zenvora order ${order.orderNumber}`,
      heading: 'Your Zenvora order is confirmed',
      badge: 'Order Confirmation',
      bodyHtml
    }),
    text: `Dear ${order.name},\n\nThank you for shopping with Zenvora! Your order ${order.orderNumber} is confirmed.\n\nItems:\n${textItems}\n\nTotal: ${formatPkr(order.total)}\nDelivery to: ${order.address}, ${order.city}\n\nThank you for choosing Zenvora.`
  };
}

export function buildOrderStatusEmail(order) {
  const statusMessages = {
    Confirmed: 'Your order has been verified and confirmed by our studio.',
    Processing: 'Your jewelry pieces are being carefully packed for dispatch.',
    Shipped: 'Your Zenvora parcel is on its way to your delivery address.',
    Delivered: 'Your order has been delivered. We hope you love wearing your new pieces!',
    Cancelled: 'Your order has been cancelled. If you have any questions, please reach out to us.'
  };

  const detail = statusMessages[order.status] || `Your order status has been updated to ${order.status}.`;

  const bodyHtml = `
    <p style="margin:0 0 16px;font-size:14px;line-height:1.7;color:#4a463f;">
      Hello ${escapeHtml(order.name)}, there is an update on your Zenvora order <strong>${escapeHtml(order.orderNumber)}</strong>.
    </p>
    <div style="margin:22px 0;padding:20px;background:#f7f5f1;border:1px solid #e6dfd3;">
      <div style="font-size:10px;letter-spacing:1.5px;color:#85817a;text-transform:uppercase;margin-bottom:6px;">Current Status</div>
      <div style="font-size:22px;font-family:Georgia,'Times New Roman',serif;color:#211f1b;">${escapeHtml(order.status)}</div>
      <p style="margin:10px 0 0;font-size:13px;color:#4a463f;line-height:1.6;">${escapeHtml(detail)}</p>
    </div>
    <p style="margin:0;font-size:12px;color:#85817a;">
      Order Total: <strong>${escapeHtml(formatPkr(order.total))}</strong> · Delivery City: ${escapeHtml(order.city)}
    </p>
  `;

  return {
    subject: `Order ${order.orderNumber} Update: ${order.status} — Zenvora`,
    html: wrapLayout({
      preheader: `Your order ${order.orderNumber} is now ${order.status}`,
      heading: `Order status: ${order.status}`,
      badge: 'Order Update',
      bodyHtml
    }),
    text: `Hello ${order.name},\n\nYour Zenvora order ${order.orderNumber} status is now: ${order.status}.\n${detail}`
  };
}
