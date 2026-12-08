import { Router } from 'express';
import mongoose from 'mongoose';
import Child from '../models/Child.js';
import { requireAuth, allowRoles } from '../middleware.js';

const router = Router();
const demoChildren = () => global.demoChildren;
const validId = id => mongoose.isValidObjectId(id);

function visibleTo(user, child) {
  if (user.role === 'admin') return true;
  if (user.role === 'parent') return String(child.parentEmail || '').toLowerCase() === user.email;
  return Boolean(user.centreCode) && child.anganwadiCode === user.centreCode;
}

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim().slice(0, 80);
    if (global.dbConnected) {
      const filter = req.user.role === 'parent' ? { parentEmail: req.user.email } : req.user.role === 'worker' ? { anganwadiCode: req.user.centreCode || '__none__' } : {};
      if (search) filter.childName = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
      return res.json(await Child.find(filter).sort({ createdAt: -1 }).select('-__v'));
    }
    const rows = demoChildren().filter(c => visibleTo(req.user, c) && c.childName.toLowerCase().includes(search.toLowerCase()));
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/', allowRoles('admin', 'worker'), async (req, res, next) => {
  try {
    const { childName, ageMonths, gender, caregiverName, anganwadiCode, parentEmail, guardianConsent } = req.body;
    if (!childName?.trim() || !Number.isInteger(Number(ageMonths)) || Number(ageMonths) < 0 || Number(ageMonths) > 72 || guardianConsent !== true) {
      return res.status(400).json({ message: 'Enter a child name, age from 0–72 months, and confirm guardian consent.' });
    }
    const centre = req.user.role === 'worker' ? req.user.centreCode : String(anganwadiCode || '').trim();
    if (!centre) return res.status(400).json({ message: 'An Anganwadi centre code is required for this profile.' });
    const payload = { childName: childName.trim(), ageMonths: Number(ageMonths), gender, caregiverName, anganwadiCode: centre, parentEmail: String(parentEmail || '').trim().toLowerCase(), guardianConsent };
    if (global.dbConnected) return res.status(201).json(await Child.create(payload));
    const child = { _id: 'demo-' + Date.now(), ...payload, measurements: [], nutritionGuidance: [], createdAt: new Date().toISOString() };
    demoChildren().unshift(child);
    res.status(201).json(child);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const child = global.dbConnected ? (validId(req.params.id) ? await Child.findById(req.params.id) : null) : demoChildren().find(c => c._id === req.params.id);
    if (!child || !visibleTo(req.user, child)) return res.status(404).json({ message: 'Child record not found.' });
    res.json(child);
  } catch (e) { next(e); }
});

router.post('/:id/nutrition-guidance', allowRoles('admin', 'worker'), async (req, res, next) => {
  try {
    const allowed = ['low-weight', 'low-height', 'both', 'feeding', 'general'];
    const concern = String(req.body.concern || '');
    const notes = String(req.body.notes || '').trim().slice(0, 500);
    if (!allowed.includes(concern)) return res.status(400).json({ message: 'Select a valid nutrition concern.' });

    let child;
    if (global.dbConnected) {
      if (!validId(req.params.id)) return res.status(404).json({ message: 'Child record not found.' });
      child = await Child.findById(req.params.id);
      if (child && !visibleTo(req.user, child)) return res.status(404).json({ message: 'Child record not found.' });
      if (child) {
        child.nutritionGuidance.push({ concern, notes, createdBy: req.user.email, createdAt: new Date() });
        await child.save();
      }
    } else {
      child = demoChildren().find(c => c._id === req.params.id && visibleTo(req.user, c));
      if (child) {
        if (!Array.isArray(child.nutritionGuidance)) child.nutritionGuidance = [];
        child.nutritionGuidance.push({ _id: 'ng-' + Date.now(), concern, notes, createdBy: req.user.email, createdAt: new Date().toISOString() });
      }
    }
    if (!child) return res.status(404).json({ message: 'Child record not found.' });
    res.status(201).json(child);
  } catch (e) { next(e); }
});

router.post('/:id/measurements', allowRoles('admin', 'worker'), async (req, res, next) => {
  try {
    const { weightKg, heightCm, date, notes = '' } = req.body;
    const weight = Number(weightKg), height = Number(heightCm), measuredAt = date ? new Date(date) : new Date();
    if (!Number.isFinite(weight) || weight < 0.5 || weight > 80 || !Number.isFinite(height) || height < 30 || height > 200 || Number.isNaN(measuredAt.getTime())) {
      return res.status(400).json({ message: 'Enter a valid weight, height and date.' });
    }
    const measurement = { date: measuredAt, weightKg: weight, heightCm: height, notes: String(notes).slice(0, 500), recordedBy: req.user.email };
    let child;
    if (global.dbConnected) {
      if (!validId(req.params.id)) return res.status(404).json({ message: 'Child record not found.' });
      child = await Child.findById(req.params.id);
      if (child && !visibleTo(req.user, child)) return res.status(404).json({ message: 'Child record not found.' });
      if (child) { child.measurements.push(measurement); await child.save(); }
    } else {
      child = demoChildren().find(c => c._id === req.params.id && visibleTo(req.user, c));
      if (child) child.measurements.push({ ...measurement, _id: 'm-' + Date.now() });
    }
    if (!child) return res.status(404).json({ message: 'Child record not found.' });
    res.status(201).json(child);
  } catch (e) { next(e); }
});

export default router;
