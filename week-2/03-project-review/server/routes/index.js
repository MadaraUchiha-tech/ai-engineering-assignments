import { Router } from 'express';
import {
  createRubric, listRubrics, createSubmission, listSubmissions,
  createDraftReview, approveReview, listReviewsForSubmission,
} from '../controllers/reviews.js';

export const router = Router();

router.post('/rubrics', createRubric);
router.get('/rubrics', listRubrics);
router.post('/submissions', createSubmission);
router.get('/submissions', listSubmissions);
router.post('/submissions/:id/reviews', createDraftReview);
router.get('/submissions/:id/reviews', listReviewsForSubmission);
router.patch('/reviews/:id/approve', approveReview);
