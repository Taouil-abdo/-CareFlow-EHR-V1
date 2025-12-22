import Pharmacy from '../models/pharmacy.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/appError.js';

// Create pharmacy (Admin only)
export const createPharmacy = asyncHandler(async (req, res, next) => {
  const pharmacy = await Pharmacy.create(req.body);

  res.status(201).json({
    status: 'success',
    message: 'Pharmacy created successfully',
    data: {
      pharmacy
    }
  });
});

// Get all pharmacies
export const getAllPharmacies = asyncHandler(async (req, res, next) => {
  const { status, search } = req.query;

  let filter = {};
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { address: { $regex: search, $options: 'i' } }
    ];
  }

  const pharmacies = await Pharmacy.find(filter)
    .populate('pharmacistId', 'fullName email')
    .sort({ name: 1 });

  res.status(200).json({
    status: 'success',
    results: pharmacies.length,
    data: {
      pharmacies
    }
  });
});

// Get pharmacy by ID
export const getPharmacyById = asyncHandler(async (req, res, next) => {
  const pharmacy = await Pharmacy.findById(req.params.id)
    .populate('pharmacistId', 'fullName email phoneNumber');

  if (!pharmacy) {
    return next(new AppError('Pharmacy not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      pharmacy
    }
  });
});

// Update pharmacy
export const updatePharmacy = asyncHandler(async (req, res, next) => {
  const pharmacy = await Pharmacy.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!pharmacy) {
    return next(new AppError('Pharmacy not found', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'Pharmacy updated successfully',
    data: {
      pharmacy
    }
  });
});

// Delete pharmacy (soft delete - set status to inactive)
export const deletePharmacy = asyncHandler(async (req, res, next) => {
  const pharmacy = await Pharmacy.findByIdAndUpdate(
    req.params.id,
    { status: 'inactive' },
    { new: true }
  );

  if (!pharmacy) {
    return next(new AppError('Pharmacy not found', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'Pharmacy deactivated successfully',
    data: {
      pharmacy
    }
  });
});

// Get nearby pharmacies (using geospatial query)
export const getNearbyPharmacies = asyncHandler(async (req, res, next) => {
  const { longitude, latitude, maxDistance = 5000 } = req.query; // maxDistance in meters

  if (!longitude || !latitude) {
    return next(new AppError('Please provide longitude and latitude', 400));
  }

  const pharmacies = await Pharmacy.find({
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [parseFloat(longitude), parseFloat(latitude)]
        },
        $maxDistance: parseInt(maxDistance)
      }
    },
    status: 'active'
  }).limit(10);

  res.status(200).json({
    status: 'success',
    results: pharmacies.length,
    data: {
      pharmacies
    }
  });
});
