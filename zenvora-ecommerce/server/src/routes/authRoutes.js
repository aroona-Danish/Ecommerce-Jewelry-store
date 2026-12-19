import crypto from 'crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { sendVerificationEmail } from '../services/emailService.js';

const router = express.Router();

function createVerificationCredentials() {
  const code = String(crypto.randomInt(100000, 1000000));
  const token = crypto.randomBytes(24).toString('hex');
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return { code, token, expires };
}

router.post('/register', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const phone = String(req.body.phone || '').trim();
    const password = String(req.body.password || '');

    if (name.length < 2) {
      return res.status(400).json({ message: 'Please enter your full name (at least 2 characters).' });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must contain at least 8 characters.' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'This email already has an account. Please sign in.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const { code, token: verifyToken, expires } = createVerificationCredentials();

    const user = await User.create({
      name,
      email,
      phone,
      passwordHash,
      role: 'customer',
      isVerified: false,
      verificationCode: code,
      verificationToken: verifyToken,
      verificationExpires: expires
    });

    const emailResult = await sendVerificationEmail({ user, code, token: verifyToken });
    const jwtToken = signToken(user);

    res.status(201).json({
      token: jwtToken,
      user: user.toJSON(),
      emailDelivery: {
        sent: emailResult.ok,
        mode: emailResult.mode || 'preview'
      }
    });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Account not found or password is incorrect.' });
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      return res.status(401).json({ message: 'Account not found or password is incorrect.' });
    }

    const jwtToken = signToken(user);
    res.json({
      token: jwtToken,
      user: user.toJSON()
    });
  } catch (error) {
    next(error);
  }
});

router.post('/verify-email', async (req, res, next) => {
  try {
    const token = String(req.body.token || '').trim();
    const code = String(req.body.code || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();

    if (!token && (!code || !email)) {
      return res.status(400).json({ message: 'Verification token or email and 6-digit code are required.' });
    }

    const query = token ? { verificationToken: token } : { email };
    const user = await User.findOne(query).select('+verificationCode +verificationToken +verificationExpires');

    if (!user) {
      return res.status(404).json({ message: 'Verification record not found.' });
    }

    if (user.isVerified) {
      return res.json({ message: 'Your email is already verified.', user: user.toJSON() });
    }

    if (!user.verificationExpires || user.verificationExpires < new Date()) {
      return res.status(400).json({ message: 'Verification code has expired. Please request a new one.' });
    }

    if (!token && user.verificationCode !== code) {
      return res.status(400).json({ message: 'Invalid verification code.' });
    }

    user.isVerified = true;
    user.verificationCode = undefined;
    user.verificationToken = undefined;
    user.verificationExpires = undefined;
    await user.save();

    res.json({
      message: 'Email confirmed successfully.',
      user: user.toJSON()
    });
  } catch (error) {
    next(error);
  }
});

router.post('/resend-verification', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+verificationCode +verificationToken +verificationExpires');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (user.isVerified) {
      return res.json({ message: 'Your email is already verified.', user: user.toJSON() });
    }

    const { code, token, expires } = createVerificationCredentials();
    user.verificationCode = code;
    user.verificationToken = token;
    user.verificationExpires = expires;
    await user.save();

    const emailResult = await sendVerificationEmail({ user, code, token });
    res.json({
      message: 'A new confirmation email has been sent.',
      emailDelivery: {
        sent: emailResult.ok,
        mode: emailResult.mode || 'preview'
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user.toJSON() });
});

router.put('/me', requireAuth, async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim();
      if (name.length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters.' });
      }
      updates.name = name;
    }
    if (req.body.phone !== undefined) {
      updates.phone = String(req.body.phone).trim();
    }
    if (req.body.defaultAddress !== undefined && typeof req.body.defaultAddress === 'object') {
      updates.defaultAddress = {
        address: String(req.body.defaultAddress.address || '').trim(),
        city: String(req.body.defaultAddress.city || '').trim(),
        postalCode: String(req.body.defaultAddress.postalCode || '').trim(),
        country: String(req.body.defaultAddress.country || 'Pakistan').trim()
      };
    }

    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true, runValidators: true });
    res.json({ user: user.toJSON() });
  } catch (error) {
    next(error);
  }
});

router.post('/wishlist/:sku', requireAuth, async (req, res, next) => {
  try {
    const sku = String(req.params.sku || '').trim().toUpperCase();
    const user = await User.findById(req.user._id);
    const exists = user.wishlist.includes(sku);
    user.wishlist = exists ? user.wishlist.filter((item) => item !== sku) : [...user.wishlist, sku];
    await user.save();
    res.json({ wishlist: user.wishlist });
  } catch (error) {
    next(error);
  }
});

export default router;
