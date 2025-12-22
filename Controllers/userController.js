import User from '../models/user.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/appError.js';

// Create account (Admin only usually, or general registration)
export const createAccount = asyncHandler(async (req, res, next) => {
    const { fullName, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return next(new AppError('Email already exists', 400));
    }

    const user = new User({
        fullName,
        email,
        password,
        role: role || 'patient'
    });

    await user.save();

    res.status(201).json({
        status: 'success',
        message: `${role} account created successfully`,
        data: {
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                status: user.status
            }
        }
    });
});

// Toggle user status (Admin)
export const toggleUserStatus = asyncHandler(async (req, res, next) => {
    const currentUser = await User.findById(req.params.id);

    if (!currentUser) {
        return next(new AppError('User not found', 404));
    }

    const newStatus = currentUser.status === 'active' ? 'suspended' : 'active';

    const user = await User.findByIdAndUpdate(
        req.params.id,
        { status: newStatus },
        { new: true }
    ).select('-password -refreshToken');

    const action = newStatus === 'active' ? 'suspended' : 'active'; // This logic seems inverted in original code, keeping as is but fixed variable name usage

    res.status(200).json({
        status: 'success',
        message: `Account status updated successfully`,
        data: {
            previousStatus: currentUser.status,
            newStatus: newStatus,
            user
        }
    });
});

// Get users with filters (Admin)
export const getUsersWithFilters = asyncHandler(async (req, res, next) => {
    const { role, status, search } = req.query;

    let filters = {};
    if (role) filters.role = role;
    if (status) filters.status = status;
    if (search) {
        filters.$or = [
            { fullName: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } }
        ];
    }

    const users = await User.find(filters).select('-password -refreshToken');

    res.status(200).json({
        status: 'success',
        results: users.length,
        data: {
            users
        }
    });
});

// Update my profile (Patient/Doctor/etc)
export const updateMyProfile = asyncHandler(async (req, res, next) => {
    const userId = req.userId;

    // Prevent password updates here if needed, or handle carefully
    if (req.body.password || req.body.role) {
        return next(new AppError('This route is not for password or role updates.', 400));
    }

    const updatedProfile = await User.findByIdAndUpdate(
        userId,
        req.body,
        { new: true, runValidators: true }
    ).select('-password -refreshToken');

    if (!updatedProfile) {
        return next(new AppError('Profile not found', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Profile updated successfully',
        data: {
            profile: updatedProfile
        }
    });
});

// Get available doctors (Patient)
export const getAvailableDoctors = asyncHandler(async (req, res, next) => {
    const doctors = await User.find({
        role: 'doctor',
        status: 'active',
        isDisponible: true
    }).select('fullName email');

    res.status(200).json({
        status: 'success',
        results: doctors.length,
        data: {
            doctors
        }
    });
});

export const deleteUser = asyncHandler(async (req, res, next) => {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
        return next(new AppError('User not found', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'User deleted successfully',
        data: {
            user
        }
    });
});

export const getAllUsers = asyncHandler(async (req, res, next) => {
    const users = await User.find().select('-password -refreshToken');

    res.status(200).json({
        status: 'success',
        results: users.length,
        data: {
            users
        }
    });
});

export const getUserById = asyncHandler(async()=>{
    const user = await User.findById(req.params.id).select('-password -refreshToken');

    if(!user){
        return next(new AppError('User not found', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            user
        }
    });
});

export const updateUser = asyncHandler(async()=>{
    const user = await User.findByIdAndUpdate(req.params.id, req.body,{new:true,runValidators:true});
    if(!user){
        return next(new AppError('User not found', 404));
    }else{
        res.status(200).json({
            status: 'success',
            message: 'User updated successfully',
            data: {
                user
            }
        });
    }
})











