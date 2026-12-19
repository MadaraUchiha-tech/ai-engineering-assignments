import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    topics: {
      type: [String],
      required: true,
      validate: {
        validator: (value) => Array.isArray(value) && value.length > 0 && value.every((t) => String(t).trim().length > 0),
        message: 'topics must be a non-empty array of non-empty strings',
      },
    },
    deadline: { type: Date, required: true },
    hoursPerDay: { type: Number, required: true, min: 0.5, max: 12 },
    proficiency: { type: String, required: true, enum: ['Beginner', 'Intermediate', 'Advanced'] },
  },
  { timestamps: true }
);

export const Goal = mongoose.model('Goal', goalSchema);
