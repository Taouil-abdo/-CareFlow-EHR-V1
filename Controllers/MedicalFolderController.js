import MedicalFolder from '../models/MedicalFolder.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/appError.js';

// Create patient folder (Admin)
export const createPatientFolder = asyncHandler(async (req, res, next) => {
  const folder = await MedicalFolder.create(req.body);

  res.status(201).json({
    status: 'success',
    message: 'Patient folder created successfully',
    data: {
      folder
    }
  });
});

// Get all patient folders (Admin)
export const getAllPatientFolders = asyncHandler(async (req, res, next) => {
  const folders = await MedicalFolder.find()
    .populate('user', 'fullName email')
    .populate('allergies', 'name severity')
    .populate('insurance', 'providerName policyNumber');

  res.status(200).json({
    status: 'success',
    results: folders.length,
    data: {
      folders
    }
  });
});

// Get my medical folder (Patient)
export const getMyMedicalFolder = asyncHandler(async (req, res, next) => {
  const patientId = req.userId;

  const medicalFolder = await MedicalFolder.findOne({ user: patientId })
    .populate('allergies', 'name severity category')
    .populate('insurance', 'providerName policyNumber');

  if (!medicalFolder) {
    return next(new AppError('Medical folder not found', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'Medical folder retrieved',
    data: {
      medicalFolder
    }
  });
});

// Get patient profile/folder (Doctor)
export const getPatientProfile = asyncHandler(async (req, res, next) => {
  const patientId = req.params.id;

  // Assuming patientId here refers to the _id of the MedicalFolder or the User?
  // In doctorController.js: const patient = await MedicalFolder.findById(patientId)...
  // So it expects the Folder ID, not User ID.

  const patient = await MedicalFolder.findById(patientId)
    .populate('user', 'fullName email phoneNumber')
    .populate('allergies', 'name severity')
    .populate('insurance', 'providerName policyNumber');

  if (!patient) {
    return next(new AppError('Patient folder not found', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'Patient profile found',
    data: {
      patient
    }
  });
});


