/**
 * Admin routes - institute management + KPIs + imports
 */

import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authenticateToken, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Class sections
router.post(
  '/class-sections',
  authenticateToken,
  requireRole(['admin', 'HOD']),
  AdminController.createClassSection
);

router.get(
  '/class-sections',
  authenticateToken,
  AdminController.listClassSections
);

// Students
router.get(
  '/students',
  authenticateToken,
  requireRole(['admin', 'HOD', 'faculty']),
  AdminController.listStudents
);

export default router;
