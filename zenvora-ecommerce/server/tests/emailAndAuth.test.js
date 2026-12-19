import assert from 'node:assert/strict';
import http from 'node:http';
import { PassThrough } from 'node:stream';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { signToken } from '../src/middleware/auth.js';
import {
  buildOrderConfirmationEmail,
  buildOrderStatusEmail,
  buildVerificationEmail
} from '../src/services/emailTemplates.js';

function dispatch(app, { method = 'GET', path, body, headers = {} }) {
  return new Promise((resolve, reject) => {
    const socket = new PassThrough();
    socket.remoteAddress = '127.0.0.1';

    const req = new http.IncomingMessage(socket);
    req.method = method;
    req.url = path;

    const payload = body !== undefined ? Buffer.from(JSON.stringify(body), 'utf8') : null;
    req.headers = {
      host: 'localhost',
      'content-type': 'application/json',
      ...(payload ? { 'content-length': String(payload.length) } : {}),
      ...Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]))
    };

    const res = new http.ServerResponse(req);
    const chunks = [];
    res.write = (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      return true;
    };
    res.end = (chunk) => {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      let data = null;
      try {
        data = raw ? JSON.parse(raw) : null;
      } catch {
        data = raw;
      }
      resolve({ status: res.statusCode, data });
    };

    app.handle(req, res, reject);

    if (payload) req.push(payload);
    req.push(null);
  });
}

test('Email templates escape HTML and render order details accurately', () => {
  const verify = buildVerificationEmail({
    name: '<script>alert(1)</script> Ayesha',
    code: '482910',
    verifyUrl: 'https://zenvora.store/verify-email?token=abc123'
  });

  assert.equal(verify.subject, 'Confirm your Zenvora account email');
  assert.ok(verify.html.includes('482910'));
  assert.ok(!verify.html.includes('<script>alert(1)</script>'));
  assert.ok(verify.html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));

  const orderEmail = buildOrderConfirmationEmail({
    orderNumber: 'ZV-20261211-1001',
    name: 'Ayesha Khan',
    email: 'ayesha@example.com',
    phone: '0300-1234567',
    address: '12 Gulberg III',
    city: 'Lahore',
    postalCode: '54660',
    paymentMethod: 'Cash on Delivery',
    status: 'Pending',
    subtotal: 4300,
    shippingFee: 250,
    total: 4550,
    items: [
      { productSku: 'ZV1001', name: 'Golden Aura Hoops', price: 1850, qty: 1 },
      { productSku: 'ZV1002', name: 'Celeste Double Chain', price: 2450, qty: 1 }
    ]
  });

  assert.ok(orderEmail.subject.includes('ZV-20261211-1001'));
  assert.ok(orderEmail.html.includes('Golden Aura Hoops'));
  assert.ok(orderEmail.html.includes('4,550'));
  assert.ok(orderEmail.text.includes('ZV-20261211-1001'));

  const statusEmail = buildOrderStatusEmail({
    orderNumber: 'ZV-20261211-1001',
    name: 'Ayesha Khan',
    status: 'Shipped',
    total: 4550,
    city: 'Lahore'
  });
  assert.ok(statusEmail.subject.includes('Shipped'));
  assert.ok(statusEmail.html.includes('on its way'));
});

test('JWT signing and password hashing work securely', async () => {
  const hash = await bcrypt.hash('StrongPass123!', 10);
  assert.ok(await bcrypt.compare('StrongPass123!', hash));
  assert.equal(await bcrypt.compare('WrongPass', hash), false);

  const token = signToken({
    id: '507f1f77bcf86cd799439011',
    email: 'test@zenvora.demo',
    role: 'customer'
  });
  const decoded = jwt.verify(token, env.jwtSecret);
  assert.equal(decoded.sub, '507f1f77bcf86cd799439011');
  assert.equal(decoded.role, 'customer');
});

test('Express app enforces auth guards and returns structured JSON errors', async () => {
  const app = createApp();

  const missing = await dispatch(app, { path: '/api/does-not-exist' });
  assert.equal(missing.status, 404);
  assert.equal(missing.data.message, 'API route not found.');

  const unauthOrders = await dispatch(app, { path: '/api/orders/my' });
  assert.equal(unauthOrders.status, 401);

  const unauthAdmin = await dispatch(app, { path: '/api/admin/stats' });
  assert.equal(unauthAdmin.status, 401);

  const badRegister = await dispatch(app, {
    method: 'POST',
    path: '/api/auth/register',
    body: { name: 'A', email: 'invalid', password: '123' }
  });
  assert.equal(badRegister.status, 400);

  const health = await dispatch(app, { path: '/api/health' });
  assert.equal(health.status, 503);
  assert.equal(health.data.database, 'disconnected');
});
