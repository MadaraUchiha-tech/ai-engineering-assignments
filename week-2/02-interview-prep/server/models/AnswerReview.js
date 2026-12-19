import mongoose from 'mongoose';

const answerReviewSchema = new mongoose.Schema(
  {
    profileId: { type: mongoose.Schema.Types.ObjectId, ref: 'InterviewProfile', required: true, index: true },
    question: { type: String, required: true, trim: true, maxlength: 2000 },
    answer: { type: String, required: true, trim: true, maxlength: 8000 },
    feedback: { type: String, required: true, trim: true, maxlength: 20000 },
  },
  { timestamps: true }
);

export const AnswerReview = mongoose.model('AnswerReview', answerReviewSchema);
