import * as dashboardService from '../services/dashboard.service.js';
import { runPriceCheck } from '../services/priceTracker.service.js';

export const getDashboardSummary = async (req, res, next) => {
  try {
    const data = await dashboardService.getDashboardSummary(req.user.id);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getPriorityPicks = async (req, res, next) => {
  try {
    const data = await dashboardService.getPriorityPicks(req.user.id);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getRecentPriceDrops = async (req, res, next) => {
  try {
    const data = await dashboardService.getRecentPriceDrops(req.user.id);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getTargetReached = async (req, res, next) => {
  try {
    const data = await dashboardService.getTargetReached(req.user.id);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getAlmostAtTarget = async (req, res, next) => {
  try {
    const data = await dashboardService.getAlmostAtTarget(req.user.id);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getStaleItems = async (req, res, next) => {
  try {
    const data = await dashboardService.getStaleItems(req.user.id);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const triggerPriceCheck = async (req, res, next) => {
  try {
    await runPriceCheck();
    res.status(200).json({ success: true, message: 'Price check executed successfully' });
  } catch (error) {
    next(error);
  }
};
