import mongoose from 'mongoose';

const criterionSchema = new mongoose.Schema(
  { name: { type: String, required: true, trim: true, maxlength: 120 }, description: { type: String, required: true, trim: true, maxlength: 500 } },
  { _id: false }
);

const rubricSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    criteria: {
      type: [criterionSchema],
      required: true,
      validate: { validator: (v) => Array.isArray(v) && v.length > 0, message: 'a rubric needs at least one criterion' },
    },
    assignmentInstructions: { type: String, required: true, trim: true, maxlength: 4000 },
  },
  { timestamps: true }
);

export const Rubric = mongoose.model('Rubric', rubricSchema);
