import express from 'express';
import {
  getProducts,
  getCategories,
  getFeaturedProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/products.controller';
import { protect, adminOnly } from '../../../core/middleware/authMiddleware';

const router = express.Router();

router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/featured', getFeaturedProducts);
router.get('/:slug', getProductBySlug);

// Admin-only management endpoints
router.post('/', protect as any, adminOnly as any, createProduct);
router.put('/:id', protect as any, adminOnly as any, updateProduct);
router.delete('/:id', protect as any, adminOnly as any, deleteProduct);

export default router;
