// utils/email.js — Transactional email service
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host:   process.env.EMAIL_HOST   || 'smtp.gmail.com',
  port:   Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const FROM = process.env.EMAIL_FROM || 'Cuddle & Co. <hello@cuddleandco.in>';

const sendMail = async ({ to, subject, html }) => {
  return transporter.sendMail({ from: FROM, to, subject, html });
};

// ── Templates ──────────────────────────────────────────────────
exports.sendWelcomeEmail = (user) => sendMail({
  to: user.email,
  subject: '🐻 Welcome to Cuddle & Co.!',
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#FDF8F3;padding:40px;border-radius:16px">
      <div style="text-align:center;margin-bottom:32px">
        <div style="font-size:60px">🧸</div>
        <h1 style="color:#4A2E26;font-size:28px;margin:12px 0">Welcome, ${user.firstName}!</h1>
      </div>
      <p style="color:#6B4C42;line-height:1.7">You've just joined the Cuddle & Co. family — thousands of bear lovers who believe in the power of a warm hug.</p>
      <p style="color:#6B4C42;line-height:1.7">As a welcome gift, use code <strong style="color:#C4826A">FIRST200</strong> for ₹200 off your first order.</p>
      <div style="text-align:center;margin:32px 0">
        <a href="${process.env.CLIENT_ORIGIN}/shop" style="background:#4A2E26;color:#FDF8F3;padding:16px 32px;border-radius:100px;text-decoration:none;font-weight:600">Shop Now →</a>
      </div>
      <p style="color:#9B7B72;font-size:13px;text-align:center">Questions? Reply to this email or contact hello@cuddleandco.in</p>
    </div>
  `,
});

exports.sendOrderConfirmation = (order, user) => sendMail({
  to: user.email,
  subject: `🎉 Order Confirmed: ${order.orderNumber}`,
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#FDF8F3;padding:40px;border-radius:16px">
      <div style="text-align:center;margin-bottom:24px">
        <div style="font-size:48px">🎉</div>
        <h1 style="color:#4A2E26">Your order is confirmed!</h1>
        <p style="color:#6B4C42">Order ${order.orderNumber}</p>
      </div>
      <div style="background:white;border-radius:12px;padding:24px;margin-bottom:24px">
        ${order.items.map(i => `
          <div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #F9E8E0">
            <span>${i.emoji} ${i.name} × ${i.qty}</span>
            <strong>₹${(i.price * i.qty).toLocaleString()}</strong>
          </div>
        `).join('')}
        <div style="display:flex;justify-content:space-between;padding:12px 0;font-size:18px;font-weight:700;color:#4A2E26">
          <span>Total</span><span>₹${order.total.toLocaleString()}</span>
        </div>
      </div>
      <div style="background:#E8F5E9;border-radius:12px;padding:16px;text-align:center;color:#2E7D32">
        📦 Estimated delivery: ${order.estimatedDelivery?.toDateString() || '3-5 business days'}
      </div>
      <p style="color:#9B7B72;font-size:13px;text-align:center;margin-top:24px">Thank you for shopping with Cuddle & Co. 🐻</p>
    </div>
  `,
});

exports.sendPasswordReset = (user, resetUrl) => sendMail({
  to: user.email,
  subject: '🔑 Reset Your Cuddle & Co. Password',
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#FDF8F3;padding:40px;border-radius:16px">
      <h2 style="color:#4A2E26;text-align:center">Password Reset Request</h2>
      <p style="color:#6B4C42;line-height:1.7">Hi ${user.firstName}, we received a request to reset your password. Click the button below — this link expires in 1 hour.</p>
      <div style="text-align:center;margin:32px 0">
        <a href="${resetUrl}" style="background:#C4826A;color:white;padding:16px 32px;border-radius:100px;text-decoration:none;font-weight:600">Reset Password →</a>
      </div>
      <p style="color:#9B7B72;font-size:13px">If you didn't request this, please ignore this email. Your password won't change.</p>
    </div>
  `,
});

exports.sendShippingUpdate = (order, user) => sendMail({
  to: user.email,
  subject: `🚚 Your order ${order.orderNumber} is on its way!`,
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#FDF8F3;padding:40px;border-radius:16px">
      <div style="text-align:center;margin-bottom:24px">
        <div style="font-size:48px">🚚</div>
        <h1 style="color:#4A2E26">Your bears are on their way!</h1>
      </div>
      <div style="background:white;border-radius:12px;padding:24px;text-align:center">
        <p style="color:#6B4C42">Tracking Number: <strong>${order.trackingNumber || 'Will be updated shortly'}</strong></p>
        ${order.trackingUrl ? `<a href="${order.trackingUrl}" style="color:#C4826A">Track your order →</a>` : ''}
      </div>
    </div>
  `,
});
