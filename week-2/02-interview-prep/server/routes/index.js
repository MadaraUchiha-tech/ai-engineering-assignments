import { Router } from 'express';
import {
  createProfile, listProfiles, generatePracticeSet, reviewAnswer, listReviews, listPracticeSets,
} from '../controllers/practice.js';

export const router = Router();

router.post('/profiles', createProfile);
router.get('/profiles', listProfiles);
router.get('/profiles/:id/reviews', listReviews);
router.get('/profiles/:id/practice-sets', listPracticeSets);
router.post('/practice/generate', generatePracticeSet);
router.post('/practice/review', reviewAnswer);
