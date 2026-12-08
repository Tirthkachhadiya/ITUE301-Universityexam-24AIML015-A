import crypto from 'node:crypto';
import express from 'express';
import mongoose from 'mongoose';
import Hub from '../models/Hub.js';
import Parcel from '../models/Parcel.js';
import authGuard from '../middleware/authGuard.js';
import authorize from '../middleware/authorize.js';
import validateParcel from '../middleware/validateParcel.js';

const router = express.Router();

const NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  return Math.round(serviceType === 'express' ? base * 1.5 : base);
}

function generateTrackingId() {
  const suffix = crypto.randomInt(1000, 9999);
  const stamp = Date.now().toString(36).toUpperCase();
  return `SP-${stamp}-${suffix}`;
}

router.post(
  '/',
  authGuard,
  authorize('customer'),
  validateParcel,
  async (req, res, next) => {
    try {
      const { originHubId, destinationCity, weightKg, serviceType } = req.body;

      if (!mongoose.isValidObjectId(originHubId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid originHubId.',
        });
      }

      const hub = await Hub.findById(originHubId);
      if (!hub) {
        return res.status(404).json({
          success: false,
          message: 'Origin hub not found.',
        });
      }

      if (!hub.isOperational) {
        return res.status(400).json({
          success: false,
          message: 'Selected origin hub is currently not operational.',
        });
      }

      const parcel = await Parcel.create({
        trackingId: generateTrackingId(),
        customerId: req.user.id,
        originHubId: hub._id,
        destinationCity: destinationCity.trim(),
        weightKg,
        serviceType,
        charge: calculateCharge(weightKg, serviceType),
        status: 'booked',
      });

      return res.status(201).json({
        success: true,
        parcel,
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id }).sort({
      createdAt: -1,
    });
    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parcel ID.',
      });
    }

    const parcel = await Parcel.findById(id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: only the parcel owner can cancel this parcel.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(409).json({
        success: false,
        message: `Only booked parcels can be cancelled (current status: ${parcel.status}).`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
});

router.patch(
  '/:id/status',
  authGuard,
  authorize('agent'),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid parcel ID.',
        });
      }

      const parcel = await Parcel.findById(id);
      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: 'Parcel not found.',
        });
      }

      const expectedNext = NEXT_STATUS[parcel.status];
      if (!expectedNext) {
        return res.status(409).json({
          success: false,
          message: `Parcel with status "${parcel.status}" cannot be moved to a next status.`,
        });
      }

      if (req.body?.status && req.body.status !== expectedNext) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from "${parcel.status}" to "${req.body.status}". Expected "${expectedNext}".`,
        });
      }

      parcel.status = expectedNext;
      await parcel.save();

      return res.status(200).json({
        success: true,
        parcel,
      });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
