import { Router } from 'express';
import { OrderService } from '../services/order.service';
import { authenticate, authorize } from '../middleware/authenticate';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();
const orderService = new OrderService();

router.post(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const { delivery_address, payment_method, delivery_instructions } = req.body;
    const order = await orderService.createOrder(
      req.user!.userId,
      delivery_address,
      payment_method,
      delivery_instructions
    );
    res.status(201).json(order);
  })
);

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const orders = await orderService.getUserOrders(req.user!.userId, page, limit);
    res.json(orders);
  })
);

router.get(
  '/:orderId',
  authenticate,
  asyncHandler(async (req, res) => {
    const order = await orderService.getOrder(req.params.orderId, req.user!.userId);
    res.json(order);
  })
);

router.patch(
  '/:orderId/status',
  authenticate,
  authorize('vendor', 'admin'),
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    const order = await orderService.updateOrderStatus(req.params.orderId, status, req.user!.userId);
    res.json(order);
  })
);

router.post(
  '/:orderId/cancel',
  authenticate,
  asyncHandler(async (req, res) => {
    const { reason } = req.body;
    await orderService.cancelOrder(req.params.orderId, req.user!.userId, reason);
    res.json({ message: 'Order cancelled successfully' });
  })
);

router.get(
  '/:orderId/track',
  authenticate,
  asyncHandler(async (req, res) => {
    const tracking = await orderService.trackOrder(req.params.orderId, req.user!.userId);
    res.json(tracking);
  })
);

router.get(
  '/:orderId/invoice',
  authenticate,
  asyncHandler(async (req, res) => {
    const pdf = await orderService.generateInvoice(req.params.orderId, req.user!.userId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${req.params.orderId}.pdf`);
    pdf.pipe(res);
    pdf.end();
  })
);

export default router;
