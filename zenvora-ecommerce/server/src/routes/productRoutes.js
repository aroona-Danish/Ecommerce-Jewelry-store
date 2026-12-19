import express from 'express';
import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.js';

const router = express.Router();

function findBySkuOrId(id) {
  const clean = String(id || '').trim();
  if (mongoose.Types.ObjectId.isValid(clean)) {
    return Product.findOne({ $or: [{ _id: clean }, { sku: clean.toUpperCase() }] });
  }
  return Product.findOne({ sku: clean.toUpperCase() });
}

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      category,
      subcategory,
      search,
      best,
      featured,
      material,
      sort = 'featured',
      includeHidden
    } = req.query;

    const filter = {};
    const isAdmin = req.user?.role === 'admin';
    if (!(isAdmin && includeHidden === '1')) {
      filter.active = true;
    }
    if (category && category !== 'All') filter.category = category;
    if (subcategory && subcategory !== 'All') filter.subcategory = subcategory;
    if (material && material !== 'All') filter.material = material;
    if (best === '1') filter.bestseller = true;
    if (featured === '1') filter.featured = true;

    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: regex },
        { category: regex },
        { subcategory: regex },
        { material: regex },
        { color: regex },
        { sku: regex }
      ];
    }

    const sortMap = {
      featured: { featured: -1, bestseller: -1, createdAt: -1 },
      'price-low': { price: 1 },
      'price-high': { price: -1 },
      name: { name: 1 },
      newest: { createdAt: -1 }
    };

    const products = await Product.find(filter).sort(sortMap[sort] || sortMap.featured);
    res.json({ products });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const product = await findBySkuOrId(req.params.id);
    const isAdmin = req.user?.role === 'admin';
    if (!product || (!product.active && !isAdmin)) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json({ product });
  } catch (error) {
    next(error);
  }
});

router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const sku = String(req.body.sku || req.body.id || `ZV${Date.now().toString().slice(-6)}`).trim().toUpperCase();
    const product = await Product.create({
      sku,
      name: req.body.name,
      category: req.body.category,
      subcategory: req.body.subcategory || '',
      material: req.body.material || 'Gold Plated',
      color: req.body.color || 'Gold',
      price: Number(req.body.price),
      compareAtPrice: req.body.compareAtPrice ? Number(req.body.compareAtPrice) : null,
      stock: Number(req.body.stock ?? 0),
      image: req.body.image,
      description: req.body.description || '',
      active: req.body.active !== false,
      featured: Boolean(req.body.featured),
      bestseller: Boolean(req.body.bestseller)
    });
    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const product = await findBySkuOrId(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const fields = ['name', 'category', 'subcategory', 'material', 'color', 'image', 'description', 'active', 'featured', 'bestseller'];
    for (const key of fields) {
      if (req.body[key] !== undefined) {
        product[key] = req.body[key];
      }
    }
    if (req.body.price !== undefined) product.price = Number(req.body.price);
    if (req.body.compareAtPrice !== undefined) {
      product.compareAtPrice = req.body.compareAtPrice ? Number(req.body.compareAtPrice) : null;
    }
    if (req.body.stock !== undefined) product.stock = Number(req.body.stock);

    await product.save();
    res.json({ product });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/toggle', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const product = await findBySkuOrId(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    product.active = !product.active;
    await product.save();
    res.json({ product });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const product = await findBySkuOrId(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    await product.deleteOne();
    res.json({ message: 'Product deleted.' });
  } catch (error) {
    next(error);
  }
});

export default router;
