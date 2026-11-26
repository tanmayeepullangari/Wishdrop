import express from 'express';
import * as dashboardController from '../controllers/dashboard.controller.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/', dashboardController.getDashboardSummary);
router.get('/priority', dashboardController.getPriorityPicks);
router.get('/price-drops', dashboardController.getRecentPriceDrops);
router.get('/target-reached', dashboardController.getTargetReached);
router.get('/almost-target', dashboardController.getAlmostAtTarget);
router.get('/stale', dashboardController.getStaleItems);
router.post('/trigger-price-check', dashboardController.triggerPriceCheck);

export default router;
