import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Child from './models/Child.js';
import User from './models/User.js';
import childrenRouter from './routes/children.js';
import contentRouter from './routes/content.js';
import authRouter from './routes/auth.js';
import { requireAuth } from './middleware.js';
const app = express();
const PORT = process.env.PORT || 5000;
global.dbConnected = false;
global.demoUsers = [
  { _id: 'demo-admin', name: 'Portal Administrator', email: 'admin@poshansaathi.in', password: 'Admin@123', role: 'admin', centreCode: '', active: true },
  { _id: 'demo-worker', name: 'Anganwadi Worker', email: 'worker@poshansaathi.in', password: 'Worker@123', role: 'worker', centreCode: 'AWC-001', active: true },
  { _id: 'demo-parent', name: 'Parent Account', email: 'parent@poshansaathi.in', password: 'Parent@123', role: 'parent', centreCode: '', active: true }
];
global.demoChildren = [
  { _id: 'demo-1', childName: 'Aarav (Demo)', ageMonths: 30, gender: 'Boy', caregiverName: 'Demo caregiver', anganwadiCode: 'AWC-001', parentEmail: 'parent@poshansaathi.in', guardianConsent: true, measurements: [{ _id: 'm1', date: '2026-10-12', weightKg: 11.8, heightCm: 88, notes: 'Demo record' }] },
  { _id: 'demo-2', childName: 'Meera (Demo)', ageMonths: 42, gender: 'Girl', caregiverName: 'Demo caregiver', anganwadiCode: 'AWC-001', parentEmail: '', guardianConsent: true, measurements: [] }
];
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '20kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: global.dbConnected ? 'connected' : 'demo-mode' }));
app.use('/api/auth', authRouter);
app.get('/api/dashboard', requireAuth, async (req, res, next) => {
  try {
    let rows;
    if (global.dbConnected) {
      const filter = req.user.role === 'parent' ? { parentEmail: req.user.email } : req.user.role === 'worker' ? { anganwadiCode: req.user.centreCode || '__none__' } : {};
      rows = await Child.find(filter).sort({ createdAt: -1 }).limit(5).select('childName ageMonths measurements createdAt');
      const children = await Child.countDocuments(filter);
      const aggregation = await Child.aggregate([{ $match: filter }, { $project: { count: { $size: '$measurements' } } }, { $group: { _id: null, total: { $sum: '$count' } } }]);
      return res.json({ children, measurements: aggregation[0]?.total || 0, recent: rows, mode: 'live database' });
    }
    rows = global.demoChildren.filter(c => req.user.role === 'admin' || (req.user.role === 'parent' ? c.parentEmail === req.user.email : c.anganwadiCode === req.user.centreCode));
    res.json({ children: rows.length, measurements: rows.reduce((n, c) => n + c.measurements.length, 0), recent: rows.slice(0, 5), mode: 'demo mode' });
  } catch (e) { next(e); }
});
app.use('/api/children', childrenRouter);
app.use('/api', contentRouter);
app.use((req, res) => res.status(404).json({ message: 'API endpoint not found.' }));
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ message: 'Something went wrong. Please try again.' }); });
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI).then(async () => {
    global.dbConnected = true;
    if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      const email = process.env.ADMIN_EMAIL.toLowerCase();
      if (!(await User.exists({ email }))) await User.create({ name: process.env.ADMIN_NAME || 'Portal Administrator', email, passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12), role: 'admin' });
    }
    console.log('MongoDB connected');
  }).catch(err => console.error('MongoDB connection failed; starting in demo mode:', err.message));
}
app.listen(PORT, () => console.log(`Poshan Saathi API running at http://localhost:${PORT}`));
