import mongoose from 'mongoose';
import { Goal } from '../models/Goal.js';
import { Plan, MAX_PLAN_TEXT } from '../models/Plan.js';
import { PLANNER_SYSTEM_PROMPT, buildPlannerUserPrompt } from '../prompts/plannerPrompt.js';
import { invokeText, LlmConfigError } from '../services/llm.js';
import { assertPlanWindow, utcDateString } from '../services/datePlan.js';

function isObjectId(value) {
  return typeof value === 'string' && mongoose.Types.ObjectId.isValid(value);
}

export async function createGoal(req, res, next) {
  try {
    const { title, topics, deadline, hoursPerDay, proficiency } = req.body || {};
    if (typeof title !== 'string' || !title.trim()) return res.status(400).json({ error: 'title is required' });
    if (!Array.isArray(topics) || topics.length === 0) return res.status(400).json({ error: 'topics must be a non-empty array' });
    const parsedDeadline = new Date(deadline);
    if (Number.isNaN(parsedDeadline.getTime())) return res.status(400).json({ error: 'deadline must be a valid date' });
    if (typeof hoursPerDay !== 'number' || hoursPerDay < 0.5 || hoursPerDay > 12) {
      return res.status(400).json({ error: 'hoursPerDay must be a number between 0.5 and 12' });
    }
    if (!['Beginner', 'Intermediate', 'Advanced'].includes(proficiency)) {
      return res.status(400).json({ error: 'proficiency must be Beginner, Intermediate or Advanced' });
    }
    const goal = await Goal.create({ title: title.trim(), topics, deadline: parsedDeadline, hoursPerDay, proficiency });
    return res.status(201).json(goal);
  } catch (error) {
    if (error?.name === 'ValidationError') return res.status(400).json({ error: error.message });
    return next(error);
  }
}

export async function listGoals(_req, res, next) {
  try {
    const goals = await Goal.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json(goals);
  } catch (error) {
    return next(error);
  }
}

/**
 * Preview: builds the prompt from the saved goal, calls the model, and returns
 * the text without writing any document. goalVersion (the goal's updatedAt) is
 * returned so confirm can detect a goal that changed in between.
 */
export async function previewPlan(req, res, next) {
  try {
    const { goalId } = req.body || {};
    if (!isObjectId(goalId)) return res.status(400).json({ error: 'goalId must be a valid id' });

    const goal = await Goal.findById(goalId);
    if (!goal) return res.status(404).json({ error: 'Goal not found' });

    const window = assertPlanWindow(goal.deadline);
    if (!window.ok) return res.status(window.status).json({ error: window.message, days: 0 });

    const days = window.days;
    const availableHours = Number((days * goal.hoursPerDay).toFixed(2));
    const now = new Date();

    const userPrompt = buildPlannerUserPrompt({
      goal,
      days,
      availableHours,
      startDate: utcDateString(now),
      endDate: utcDateString(goal.deadline),
    });

    let generatedPlan = '';
    try {
      generatedPlan = await invokeText({ systemPrompt: PLANNER_SYSTEM_PROMPT, userPrompt });
    } catch (error) {
      const message = error instanceof LlmConfigError ? `Model is not configured: ${error.message}` : 'The model call failed.';
      return res.status(502).json({ error: message });
    }
    if (!generatedPlan) return res.status(502).json({ error: 'The model returned an empty plan.' });

    return res.status(200).json({
      goalId: String(goal._id),
      days,
      availableHours,
      goalVersion: goal.updatedAt.toISOString(),
      generatedPlan,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * Confirm: saves the student-approved draft. Deterministic checks happen here
 * (id, text length, goal version, deadline) so a prompt can never bypass them.
 */
export async function confirmPlan(req, res, next) {
  try {
    const { goalId, goalVersion, generatedPlan } = req.body || {};
    if (!isObjectId(goalId)) return res.status(400).json({ error: 'goalId must be a valid id' });
    if (typeof goalVersion !== 'string' || !goalVersion) return res.status(400).json({ error: 'goalVersion is required' });
    if (typeof generatedPlan !== 'string' || !generatedPlan.trim()) {
      return res.status(400).json({ error: 'generatedPlan must be non-empty text' });
    }
    if (generatedPlan.length > MAX_PLAN_TEXT) {
      return res.status(400).json({ error: `generatedPlan must be at most ${MAX_PLAN_TEXT} characters` });
    }

    const goal = await Goal.findById(goalId);
    if (!goal) return res.status(404).json({ error: 'Goal not found' });

    if (goal.updatedAt.toISOString() !== goalVersion) {
      return res.status(409).json({ error: 'The goal changed after this preview. Generate a fresh preview.' });
    }

    const window = assertPlanWindow(goal.deadline);
    if (!window.ok) return res.status(window.status).json({ error: window.message, days: 0 });

    const plan = await Plan.create({
      goalId: goal._id,
      planText: generatedPlan.trim(),
      source: 'ai',
      days: window.days,
      availableHours: Number((window.days * goal.hoursPerDay).toFixed(2)),
    });

    return res.status(201).json(plan);
  } catch (error) {
    if (error?.name === 'ValidationError') return res.status(400).json({ error: error.message });
    return next(error);
  }
}

export async function listPlans(req, res, next) {
  try {
    const { goalId } = req.query;
    const filter = {};
    if (goalId) {
      if (!isObjectId(goalId)) return res.status(400).json({ error: 'goalId must be a valid id' });
      filter.goalId = goalId;
    }
    const plans = await Plan.find(filter).sort({ createdAt: -1 }).lean();
    return res.status(200).json(plans);
  } catch (error) {
    return next(error);
  }
}
