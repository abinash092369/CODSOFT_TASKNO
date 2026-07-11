const express = require('express');
const { createPaymentIntent } = require('../controllers/payments.controller');
const { protect } = require('../../../core/middleware/authMiddleware');

const router = express.Router();

router.post('/create-payment-intent', protect, createPaymentIntent);

module.exports = router;
