import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    submissionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission', required: true, index: true },
    draftFeedback: { type: String, required: true, trim: true, maxlength: 20000 },
    finalFeedback: { type: String, default: null, trim: true, maxlength: 20000 },
    status: { type: String, enum: ['draft', 'approved'], default: 'draft', index: true },
    approvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Review = mongoose.model('Review', reviewSchema);
