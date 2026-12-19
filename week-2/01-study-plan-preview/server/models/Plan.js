import mongoose from 'mongoose';

export const MAX_PLAN_TEXT = 50000;

const planSchema = new mongoose.Schema(
  {
    goalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Goal', required: true, index: true },
    planText: { type: String, required: true, trim: true, maxlength: MAX_PLAN_TEXT },
    source: { type: String, required: true, enum: ['ai', 'manual'], default: 'ai' },
    days: { type: Number, required: true, min: 1 },
    availableHours: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

export const Plan = mongoose.model('Plan', planSchema);
