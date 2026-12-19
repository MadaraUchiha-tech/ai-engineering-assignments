import mongoose from 'mongoose';

const practiceSetSchema = new mongoose.Schema(
  {
    profileId: { type: mongoose.Schema.Types.ObjectId, ref: 'InterviewProfile', required: true, index: true },
    questionsText: { type: String, required: true, trim: true, maxlength: 20000 },
    questionCount: { type: Number, required: true, min: 1, max: 10 },
  },
  { timestamps: true }
);

export const PracticeSet = mongoose.model('PracticeSet', practiceSetSchema);
