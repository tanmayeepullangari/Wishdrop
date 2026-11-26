import express from 'express';
import * as wishlistController from '../controllers/wishlist.controller.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/', wishlistController.getWishlist);
router.post('/', wishlistController.addToWishlist);
router.get('/archived', wishlistController.getArchivedItems);
router.get('/purchased', wishlistController.getPurchasedItems);

router.get('/:id', wishlistController.getWishlistItem);
router.put('/:id', wishlistController.updateWishlistItem);
router.delete('/:id', wishlistController.deleteWishlistItem);

router.put('/:id/priority', wishlistController.updatePriority);
router.put('/:id/target', wishlistController.updateTargetPrice);
router.put('/:id/archive', wishlistController.archiveItem);
router.put('/:id/restore', wishlistController.restoreItem);
router.put('/:id/purchased', wishlistController.markPurchased);

export default router;
