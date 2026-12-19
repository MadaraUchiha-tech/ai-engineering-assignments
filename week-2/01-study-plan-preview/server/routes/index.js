import { Router } from 'express';
import { createGoal, listGoals, previewPlan, confirmPlan, listPlans } from '../controllers/plans.js';

export const router = Router();

router.post('/goals', createGoal);
router.get('/goals', listGoals);
router.post('/plans/preview', previewPlan);
router.post('/plans/confirm', confirmPlan);
router.get('/plans', listPlans);
