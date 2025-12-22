import jwt from 'jsonwebtoken';
import User from '../models/user.js';
import asyncHandler from '../utils/asyncHandler.js';
import crypto from 'crypto';
import AppError from '../utils/appError.js';
import sendEmail from '../utils/emailService.js';

// Create tokens
const createTokens = (userId) => {
  const accessToken = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

// Register new user
export const register = asyncHandler(async (req, res, next) => {
  const { fullName, email, password, role, status } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new AppError('Utilisateur déjà existant', 400));
  }

  // Create new user
  const user = await User.create({
    fullName,
    email,
    password,
    role: role || 'patient',
    status: status || 'active'
  });

  const { accessToken, refreshToken } = createTokens(user._id);
  user.refreshToken = refreshToken;
  await user.save();

  res.status(201).json({
    status: 'success',
    message: 'Inscription réussie',
    token: accessToken,
    refreshToken,
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status
    }
  });
});

// Login user
export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Veuillez fournir un email et un mot de passe', 400));
  }

  // Find user
  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Identifiants invalides', 401));
  }

  // Create tokens
  const { accessToken, refreshToken } = createTokens(user._id);

  user.refreshToken = refreshToken;
  await user.save();

  res.status(200).json({
    status: 'success',
    message: 'Connexion réussie',
    accessToken,
    refreshToken,
    user: { id: user._id, email: user.email }
  });
});

// Refresh access token
export const refreshToken = asyncHandler(async (req, res, next) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return next(new AppError('Refresh token requis', 401));
  }

  // Verify refresh token
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch (err) {
    return next(new AppError('Refresh token invalide', 403));
  }

  // Find user with this refresh token
  const user = await User.findOne({ _id: decoded.userId, refreshToken });
  if (!user) {
    return next(new AppError('Refresh token invalide', 403));
  }

  // Create new tokens
  const { accessToken, refreshToken: newRefreshToken } = createTokens(user._id);

  user.refreshToken = newRefreshToken;
  await user.save();

  res.status(200).json({
    status: 'success',
    accessToken,
    refreshToken: newRefreshToken
  });
});

// Logout user
export const logout = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.userId);
  if (!user) {
    return next(new AppError('User not found', 404));
  }
  user.refreshToken = null;
  await user.save();

  res.status(200).json({ status: 'success', message: 'Déconnexion réussie' });
});

// Forgot Password
export const forgotPassword = asyncHandler(async (req, res, next) => {
  // 1) Get user based on POSTed email
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return next(new AppError('There is no user with email address.', 404));
  }

  // 2) Generate the random reset token
  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  // 3) Send it to user's email
  const resetURL = `${req.protocol}://${req.get('host')}/api/auth/resetPassword/${resetToken}`;

  const message = `Forgot your password? Submit a PATCH request with your new password and passwordConfirm to: ${resetURL}.\nIf you didn't forget your password, please ignore this email!`;

  try {
    await sendEmail({
      email: user.email,
      subject: 'Your password reset token (valid for 10 min)',
      message
    });

    res.status(200).json({
      status: 'success',
      message: 'Token sent to email!'
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });

    return next(new AppError('There was an error sending the email. Try again later!'), 500);
  }
});

// Reset Password
export const resetPassword = asyncHandler(async (req, res, next) => {
  // 1) Get user based on the token
  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  });

  // 2) If token has not expired, and there is user, set the new password
  if (!user) {
    return next(new AppError('Token is invalid or has expired', 400));
  }

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  // 3) Update changedPasswordAt property for the user
  // (Optional: Implement changedPasswordAt in model if needed for token invalidation)

  // 4) Log the user in, send JWT
  const { accessToken, refreshToken } = createTokens(user._id);
  user.refreshToken = refreshToken;
  await user.save();

  res.status(200).json({
    status: 'success',
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role
    }
  });
});
