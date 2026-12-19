import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { defaultCategories, defaultProducts } from './seedData.js';

export async function seedDatabase({ force = false } = {}) {
  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0 || force) {
    for (const cat of defaultCategories) {
      await Category.updateOne(
        { slug: cat.slug },
        { $setOnInsert: cat },
        { upsert: true }
      );
    }
  }

  const productCount = await Product.countDocuments();
  if (productCount === 0 || force) {
    for (const prod of defaultProducts) {
      await Product.updateOne(
        { sku: prod.sku },
        { $setOnInsert: prod },
        { upsert: true }
      );
    }
  }

  const existingAdmin = await User.findOne({ email: env.adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.adminPassword, 12);
    await User.create({
      name: env.adminName,
      email: env.adminEmail,
      phone: '',
      passwordHash,
      role: 'admin',
      isVerified: true
    });
    console.log(`[Seed] Created admin account (${env.adminEmail})`);
  }
}
