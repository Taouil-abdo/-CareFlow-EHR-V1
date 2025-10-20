import jwt from 'jsonwebtoken';
import User from '../models/user.js';

// Create tokens
const createTokens = (userId) => {
  const accessToken = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

// Register new user
export const register = async (req, res) => {
  try {
    console.log('Registration attempt:', req.body);
    const { fullName, email, password, role, status } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Utilisateur déjà existant' });
    }

    // Create new user
    const user = new User({ 
      fullName, 
      email, 
      password,
      role: role || 'patient',
      status: status || 'active'
    });
    
    console.log('User before save:', user);
    
    const { accessToken, refreshToken } = createTokens(user._id);
    user.refreshToken = refreshToken;
    
    const savedUser = await user.save();
    console.log('User saved successfully:', savedUser._id);

    res.status(201).json({
      message: 'Inscription réussie',
      accessToken,
      refreshToken,
      user: { 
        id: user._id, 
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Login user
export const login = async (req, res) => {
  try {
    console.log('Login attempt - req.body:', req.body);
    console.log('Content-Type:', req.headers['content-type']);
    
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: 'Body is empty or invalid' });
    }
    
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Identifiants invalides' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Identifiants invalides' });
    }

    // Create tokens
    const { accessToken, refreshToken } = createTokens(user._id);
    
    user.refreshToken = refreshToken;
    await user.save();

    res.json({
      message: 'Connexion réussie',
      accessToken,
      refreshToken,
      user: { id: user._id, email: user.email }
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Refresh access token
export const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token requis' });
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    
    // Find user with this refresh token
    const user = await User.findOne({ _id: decoded.userId, refreshToken });
    if (!user) {
      return res.status(403).json({ message: 'Refresh token invalide' });
    }

    // Create new tokens
    const { accessToken, refreshToken: newRefreshToken } = createTokens(user._id);
    
    user.refreshToken = newRefreshToken;
    await user.save();

    res.json({
      accessToken,
      refreshToken: newRefreshToken
    });
  } catch (error) {
    res.status(403).json({ message: 'Refresh token invalide' });
  }
};

// Logout user
export const logout = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    user.refreshToken = null;
    await user.save();
    
    res.json({ message: 'Déconnexion réussie' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};








