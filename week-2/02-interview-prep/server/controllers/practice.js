import mongoose from 'mongoose';
import { InterviewProfile } from '../models/InterviewProfile.js';
import { PracticeSet } from '../models/PracticeSet.js';
import { AnswerReview } from '../models/AnswerReview.js';
import { INTERVIEWER_SYSTEM_PROMPT, EVALUATOR_SYSTEM_PROMPT, buildQuestionPrompt, buildEvaluationPrompt } from '../prompts/interviewPrompts.js';
import { invokeText, LlmConfigError } from '../services/llm.js';

const isObjectId = (value) => typeof value === 'string' && mongoose.Types.ObjectId.isValid(value);

export async function createProfile(req, res, next) {
  try {
    const { role, experienceLevel, topics } = req.body || {};
    if (typeof role !== 'string' || !role.trim()) return res.status(400).json({ error: 'role is required' });
    if (!['Beginner', 'Intermediate', 'Advanced'].includes(experienceLevel)) {
      return res.status(400).json({ error: 'experienceLevel must be Beginner, Intermediate or Advanced' });
    }
    if (!Array.isArray(topics) || topics.length === 0 || topics.some((t) => typeof t !== 'string' || !t.trim())) {
      return res.status(400).json({ error: 'topics must be a non-empty array of strings' });
    }
    const profile = await InterviewProfile.create({
      role: role.trim(),
      experienceLevel,
      topics: topics.map((t) => t.trim()),
    });
    return res.status(201).json(profile);
  } catch (error) {
    if (error?.name === 'ValidationError') return res.status(400).json({ error: error.message });
    return next(error);
  }
}

export async function listProfiles(_req, res, next) {
  try {
    return res.status(200).json(await InterviewProfile.find().sort({ createdAt: -1 }).lean());
  } catch (error) {
    return next(error);
  }
}

/** Generates a question set from the saved profile and persists it. */
export async function generatePracticeSet(req, res, next) {
  try {
    const { profileId, questionCount } = req.body || {};
    if (!isObjectId(profileId)) return res.status(400).json({ error: 'profileId must be a valid id' });
    const count = Number(questionCount);
    if (!Number.isInteger(count) || count < 1 || count > 10) {
      return res.status(400).json({ error: 'questionCount must be an integer between 1 and 10' });
    }

    const profile = await InterviewProfile.findById(profileId);
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    let questionsText = '';
    try {
      questionsText = await invokeText({
        systemPrompt: INTERVIEWER_SYSTEM_PROMPT,
        userPrompt: buildQuestionPrompt({ profile, questionCount: count }),
      });
    } catch (error) {
      const message = error instanceof LlmConfigError ? `Model is not configured: ${error.message}` : 'The model call failed.';
      return res.status(502).json({ error: message });
    }
    if (!questionsText) return res.status(502).json({ error: 'The model returned no questions.' });

    const saved = await PracticeSet.create({ profileId: profile._id, questionsText, questionCount: count });
    return res.status(201).json(saved);
  } catch (error) {
    return next(error);
  }
}

/** Evaluates one answer and persists the feedback. */
export async function reviewAnswer(req, res, next) {
  try {
    const { profileId, question, answer } = req.body || {};
    if (!isObjectId(profileId)) return res.status(400).json({ error: 'profileId must be a valid id' });
    if (typeof question !== 'string' || !question.trim()) return res.status(400).json({ error: 'question is required' });
    if (typeof answer !== 'string' || !answer.trim()) return res.status(400).json({ error: 'answer is required' });

    const profile = await InterviewProfile.findById(profileId);
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    let feedback = '';
    try {
      feedback = await invokeText({
        systemPrompt: EVALUATOR_SYSTEM_PROMPT,
        userPrompt: buildEvaluationPrompt({ profile, question: question.trim(), answer: answer.trim() }),
      });
    } catch (error) {
      const message = error instanceof LlmConfigError ? `Model is not configured: ${error.message}` : 'The model call failed.';
      return res.status(502).json({ error: message });
    }
    if (!feedback) return res.status(502).json({ error: 'The model returned empty feedback.' });

    const saved = await AnswerReview.create({
      profileId: profile._id,
      question: question.trim(),
      answer: answer.trim(),
      feedback,
    });
    return res.status(201).json(saved);
  } catch (error) {
    return next(error);
  }
}

export async function listReviews(req, res, next) {
  try {
    const { id } = req.params;
    if (!isObjectId(id)) return res.status(400).json({ error: 'profile id must be valid' });
    const profile = await InterviewProfile.findById(id).lean();
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    const reviews = await AnswerReview.find({ profileId: id }).sort({ createdAt: -1 }).lean();
    return res.status(200).json(reviews);
  } catch (error) {
    return next(error);
  }
}

export async function listPracticeSets(req, res, next) {
  try {
    const { id } = req.params;
    if (!isObjectId(id)) return res.status(400).json({ error: 'profile id must be valid' });
    const sets = await PracticeSet.find({ profileId: id }).sort({ createdAt: -1 }).lean();
    return res.status(200).json(sets);
  } catch (error) {
    return next(error);
  }
}
