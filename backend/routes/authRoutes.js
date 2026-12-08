import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Customer from '../models/Customer.js';

const router = express.Router();

function sanitizeCustomer(doc) {
  return {
    _id: doc._id,
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    role: doc.role,
  };
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      password.length < 6 ||
      typeof phone !== 'string' ||
      !phone.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          'name, email, phone, and password (min 6 characters) are required.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await Customer.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A customer with this email already exists.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Role is always forced to 'customer' regardless of client payload
    const customer = await Customer.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone.trim(),
      role: 'customer',
    });

    return res.status(201).json({
      success: true,
      customer: sanitizeCustomer(customer),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const customer = await Customer.findOne({ email: normalizedEmail }).select(
      '+password'
    );

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await bcrypt.compare(password, customer.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const jwtSecret = process.env.JWT_SECRET || 'swiftparcel_dev_secret';
    const token = jwt.sign(
      { id: customer._id.toString(), role: customer.role },
      jwtSecret,
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      success: true,
      token,
      role: customer.role,
      customer: sanitizeCustomer(customer),
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
