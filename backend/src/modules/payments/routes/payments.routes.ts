import express from 'express';
import { createPaymentIntent } from '../controllers/payments.controller';
import { protect } from '../../../core/middleware/authMiddleware';

const router = express.Router();

router.post('/create-payment-intent', protect as any, createPaymentIntent as any);

export default router;
