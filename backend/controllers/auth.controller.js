import crypto from 'crypto';
import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';
import { sendResetEmail, sendVerificationEmail } from '../utils/email.js';

export const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const existingEmail = await User.findOne({ email });
    if (existingEmail) return res.status(400).json({ message: 'Email already registered' });
    const existingUsername = await User.findOne({ username });
    if (existingUsername) return res.status(400).json({ message: 'Username already taken' });

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const user = await User.create({ username, email, password, verificationToken });
    const token = generateToken(user._id.toString());

    // Try sending verification email (non-blocking)
    try { await sendVerificationEmail(email, username, verificationToken); } catch {}

    res.status(201).json({
      message: 'Registration successful',
      user: { id: user._id, username: user.username, email: user.email, avatar: user.avatar },
      token
    });
  } catch (error) { next(error); }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });
    const token = generateToken(user._id.toString());
    res.json({
      message: 'Login successful',
      user: { id: user._id, username: user.username, email: user.email, avatar: user.avatar, bio: user.bio },
      token
    });
  } catch (error) { next(error); }
};

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user: { id: user._id, username: user.username, email: user.email, avatar: user.avatar, bio: user.bio, createdAt: user.createdAt } });
  } catch (error) { next(error); }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { username, bio } = req.body;
    const update = {};
    if (username) {
      const existing = await User.findOne({ username, _id: { $ne: req.user.id } });
      if (existing) return res.status(400).json({ message: 'Username already taken' });
      update.username = username;
    }
    if (bio !== undefined) update.bio = bio;
    if (req.file) update.avatar = req.file.path;

    const user = await User.findByIdAndUpdate(req.user.id, update, { new: true });
    res.json({ message: 'Profile updated', user: { id: user._id, username: user.username, email: user.email, avatar: user.avatar, bio: user.bio } });
  } catch (error) { next(error); }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password changed successfully' });
  } catch (error) { next(error); }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.json({ message: 'If that email exists, a reset link has been sent.' });

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 hour
    await user.save();

    try {
      await sendResetEmail(email, user.username, resetToken);
    } catch {
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      await user.save();
      return res.status(500).json({ message: 'Email could not be sent. Please try again.' });
    }

    res.json({ message: 'Password reset link sent to your email!' });
  } catch (error) { next(error); }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) return res.status(400).json({ message: 'Invalid or expired reset token.' });

    user.password = password;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    const authToken = generateToken(user._id.toString());
    res.json({ message: 'Password reset successful!', token: authToken });
  } catch (error) { next(error); }
};

export const deleteAccount = async (req, res, next) => {
  try {
    await User.findByIdAndDelete(req.user.id);
    res.json({ message: 'Account deleted successfully' });
  } catch (error) { next(error); }
};

export const logout = async (req, res) => {
  res.json({ message: 'Logged out successfully' });
};
