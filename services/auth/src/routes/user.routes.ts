import { Router } from 'express';
import { UserService } from '../services/user.service';
import { authenticate } from '../middleware/authenticate';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();
const userService = new UserService();

// All routes require authentication
router.use(authenticate);

// Get profile
router.get(
  '/profile',
  asyncHandler(async (req, res) => {
    const profile = await userService.getProfile(req.user!.userId);
    res.json(profile);
  })
);

// Update profile
router.put(
  '/profile',
  asyncHandler(async (req, res) => {
    const updated = await userService.updateProfile(req.user!.userId, req.body);
    res.json(updated);
  })
);

// Add address
router.post(
  '/addresses',
  asyncHandler(async (req, res) => {
    const address = await userService.addAddress(req.user!.userId, req.body);
    res.status(201).json(address);
  })
);

// Update address
router.put(
  '/addresses/:addressId',
  asyncHandler(async (req, res) => {
    const address = await userService.updateAddress(
      req.user!.userId,
      req.params.addressId,
      req.body
    );
    res.json(address);
  })
);

// Delete address
router.delete(
  '/addresses/:addressId',
  asyncHandler(async (req, res) => {
    await userService.deleteAddress(req.user!.userId, req.params.addressId);
    res.status(204).send();
  })
);

// Set default address
router.patch(
  '/addresses/:addressId/default',
  asyncHandler(async (req, res) => {
    await userService.setDefaultAddress(req.user!.userId, req.params.addressId);
    res.json({ message: 'Default address updated' });
  })
);

export default router;
