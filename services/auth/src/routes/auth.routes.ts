import { Router } from 'express';
import { AuthService } from '../services/auth.service';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();
const authService = new AuthService();

// Register
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  })
);

// Login
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);
    res.json(result);
  })
);

// Generate OTP
router.post(
  '/otp/generate',
  asyncHandler(async (req, res) => {
    const { phone } = req.body;
    const result = await authService.generateOTP(phone);
    res.json(result);
  })
);

// Login with OTP
router.post(
  '/otp/login',
  asyncHandler(async (req, res) => {
    const { phone, otp } = req.body;
    const result = await authService.loginWithOTP(phone, otp);
    res.json(result);
  })
);

// Refresh token
router.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    const result = await authService.refreshToken(refreshToken);
    res.json(result);
  })
);

export default router;
