/**
 * Export routes - CSV/PDF attendance + proctoring reports
 */

import { Router } from 'express';
import { ExportController } from '../controllers/export.controller';
import { authenticateToken, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Export attendance as CSV/PDF
router.get(
  '/attendance',
  authenticateToken,
  requireRole(['faculty', 'HOD', 'admin']),
  ExportController.exportAttendance
);

// Export proctor alerts as CSV
router.get(
  '/proctor/:sessionId',
  authenticateToken,
  requireRole(['faculty', 'HOD', 'admin']),
  ExportController.exportProctorAlerts
);

export default router;
