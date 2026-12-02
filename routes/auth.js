import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { signUser, publicUser, requireAuth, allowRoles } from '../middleware.js';
const router = Router();
const demoUsers = () => global.demoUsers;

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) return res.status(400).json({ message: 'Enter your email and password.' });
    let user;
    if (global.dbConnected) {
      user = await User.findOne({ email, active: true });
      if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: 'Incorrect email or password.' });
    } else {
      user = demoUsers().find(u => u.email === email && u.password === password && u.active);
      if (!user) return res.status(401).json({ message: 'Incorrect email or password.' });
    }
    const safe = publicUser(user);
    res.json({ token: signUser(user), user: safe, mode: global.dbConnected ? 'database' : 'demo' });
  } catch (e) { next(e); }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = global.dbConnected ? await User.findById(req.user.sub) : demoUsers().find(u => String(u._id) === req.user.sub);
    if (!user || !user.active) return res.status(401).json({ message: 'Account not available.' });
    res.json(publicUser(user));
  } catch (e) { next(e); }
});

router.get('/users', requireAuth, allowRoles('admin'), async (_req, res, next) => {
  try {
    const rows = global.dbConnected ? await User.find().select('name email role centreCode active createdAt').sort({ createdAt: -1 }) : demoUsers();
    res.json(rows.map(u => ({ id: String(u._id), name: u.name, email: u.email, role: u.role, centreCode: u.centreCode || '', active: u.active !== false })));
  } catch (e) { next(e); }
});

router.post('/users', requireAuth, allowRoles('admin'), async (req, res, next) => {
  try {
    const { name, email, password, role, centreCode = '' } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!String(name || '').trim() || !/^\S+@\S+\.\S+$/.test(cleanEmail) || String(password || '').length < 8 || !['admin','worker','parent'].includes(role)) {
      return res.status(400).json({ message: 'Enter a name, valid email, password of at least 8 characters and a valid role.' });
    }
    if (global.dbConnected) {
      if (await User.exists({ email: cleanEmail })) return res.status(409).json({ message: 'An account with this email already exists.' });
      const user = await User.create({ name: name.trim(), email: cleanEmail, passwordHash: await bcrypt.hash(password, 12), role, centreCode });
      return res.status(201).json(publicUser(user));
    }
    if (demoUsers().some(u => u.email === cleanEmail)) return res.status(409).json({ message: 'An account with this email already exists.' });
    const user = { _id: `demo-user-${Date.now()}`, name: name.trim(), email: cleanEmail, password, role, centreCode, active: true };
    demoUsers().push(user);
    res.status(201).json(publicUser(user));
  } catch (e) { next(e); }
});

router.patch('/users/:id/status', requireAuth, allowRoles('admin'), async (req, res, next) => {
  try {
    const active = Boolean(req.body.active);
    if (String(req.params.id) === req.user.sub && !active) return res.status(400).json({ message: 'You cannot deactivate your own account.' });
    if (global.dbConnected) {
      const target = await User.findById(req.params.id);
      if (!target) return res.status(404).json({ message: 'User not found.' });
      if (target.role === 'admin' && !active && await User.countDocuments({ role: 'admin', active: true }) <= 1) return res.status(400).json({ message: 'At least one active administrator must remain.' });
      const user = await User.findByIdAndUpdate(req.params.id, { active }, { new: true }).select('name email role centreCode active');
      if (!user) return res.status(404).json({ message: 'User not found.' });
      return res.json(publicUser(user));
    }
    const user = demoUsers().find(u => String(u._id) === req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user.role === 'admin' && !active && demoUsers().filter(u => u.role === 'admin' && u.active).length <= 1) return res.status(400).json({ message: 'At least one active administrator must remain.' });
    user.active = active;
    res.json(publicUser(user));
  } catch (e) { next(e); }
});
export default router;
