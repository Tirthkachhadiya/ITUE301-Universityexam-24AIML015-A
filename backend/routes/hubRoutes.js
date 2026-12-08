import express from 'express';
import Hub from '../models/Hub.js';
import authGuard from '../middleware/authGuard.js';
import authorize from '../middleware/authorize.js';

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const hubs = await Hub.find().sort({ city: 1, name: 1 });
    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
