import express from 'express';
import * as productController from '../controllers/product.controller.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/search', productController.searchProducts);
router.post('/import-url', productController.importProductByUrl);
router.get('/:id', productController.getProduct);
router.get('/:id/prices', productController.getProductPrices);

export default router;
