/**
 * Complete auth routes - register/login/verify with role support
 */

import { Router, Request } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticateToken } from '../middlewares/authMiddleware';

interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

const router = Router();

// Public routes
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.post('/verify-otp', AuthController.verifyOTP);

// Protected: get current user
router.get('/me', authenticateToken, (req: AuthRequest, res, next) => {
  res.json(req.user);
});

export default router;
