import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    rubricId: { type: mongoose.Schema.Types.ObjectId, ref: 'Rubric', required: true, index: true },
    projectName: { type: String, required: true, trim: true, maxlength: 150 },
    summary: { type: String, required: true, trim: true, maxlength: 4000 },
    codeExcerpt: { type: String, default: '', trim: true, maxlength: 20000 },
    status: { type: String, enum: ['pending', 'reviewed'], default: 'pending', index: true },
  },
  { timestamps: true }
);

export const Submission = mongoose.model('Submission', submissionSchema);
