import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../../..');

// Load root .env first, then server/.env if present
dotenv.config({ path: path.join(rootDir, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

export const env = {
  nodeEnv,
  isProduction,
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/zenvora',
  jwtSecret: process.env.JWT_SECRET || 'zenvora-dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminName: process.env.ADMIN_NAME || 'Zenvora Admin',
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@zenvora.demo').toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin123!',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'Zenvora Jewelry <no-reply@zenvora.store>'
  }
};

export function validateProductionEnv() {
  if (!env.isProduction) return;
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes('replace-with')) {
    console.warn('[SECURITY WARNING] JWT_SECRET should be set to a strong random value in production.');
  }
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI must be set in production.');
  }
}
