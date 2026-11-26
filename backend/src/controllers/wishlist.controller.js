import * as wishlistService from '../services/wishlist.service.js';

export const getWishlist = async (req, res, next) => {
  try {
    const items = await wishlistService.getWishlist(req.user.id, req.query);
    res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

export const addToWishlist = async (req, res, next) => {
  try {
    const item = await wishlistService.addToWishlist(req.user.id, req.body);
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const getWishlistItem = async (req, res, next) => {
  try {
    const item = await wishlistService.getWishlistItem(req.params.id, req.user.id);
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    res.status(404).json({ success: false, error: error.message });
  }
};

export const updateWishlistItem = async (req, res, next) => {
  try {
    const item = await wishlistService.updateWishlistItem(req.params.id, req.user.id, req.body);
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const updatePriority = async (req, res, next) => {
  try {
    const item = await wishlistService.updatePriority(req.params.id, req.user.id, req.body.priority);
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const updateTargetPrice = async (req, res, next) => {
  try {
    const item = await wishlistService.updateTargetPrice(req.params.id, req.user.id, req.body.targetPrice);
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const archiveItem = async (req, res, next) => {
  try {
    const item = await wishlistService.archiveItem(req.params.id, req.user.id);
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const restoreItem = async (req, res, next) => {
  try {
    const item = await wishlistService.restoreItem(req.params.id, req.user.id);
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const markPurchased = async (req, res, next) => {
  try {
    const item = await wishlistService.markPurchased(req.params.id, req.user.id);
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const deleteWishlistItem = async (req, res, next) => {
  try {
    await wishlistService.deleteWishlistItem(req.params.id, req.user.id);
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

export const getArchivedItems = async (req, res, next) => {
  try {
    const items = await wishlistService.getArchivedItems(req.user.id);
    res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

export const getPurchasedItems = async (req, res, next) => {
  try {
    const items = await wishlistService.getPurchasedItems(req.user.id);
    res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};
