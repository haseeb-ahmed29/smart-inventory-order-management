const nodemailer = require("nodemailer");

const createTransporter = () => {
  const port = Number(process.env.SMTP_PORT) || 587;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const wrapHtmlTemplate = (title, bodyHtml) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  </head>
  <body style="margin:0;padding:0;background-color:#F1F5F9;font-family:'Segoe UI',Roboto,Arial,sans-serif;color:#1E293B;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:28px 12px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid #E2E8F0;box-shadow:0 4px 12px rgba(11,41,75,0.06);">
            <tr>
              <td style="background:#0B294B;padding:24px 28px;border-bottom:4px solid #01AB96;">
                <h1 style="margin:0;color:#FFFFFF;font-size:20px;font-weight:700;letter-spacing:0.2px;">
                  Smart Inventory <span style="color:#01AB96;">&amp;</span> Order Management
                </h1>
                <p style="margin:4px 0 0;color:#CBD5E1;font-size:13px;">${title}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="background:#F8FAFC;padding:16px 28px;border-top:1px solid #E2E8F0;text-align:center;color:#64748B;font-size:12px;">
                &copy; ${new Date().getFullYear()} Smart Inventory &amp; Order Management System. All rights reserved.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

const sendEmail = async ({ to, subject, title, html }) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn(`[Email Skipped] SMTP credentials not configured. Intended for ${to}: ${subject}`);
    return { skipped: true };
  }

  const transporter = createTransporter();
  const fromName = process.env.SMTP_FROM_NAME || "Smart Inventory & Order System";
  const info = await transporter.sendMail({
    from: `"${fromName}" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html: wrapHtmlTemplate(title || subject, html),
  });
  return info;
};

// 1. User Signup -> Account verification link
const sendVerificationEmail = async (user, verifyUrl) => {
  await sendEmail({
    to: user.email,
    subject: "Verify Your Account - Smart Inventory System",
    title: "Account Email Verification",
    html: `
      <p style="margin-top:0;font-size:15px;">Hello <strong>${user.name}</strong>,</p>
      <p style="font-size:14px;line-height:1.6;color:#475569;">
        Thank you for registering with Smart Inventory &amp; Order Management System. Please verify your email address by clicking the button below:
      </p>
      <div style="text-align:center;margin:26px 0;">
        <a href="${verifyUrl}" style="background:#01AB96;color:#FFFFFF;padding:12px 26px;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;display:inline-block;">
          Verify Email Address
        </a>
      </div>
      <p style="font-size:12px;color:#64748B;">This verification link will expire in 24 hours. If the button does not work, paste this link into your browser:<br/><a href="${verifyUrl}" style="color:#0B294B;">${verifyUrl}</a></p>
    `,
  });
};

// 2. Email Verification -> Confirm successful verification
const sendVerificationSuccessEmail = async (user) => {
  await sendEmail({
    to: user.email,
    subject: "Email Verified Successfully - Smart Inventory System",
    title: "Welcome Aboard!",
    html: `
      <p style="margin-top:0;font-size:15px;">Hello <strong>${user.name}</strong>,</p>
      <p style="font-size:14px;line-height:1.6;color:#475569;">
        Your email address has been <strong style="color:#059669;">successfully verified</strong>. You can now log in, browse available products, and place orders anytime.
      </p>
      <div style="text-align:center;margin:24px 0;">
        <a href="${process.env.CLIENT_URL || "http://localhost:5173"}/login" style="background:#0B294B;color:#FFFFFF;padding:11px 24px;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;display:inline-block;">
          Go to Login
        </a>
      </div>
    `,
  });
};

// 3. Forgot Password -> Password reset link
const sendPasswordResetEmail = async (user, resetUrl) => {
  await sendEmail({
    to: user.email,
    subject: "Password Reset Request - Smart Inventory System",
    title: "Reset Your Password",
    html: `
      <p style="margin-top:0;font-size:15px;">Hello <strong>${user.name}</strong>,</p>
      <p style="font-size:14px;line-height:1.6;color:#475569;">
        We received a request to reset your password. Click the button below to choose a new password:
      </p>
      <div style="text-align:center;margin:26px 0;">
        <a href="${resetUrl}" style="background:#2563EB;color:#FFFFFF;padding:12px 26px;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;display:inline-block;">
          Reset Password
        </a>
      </div>
      <p style="font-size:12px;color:#64748B;">This link expires in 30 minutes. If you did not request a password reset, please ignore this email.</p>
    `,
  });
};

// 4. Password Reset / Changed -> Notify user about password change
const sendPasswordChangedEmail = async (user) => {
  await sendEmail({
    to: user.email,
    subject: "Password Changed Successfully - Smart Inventory System",
    title: "Security Notification",
    html: `
      <p style="margin-top:0;font-size:15px;">Hello <strong>${user.name}</strong>,</p>
      <p style="font-size:14px;line-height:1.6;color:#475569;">
        This is a confirmation that the password for your account (<strong>${user.email}</strong>) was recently updated.
      </p>
      <p style="font-size:13px;color:#DC2626;background:#FEE2E2;padding:10px 14px;border-radius:6px;">
        If you did not make this change, please contact the administrator immediately.
      </p>
    `,
  });
};

// 5. Order Placement -> Send order confirmation
const sendOrderConfirmationEmail = async (user, order) => {
  const rows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 10px;border-bottom:1px solid #E2E8F0;font-size:13px;">${item.name}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #E2E8F0;text-align:center;font-size:13px;">${item.quantity}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #E2E8F0;text-align:right;font-size:13px;">$${(item.price * item.quantity).toFixed(2)}</td>
      </tr>`
    )
    .join("");

  await sendEmail({
    to: user.email,
    subject: `Order Confirmed #${order.orderNumber} - Smart Inventory System`,
    title: "Order Confirmation",
    html: `
      <p style="margin-top:0;font-size:15px;">Hello <strong>${user.name}</strong>,</p>
      <p style="font-size:14px;color:#475569;">Thank you for your order! Your order <strong>#${order.orderNumber}</strong> has been received and is currently <span style="background:#FEF3C7;color:#92400E;padding:2px 8px;border-radius:12px;font-weight:600;font-size:12px;">${order.status}</span>.</p>
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:18px 0;border:1px solid #E2E8F0;">
        <thead>
          <tr style="background:#F1F5F9;">
            <th align="left" style="padding:9px 10px;font-size:12px;color:#475569;">Product</th>
            <th align="center" style="padding:9px 10px;font-size:12px;color:#475569;">Qty</th>
            <th align="right" style="padding:9px 10px;font-size:12px;color:#475569;">Subtotal</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
        <tfoot>
          <tr style="background:#F8FAFC;">
            <td colspan="2" style="padding:10px;font-weight:700;font-size:14px;">Total Amount</td>
            <td align="right" style="padding:10px;font-weight:700;font-size:14px;color:#0B294B;">$${order.totalAmount.toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>
      <p style="font-size:13px;color:#475569;"><strong>Shipping Address:</strong> ${order.shippingAddress}<br/><strong>Contact:</strong> ${order.contactPhone}</p>
    `,
  });
};

// 6. Order Status Update -> Notify customer about order progress
const sendOrderStatusUpdateEmail = async (user, order) => {
  const statusStyles = {
    Pending: "background:#FEF3C7;color:#92400E;",
    Processing: "background:#E0F2FE;color:#075985;",
    Shipped: "background:#DBEAFE;color:#1E40AF;",
    Delivered: "background:#D1FAE5;color:#065F46;",
    Cancelled: "background:#FEE2E2;color:#991B1B;",
  };
  const badgeStyle = statusStyles[order.status] || "background:#F1F5F9;color:#334155;";

  await sendEmail({
    to: user.email,
    subject: `Order #${order.orderNumber} Status Updated: ${order.status}`,
    title: "Order Status Update",
    html: `
      <p style="margin-top:0;font-size:15px;">Hello <strong>${user.name}</strong>,</p>
      <p style="font-size:14px;line-height:1.6;color:#475569;">
        The status of your order <strong>#${order.orderNumber}</strong> (Total: <strong>$${order.totalAmount.toFixed(2)}</strong>) has been updated to:
      </p>
      <div style="margin:20px 0;">
        <span style="${badgeStyle}padding:8px 18px;border-radius:20px;font-weight:700;font-size:14px;display:inline-block;">
          ${order.status}
        </span>
      </div>
      <p style="font-size:13px;color:#64748B;">Log in to your dashboard anytime to view complete order details and tracking history.</p>
    `,
  });
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendVerificationSuccessEmail,
  sendPasswordResetEmail,
  sendPasswordChangedEmail,
  sendOrderConfirmationEmail,
  sendOrderStatusUpdateEmail,
};
