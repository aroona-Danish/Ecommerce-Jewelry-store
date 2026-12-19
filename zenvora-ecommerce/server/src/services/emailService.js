import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { EmailLog } from '../models/EmailLog.js';
import {
  buildOrderConfirmationEmail,
  buildOrderStatusEmail,
  buildVerificationEmail
} from './emailTemplates.js';

let cachedTransporter = null;
let transporterMode = 'uninitialized';

async function getTransporter() {
  if (cachedTransporter) {
    return { transporter: cachedTransporter, mode: transporterMode };
  }

  if (env.smtp.host && ((env.smtp.user && env.smtp.pass) || (!env.smtp.user && !env.smtp.pass))) {
    const smtpOptions = {
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000
    };
    // Local SMTP catchers such as Mailpit normally do not require authentication.
    if (env.smtp.user && env.smtp.pass) {
      smtpOptions.auth = { user: env.smtp.user, pass: env.smtp.pass };
    }
    cachedTransporter = nodemailer.createTransport(smtpOptions);
    transporterMode = 'smtp';
    return { transporter: cachedTransporter, mode: transporterMode };
  }

  // Fallback for local development / CI without external SMTP credentials
  cachedTransporter = nodemailer.createTransport({
    jsonTransport: true
  });
  transporterMode = 'preview';
  return { transporter: cachedTransporter, mode: transporterMode };
}

export function resetTransporterForTests() {
  cachedTransporter = null;
  transporterMode = 'uninitialized';
}

async function sendAndLog({ to, subject, html, text, type, relatedOrder = '' }) {
  try {
    const { transporter, mode } = await getTransporter();
    const info = await transporter.sendMail({
      from: env.smtp.from,
      to,
      subject,
      html,
      text
    });

    const previewUrl = mode === 'smtp' ? nodemailer.getTestMessageUrl(info) || '' : '';

    const log = await EmailLog.create({
      to,
      subject,
      type,
      status: mode === 'smtp' ? 'sent' : 'preview',
      messageId: info.messageId || '',
      previewUrl,
      html,
      relatedOrder
    });

    if (mode !== 'smtp') {
      console.log(`[Email:${type}] Preview email logged for ${to} (Subject: "${subject}")`);
    }

    return { ok: true, mode, logId: log.id, previewUrl };
  } catch (error) {
    console.error(`[Email:${type}] Failed sending to ${to}:`, error.message);
    try {
      await EmailLog.create({
        to,
        subject,
        type,
        status: 'failed',
        errorMessage: error.message,
        html,
        relatedOrder
      });
    } catch {
      // Avoid crashing request if logging fails
    }
    return { ok: false, mode: 'smtp', error: error.message };
  }
}

export async function sendVerificationEmail({ user, code, token }) {
  const verifyUrl = `${env.clientUrl.replace(/\/$/, '')}/verify-email?token=${encodeURIComponent(token)}`;
  const content = buildVerificationEmail({ name: user.name, code, verifyUrl });
  return sendAndLog({
    to: user.email,
    type: 'verification',
    ...content
  });
}

export async function sendOrderConfirmationEmail(order) {
  const content = buildOrderConfirmationEmail(order);
  return sendAndLog({
    to: order.email,
    type: 'order_confirmation',
    relatedOrder: order.orderNumber,
    ...content
  });
}

export async function sendOrderStatusEmail(order) {
  const content = buildOrderStatusEmail(order);
  return sendAndLog({
    to: order.email,
    type: 'order_status',
    relatedOrder: order.orderNumber,
    ...content
  });
}
