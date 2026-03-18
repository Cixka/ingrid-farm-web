import { Router } from 'express';
import { PaymentService } from '../services/payment.service';
import { asyncHandler } from '../middleware/asyncHandler';
import { createLogger } from '@kenya-ecommerce/shared';

const router = Router();
const paymentService = new PaymentService();
const logger = createLogger('payment-webhooks');

router.post(
  '/mpesa',
  asyncHandler(async (req, res) => {
    logger.info('M-Pesa webhook received');

    // Parse raw body
    const payload = JSON.parse(req.body.toString());

    // Process callback asynchronously
    paymentService.handleMpesaCallback(payload).catch((error) => {
      logger.error('Failed to process M-Pesa callback', error);
    });

    // Respond immediately to M-Pesa
    res.json({
      ResultCode: 0,
      ResultDesc: 'Accepted',
    });
  })
);

export default router;
