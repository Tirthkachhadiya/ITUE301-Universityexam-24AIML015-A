const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

export default function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};

  if (typeof originHubId !== 'string' || originHubId.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'originHubId is required and must be a non-empty string.',
    });
  }

  if (
    typeof destinationCity !== 'string' ||
    destinationCity.trim().length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity is required and must be a non-empty string.',
    });
  }

  if (
    typeof weightKg !== 'number' ||
    !Number.isFinite(weightKg) ||
    weightKg <= 0
  ) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a valid number greater than 0.',
    });
  }

  if (!ALLOWED_SERVICE_TYPES.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'serviceType must be either "standard" or "express".',
    });
  }

  return next();
}
