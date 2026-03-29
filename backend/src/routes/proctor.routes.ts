/**
 * Proctor API routes - completely isolated from attendance routes
 * Only accessible by faculty/HOD/admin roles
 */

import { Router } from 'express';
import { ProctorController } from '../controllers/proctor.controller';
import { authenticateToken, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Start exam proctoring session
router.post(
  '/session/start',
  authenticateToken,
  requireRole(['faculty', 'HOD', 'admin']),
  ProctorController.startSession
);

// End exam session
router.patch(
  '/session/:sessionId/end',
  authenticateToken,
  requireRole(['faculty', 'HOD', 'admin']),
  ProctorController.endSession
);

// Log a violation alert manually
router.post(
  '/alert',
  authenticateToken,
  requireRole(['faculty', 'HOD', 'admin']),
  ProctorController.logAlert
);

// Send frame for ML analysis + auto-log
router.post(
  '/analyze',
  authenticateToken,
  requireRole(['faculty', 'HOD', 'admin']),
  ProctorController.analyzeFrame
);

// Get full exam report
router.get(
  '/report/:examId',
  authenticateToken,
  requireRole(['faculty', 'HOD', 'admin']),
  ProctorController.getReport
);

// Get all active sessions
router.get(
  '/sessions/active',
  authenticateToken,
  requireRole(['faculty', 'HOD', 'admin']),
  ProctorController.getActiveSessions
);

export default router;
