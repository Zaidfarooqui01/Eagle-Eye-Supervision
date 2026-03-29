/**
 * Attendance API routes - protected by auth
 */

import { Router } from 'express';
import { AttendanceController } from '../controllers/attendance.controller';
import { authenticateToken, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Faculty/Admin only
router.post('/sessions/start', 
  authenticateToken, 
  requireRole(['faculty', 'HOD', 'admin']),
  AttendanceController.startSession
);

// Anyone during active session
router.post('/mark', AttendanceController.markAttendance);

// Faculty/Admin get stats
router.get('/sessions/:sessionId', 
  authenticateToken, 
  requireRole(['faculty', 'HOD', 'admin']),
  AttendanceController.getSession
);

export default router;
