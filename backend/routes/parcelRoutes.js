import crypto from 'node:crypto';
import express from 'express';
import Customer from '../models/Customer.js';
import Hub from '../models/Hub.js';
import Parcel from '../models/Parcel.js';
import parcelEvents from '../events/parcelEvents.js';
import authGuard from '../middleware/authGuard.js';
import authorize from '../middleware/authorize.js';
import validateParcel from '../middleware/validateParcel.js';

const router = express.Router();

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  return Math.round(serviceType === 'express' ? base * 1.5 : base);
}

function generateTrackingId() {
  const suffix = crypto.randomInt(1000, 9999);
  return `SP${Date.now()}${suffix}`;
}

router.post(
  '/',
  authGuard,
  authorize('customer'),
  validateParcel,
  async (req, res, next) => {
    try {
      const {
        originHubId,
        destinationCity,
        weightKg,
        serviceType = 'standard',
      } = req.body;

      const hub = await Hub.findById(originHubId);
      if (!hub || !hub.isOperational) {
        return res.status(400).json({
          success: false,
          message: 'Origin hub does not exist or is not operational.',
        });
      }

      // Charge is always computed server-side, ignoring any client-supplied charge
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

      const customer = await Customer.findById(req.user.id)
        .select('email')
        .lean();

      parcelEvents.emit('parcel-booked', {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer?.email || '',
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
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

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
    const parcel = await Parcel.findById(req.params.id);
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
      return res.status(400).json({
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
      const parcel = await Parcel.findById(req.params.id);
      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: 'Parcel not found.',
        });
      }

      const currentIndex = FLOW.indexOf(parcel.status);
      if (currentIndex === -1 || currentIndex === FLOW.length - 1) {
        return res.status(400).json({
          success: false,
          message: `Parcel with status "${parcel.status}" cannot be advanced.`,
        });
      }

      const nextStatus =
        req.body?.status !== undefined
          ? req.body.status
          : FLOW[currentIndex + 1];
      const nextIndex = FLOW.indexOf(nextStatus);

      if (nextIndex !== currentIndex + 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from "${parcel.status}" to "${nextStatus}". Expected "${FLOW[currentIndex + 1]}".`,
        });
      }

      parcel.status = nextStatus;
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
