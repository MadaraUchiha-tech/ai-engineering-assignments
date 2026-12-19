import mongoose from 'mongoose';
import { Rubric } from '../models/Rubric.js';
import { Submission } from '../models/Submission.js';
import { Review } from '../models/Review.js';
import { REVIEW_SYSTEM_PROMPT, buildReviewPrompt } from '../prompts/reviewPrompts.js';
import { invokeText, LlmConfigError } from '../services/llm.js';

const isObjectId = (value) => typeof value === 'string' && mongoose.Types.ObjectId.isValid(value);

export async function createRubric(req, res, next) {
  try {
    const { title, criteria, assignmentInstructions } = req.body || {};
    if (typeof title !== 'string' || !title.trim()) return res.status(400).json({ error: 'title is required' });
    if (!Array.isArray(criteria) || criteria.length === 0) return res.status(400).json({ error: 'criteria must be a non-empty array' });
    if (criteria.some((c) => !c || typeof c.name !== 'string' || !c.name.trim() || typeof c.description !== 'string' || !c.description.trim())) {
      return res.status(400).json({ error: 'each criterion needs a name and a description' });
    }
    if (typeof assignmentInstructions !== 'string' || !assignmentInstructions.trim()) {
      return res.status(400).json({ error: 'assignmentInstructions is required' });
    }
    const rubric = await Rubric.create({ title: title.trim(), criteria, assignmentInstructions: assignmentInstructions.trim() });
    return res.status(201).json(rubric);
  } catch (error) {
    if (error?.name === 'ValidationError') return res.status(400).json({ error: error.message });
    return next(error);
  }
}

export async function createSubmission(req, res, next) {
  try {
    const { rubricId, projectName, summary, codeExcerpt } = req.body || {};
    if (!isObjectId(rubricId)) return res.status(400).json({ error: 'rubricId must be a valid id' });
    if (typeof projectName !== 'string' || !projectName.trim()) return res.status(400).json({ error: 'projectName is required' });
    if (typeof summary !== 'string' || !summary.trim()) return res.status(400).json({ error: 'summary is required' });
    if (codeExcerpt !== undefined && typeof codeExcerpt !== 'string') return res.status(400).json({ error: 'codeExcerpt must be text' });

    const rubric = await Rubric.findById(rubricId);
    if (!rubric) return res.status(404).json({ error: 'Rubric not found' });

    const submission = await Submission.create({
      rubricId: rubric._id,
      projectName: projectName.trim(),
      summary: summary.trim(),
      codeExcerpt: (codeExcerpt || '').trim(),
    });
    return res.status(201).json(submission);
  } catch (error) {
    if (error?.name === 'ValidationError') return res.status(400).json({ error: error.message });
    return next(error);
  }
}

export async function listSubmissions(req, res, next) {
  try {
    const { rubricId } = req.query;
    const filter = {};
    if (rubricId) {
      if (!isObjectId(rubricId)) return res.status(400).json({ error: 'rubricId must be a valid id' });
      filter.rubricId = rubricId;
    }
    const submissions = await Submission.find(filter).sort({ createdAt: -1 }).lean();
    return res.status(200).json(submissions);
  } catch (error) {
    return next(error);
  }
}

export async function listRubrics(_req, res, next) {
  try {
    return res.status(200).json(await Rubric.find().sort({ createdAt: -1 }).lean());
  } catch (error) {
    return next(error);
  }
}

/** Generates a draft review. Nothing is approved here. */
export async function createDraftReview(req, res, next) {
  try {
    const { id } = req.params;
    if (!isObjectId(id)) return res.status(400).json({ error: 'submission id must be valid' });

    const submission = await Submission.findById(id);
    if (!submission) return res.status(404).json({ error: 'Submission not found' });
    const rubric = await Rubric.findById(submission.rubricId);
    if (!rubric) return res.status(404).json({ error: 'Rubric for this submission no longer exists' });

    let draftFeedback = '';
    try {
      draftFeedback = await invokeText({
        systemPrompt: REVIEW_SYSTEM_PROMPT,
        userPrompt: buildReviewPrompt({ rubric, submission }),
      });
    } catch (error) {
      const message = error instanceof LlmConfigError ? `Model is not configured: ${error.message}` : 'The model call failed.';
      return res.status(502).json({ error: message });
    }
    if (!draftFeedback) return res.status(502).json({ error: 'The model returned an empty draft.' });

    const review = await Review.create({ submissionId: submission._id, draftFeedback, status: 'draft' });
    return res.status(201).json(review);
  } catch (error) {
    if (error?.name === 'ValidationError') return res.status(400).json({ error: error.message });
    return next(error);
  }
}

/** Explicit instructor approval. A second approval is rejected with 409. */
export async function approveReview(req, res, next) {
  try {
    const { id } = req.params;
    const { finalFeedback } = req.body || {};
    if (!isObjectId(id)) return res.status(400).json({ error: 'review id must be valid' });
    if (typeof finalFeedback !== 'string' || !finalFeedback.trim()) {
      return res.status(400).json({ error: 'finalFeedback must be non-empty text' });
    }

    const review = await Review.findById(id);
    if (!review) return res.status(404).json({ error: 'Review not found' });
    if (review.status === 'approved') return res.status(409).json({ error: 'This review is already approved.' });

    review.finalFeedback = finalFeedback.trim();
    review.status = 'approved';
    review.approvedAt = new Date();
    await review.save();

    await Submission.findByIdAndUpdate(review.submissionId, { status: 'reviewed' });
    return res.status(200).json(review);
  } catch (error) {
    return next(error);
  }
}

export async function listReviewsForSubmission(req, res, next) {
  try {
    const { id } = req.params;
    if (!isObjectId(id)) return res.status(400).json({ error: 'submission id must be valid' });
    const submission = await Submission.findById(id).lean();
    if (!submission) return res.status(404).json({ error: 'Submission not found' });
    const reviews = await Review.find({ submissionId: id }).sort({ createdAt: -1 }).lean();
    return res.status(200).json(reviews);
  } catch (error) {
    return next(error);
  }
}
