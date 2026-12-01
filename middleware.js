import jwt from 'jsonwebtoken';
import User from './models/User.js';
import mongoose from 'mongoose';
const secret = process.env.JWT_SECRET || 'poshan-saathi-demo-secret-change-before-deployment';
export function signUser(user) {
  return jwt.sign({ sub: String(user._id), role: user.role, email: user.email, centreCode: user.centreCode || '' }, secret, { expiresIn: '8h' });
}
export async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ message: 'Please sign in to continue.' });
  try {
    const payload = jwt.verify(token, secret);
    const user = global.dbConnected
      ? (mongoose.isValidObjectId(payload.sub) ? await User.findById(payload.sub).select('name email role centreCode active') : null)
      : global.demoUsers?.find(item => String(item._id) === payload.sub);
    if (!user || user.active === false) return res.status(401).json({ message: 'This account is unavailable. Please contact the administrator.' });
    req.user = { sub: String(user._id), role: user.role, email: user.email, centreCode: user.centreCode || '' };
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
    next(error);
  }
}
export function allowRoles(...roles) {
  return (req, res, next) => roles.includes(req.user?.role) ? next() : res.status(403).json({ message: 'You do not have permission to perform this action.' });
}
export const publicUser = user => ({ id: String(user._id), name: user.name, email: user.email, role: user.role, centreCode: user.centreCode || '' });
