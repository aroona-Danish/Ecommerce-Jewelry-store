import express from 'express';
import { EmailLog } from '../models/EmailLog.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/stats', async (_req, res, next) => {
  try {
    const [totalProducts, visibleProducts, lowStockProducts, totalCustomers, orders, emailCount] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ active: true }),
      Product.find({ stock: { $lte: 5 } }).sort({ stock: 1 }).limit(8),
      User.countDocuments({ role: 'customer' }),
      Order.find().select('total status'),
      EmailLog.countDocuments()
    ]);

    const revenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + Number(o.total || 0), 0);

    res.json({
      stats: {
        totalProducts,
        visibleProducts,
        totalOrders: orders.length,
        pendingOrders: orders.filter((o) => o.status === 'Pending').length,
        revenue,
        totalCustomers,
        emailCount,
        lowStockProducts
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/customers', async (_req, res, next) => {
  try {
    const [customers, orderStats] = await Promise.all([
      User.find({ role: 'customer' }).sort({ createdAt: -1 }),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        {
          $group: {
            _id: '$customer',
            orderCount: { $sum: 1 },
            totalSpent: { $sum: '$total' }
          }
        }
      ])
    ]);

    const statsByCustomer = new Map(orderStats.map((s) => [String(s._id), s]));
    const enriched = customers.map((customer) => {
      const json = customer.toJSON();
      const stats = statsByCustomer.get(json.id) || { orderCount: 0, totalSpent: 0 };
      return {
        ...json,
        orderCount: stats.orderCount,
        totalSpent: stats.totalSpent
      };
    });

    res.json({ customers: enriched });
  } catch (error) {
    next(error);
  }
});

router.get('/emails', async (_req, res, next) => {
  try {
    const emails = await EmailLog.find().sort({ createdAt: -1 }).limit(50);
    res.json({ emails });
  } catch (error) {
    next(error);
  }
});

export default router;
