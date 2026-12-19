import express from 'express';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { sendOrderConfirmationEmail, sendOrderStatusEmail } from '../services/emailService.js';

const router = express.Router();

const FREE_SHIPPING_THRESHOLD = 5000;
const STANDARD_SHIPPING_FEE = 250;

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `ZV-${datePart}-${randomPart}`;
}

router.post('/', requireAuth, async (req, res, next) => {
  const decremented = [];

  try {
    const { name, email, phone, address, city, postalCode, notes, paymentMethod, items } = req.body;

    if (!name?.trim() || !email?.trim() || !phone?.trim() || !address?.trim() || !city?.trim()) {
      return res.status(400).json({ message: 'Please complete all required delivery details.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your bag is empty.' });
    }

    const orderItems = [];
    let subtotal = 0;

    // Atomically verify active status & reserve stock per item
    for (const rawItem of items) {
      const sku = String(rawItem.id || rawItem.productSku || '').trim().toUpperCase();
      const qty = Math.max(1, Math.floor(Number(rawItem.qty || 1)));

      const updatedProduct = await Product.findOneAndUpdate(
        { sku, active: true, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );

      if (!updatedProduct) {
        // Roll back previously reserved stock
        for (const prev of decremented) {
          await Product.updateOne({ sku: prev.sku }, { $inc: { stock: prev.qty } });
        }
        const existing = await Product.findOne({ sku });
        const label = existing ? existing.name : sku;
        return res.status(409).json({
          message: `${label} is no longer available in the requested quantity.`
        });
      }

      decremented.push({ sku: updatedProduct.sku, qty });
      orderItems.push({
        productSku: updatedProduct.sku,
        name: updatedProduct.name,
        image: updatedProduct.image,
        price: updatedProduct.price,
        qty
      });
      subtotal += updatedProduct.price * qty;
    }

    const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const total = subtotal + shippingFee;

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      customer: req.user._id,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      postalCode: String(postalCode || '').trim(),
      notes: String(notes || '').trim(),
      paymentMethod: paymentMethod === 'Card Demo' ? 'Card Demo' : 'Cash on Delivery',
      items: orderItems,
      subtotal,
      shippingFee,
      total,
      status: 'Pending',
      statusHistory: [{ status: 'Pending', note: 'Order placed by customer' }]
    });

    const emailResult = await sendOrderConfirmationEmail(order);
    if (emailResult.ok) {
      order.confirmationEmailSent = true;
      order.confirmationEmailId = emailResult.logId || null;
      await order.save();
    }

    res.status(201).json({
      order: order.toJSON(),
      emailDelivery: {
        sent: emailResult.ok,
        mode: emailResult.mode || 'preview',
        recipient: order.email
      }
    });
  } catch (error) {
    for (const prev of decremented) {
      await Product.updateOne({ sku: prev.sku }, { $inc: { stock: prev.qty } }).catch(() => {});
    }
    next(error);
  }
});

router.get('/my', requireAuth, async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
});

router.post('/:orderNumber/resend-confirmation', requireAuth, async (req, res, next) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber });
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    const isOwner = order.customer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const emailResult = await sendOrderConfirmationEmail(order);
    if (emailResult.ok) {
      order.confirmationEmailSent = true;
      order.confirmationEmailId = emailResult.logId || order.confirmationEmailId;
      await order.save();
    }

    res.json({
      message: 'Confirmation email sent.',
      emailDelivery: {
        sent: emailResult.ok,
        mode: emailResult.mode || 'preview',
        recipient: order.email
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
});

router.patch('/:orderNumber/status', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const nextStatus = req.body.status;
    const allowed = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(nextStatus)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }

    const order = await Order.findOne({ orderNumber: req.params.orderNumber });
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const previousStatus = order.status;
    if (previousStatus === nextStatus) {
      return res.json({ order: order.toJSON() });
    }

    // Restore stock when cancelling an active order
    if (previousStatus !== 'Cancelled' && nextStatus === 'Cancelled') {
      for (const item of order.items) {
        await Product.updateOne({ sku: item.productSku }, { $inc: { stock: item.qty } });
      }
    }

    order.status = nextStatus;
    order.statusHistory.push({
      status: nextStatus,
      note: req.body.note || `Updated by admin from ${previousStatus}`
    });
    await order.save();

    let emailResult = { ok: false };
    if (req.body.notifyCustomer !== false) {
      emailResult = await sendOrderStatusEmail(order);
    }

    res.json({
      order: order.toJSON(),
      emailDelivery: { sent: emailResult.ok, mode: emailResult.mode || 'preview' }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
