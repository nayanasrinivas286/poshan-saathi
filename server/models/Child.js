import mongoose from 'mongoose';

const measurementSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  weightKg: { type: Number, required: true, min: 0.5, max: 80 },
  heightCm: { type: Number, required: true, min: 30, max: 200 },
  notes: { type: String, maxlength: 500, default: '' },
  recordedBy: { type: String, default: '' }
}, { _id: true });

const nutritionGuidanceSchema = new mongoose.Schema({
  concern: { type: String, enum: ['low-weight', 'low-height', 'both', 'feeding', 'general'], required: true },
  notes: { type: String, maxlength: 500, default: '' },
  createdBy: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
}, { _id: true });

const childSchema = new mongoose.Schema({
  childName: { type: String, required: true, trim: true, maxlength: 80 },
  ageMonths: { type: Number, required: true, min: 0, max: 72 },
  gender: { type: String, enum: ['Girl', 'Boy', 'Prefer not to say'], default: 'Prefer not to say' },
  caregiverName: { type: String, trim: true, maxlength: 80, default: '' },
  anganwadiCode: { type: String, trim: true, maxlength: 40, default: '' },
  parentEmail: { type: String, trim: true, lowercase: true, default: '' },
  guardianConsent: { type: Boolean, required: true, validate: v => v === true },
  measurements: { type: [measurementSchema], default: [] },
  nutritionGuidance: { type: [nutritionGuidanceSchema], default: [] }
}, { timestamps: true });

export default mongoose.model('Child', childSchema);
