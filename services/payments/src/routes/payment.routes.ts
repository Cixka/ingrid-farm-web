import { Router } from 'express';
import { PaymentService } from '../services/payment.service';
import { authenticate, authorize } from '../middleware/authenticate';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();
const paymentService = new PaymentService();

router.post(
  '/initialize',
  authenticate,
  asyncHandler(async (req, res) => {
    const { order_id, amount, payment_method, phone_number } = req.body;
    const result = await paymentService.initializePayment(
      order_id,
      amount,
      payment_method,
      phone_number
    );
    res.json(result);
  })
);

router.get(
  '/status/:transactionId',
  authenticate,
  asyncHandler(async (req, res) => {
    const status = await paymentService.getPaymentStatus(req.params.transactionId);
    res.json(status);
  })
);

router.post(
  '/refund',
  authenticate,
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const { order_id, amount, reason } = req.body;
    const result = await paymentService.processRefund(order_id, amount, reason);
    res.json(result);
  })
);

export default router;
