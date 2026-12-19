import express from 'express';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = express.Router();

function toSlug(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

router.get('/', async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ displayOrder: 1, name: 1 });
    res.json({ categories });
  } catch (error) {
    next(error);
  }
});

router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const exists = await Category.findOne({ name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
    if (exists) {
      return res.status(409).json({ message: 'That category already exists.' });
    }

    const count = await Category.countDocuments();
    const category = await Category.create({
      name,
      slug: toSlug(name) || `category-${Date.now()}`,
      subcategories: Array.isArray(req.body.subcategories) ? req.body.subcategories : [],
      image: req.body.image || '',
      displayOrder: count + 1
    });

    res.status(201).json({ category });
  } catch (error) {
    next(error);
  }
});

router.post('/:name/subcategories', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const categoryName = decodeURIComponent(req.params.name);
    const subName = String(req.body.name || '').trim();
    if (!subName) {
      return res.status(400).json({ message: 'Subcategory name is required.' });
    }

    const category = await Category.findOne({ name: categoryName });
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    if (category.subcategories.some((s) => s.toLowerCase() === subName.toLowerCase())) {
      return res.status(409).json({ message: 'That subcategory already exists.' });
    }

    category.subcategories.push(subName);
    await category.save();
    res.status(201).json({ category });
  } catch (error) {
    next(error);
  }
});

router.delete('/:name', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const categoryName = decodeURIComponent(req.params.name);
    const inUse = await Product.countDocuments({ category: categoryName });
    if (inUse > 0) {
      return res.status(400).json({ message: 'Move or delete this category’s products before deleting it.' });
    }

    const deleted = await Category.findOneAndDelete({ name: categoryName });
    if (!deleted) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    res.json({ message: 'Category deleted.' });
  } catch (error) {
    next(error);
  }
});

export default router;
