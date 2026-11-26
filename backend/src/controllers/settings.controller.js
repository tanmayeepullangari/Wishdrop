import * as settingsService from '../services/settings.service.js';

export const getSettings = async (req, res, next) => {
  try {
    const settings = await settingsService.getSettings(req.user.id);
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const { settings, alertsCreated } = await settingsService.updateSettings(req.user.id, req.body);
    res.status(200).json({ success: true, data: settings, alertsCreated });
  } catch (error) {
    next(error);
  }
};
