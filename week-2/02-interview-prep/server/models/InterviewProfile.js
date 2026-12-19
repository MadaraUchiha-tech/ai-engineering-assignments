import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    role: { type: String, required: true, trim: true, maxlength: 120 },
    experienceLevel: { type: String, required: true, enum: ['Beginner', 'Intermediate', 'Advanced'] },
    topics: {
      type: [String],
      required: true,
      validate: {
        validator: (value) => Array.isArray(value) && value.length > 0 && value.every((topic) => String(topic).trim().length > 0),
        message: 'topics must be a non-empty array of non-empty strings',
      },
    },
  },
  { timestamps: true }
);

export const InterviewProfile = mongoose.model('InterviewProfile', profileSchema);
