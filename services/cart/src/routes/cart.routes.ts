import { Router } from 'express';
import { CartService } from '../services/cart.service';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();
const cartService = new CartService();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const cart = await cartService.getOrCreateCart(req.user!.userId);
    res.json(cart);
  })
);

router.post(
  '/items',
  asyncHandler(async (req, res) => {
    const { product_id, quantity } = req.body;
    const cart = await cartService.addToCart(req.user!.userId, product_id, quantity);
    res.json(cart);
  })
);

router.put(
  '/items/:itemId',
  asyncHandler(async (req, res) => {
    const { quantity } = req.body;
    const cart = await cartService.updateQuantity(req.user!.userId, req.params.itemId, quantity);
    res.json(cart);
  })
);

router.delete(
  '/items/:itemId',
  asyncHandler(async (req, res) => {
    const cart = await cartService.removeFromCart(req.user!.userId, req.params.itemId);
    res.json(cart);
  })
);

router.delete(
  '/',
  asyncHandler(async (req, res) => {
    await cartService.clearCart(req.user!.userId);
    res.status(204).send();
  })
);

router.post(
  '/validate',
  asyncHandler(async (req, res) => {
    const result = await cartService.validateCart(req.user!.userId);
    res.json(result);
  })
);

router.post(
  '/coupon',
  asyncHandler(async (req, res) => {
    const { code } = req.body;
    const cart = await cartService.applyCoupon(req.user!.userId, code);
    res.json(cart);
  })
);

export default router;
