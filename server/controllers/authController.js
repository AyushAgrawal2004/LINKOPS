const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ALLOWED_AVATAR_STYLES } = require('../models/User');

const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const setAuthCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE_MS,
  });
};

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatarStyle: user.avatarStyle || 'croodles',
  avatarSeed: user.avatarSeed || user.name,
  createdAt: user.createdAt,
});

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      confirmPassword,
      avatarStyle,
      avatarSeed,
    } = req.body;

    if (!name || !name.trim() || !email || !email.trim() || !password) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    if (name.trim().length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters' });
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    if (avatarStyle !== undefined && !ALLOWED_AVATAR_STYLES.includes(avatarStyle)) {
      return res.status(400).json({ message: 'Invalid doodle avatar style selected' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const trimmedName = name.trim();
    const chosenStyle = avatarStyle || 'croodles';
    const chosenSeed =
      typeof avatarSeed === 'string' && avatarSeed.trim()
        ? avatarSeed.trim()
        : trimmedName;

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password,
      avatarStyle: chosenStyle,
      avatarSeed: chosenSeed,
    });

    const token = signToken(user._id);
    setAuthCookie(res, token);

    return res.status(201).json({
      user: formatUser(user),
      token,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !email.trim() || !password) {
      return res.status(400).json({ message: 'Please provide both email and password' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user._id);
    setAuthCookie(res, token);

    return res.status(200).json({
      user: formatUser(user),
      token,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Log out user / clear cookie
// @route   POST /api/auth/logout
// @access  Public
const logout = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  });
  return res.status(200).json({ message: 'Logged out successfully' });
};

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  return res.status(200).json({ user: formatUser(req.user) });
};

// @desc    Update logged-in user's profile & avatar
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const {
      name,
      email,
      avatarStyle,
      avatarSeed,
      currentPassword,
      newPassword,
      confirmNewPassword,
    } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name !== undefined) {
      const trimmedName = name.trim();
      if (trimmedName.length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters' });
      }
      user.name = trimmedName;
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
        return res.status(400).json({ message: 'Please enter a valid email address' });
      }
      if (normalizedEmail !== user.email) {
        const emailExists = await User.exists({
          email: normalizedEmail,
          _id: { $ne: user._id },
        });
        if (emailExists) {
          return res.status(409).json({ message: 'This email is already in use' });
        }
        user.email = normalizedEmail;
      }
    }

    if (avatarStyle !== undefined) {
      if (!ALLOWED_AVATAR_STYLES.includes(avatarStyle)) {
        return res.status(400).json({ message: 'Invalid doodle avatar style selected' });
      }
      user.avatarStyle = avatarStyle;
    }

    if (avatarSeed !== undefined) {
      const trimmedSeed = avatarSeed.trim();
      user.avatarSeed = trimmedSeed || user.name;
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          message: 'Please enter your current password to set a new password',
        });
      }
      const isMatch = await user.matchPassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({
          message: 'New password must be at least 6 characters',
        });
      }
      if (confirmNewPassword !== undefined && newPassword !== confirmNewPassword) {
        return res.status(400).json({ message: 'New passwords do not match' });
      }
      user.password = newPassword;
    }

    await user.save();

    return res.status(200).json({
      user: formatUser(user),
      message: 'Profile updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateProfile,
};
