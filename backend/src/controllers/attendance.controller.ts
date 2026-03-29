/**
 * Attendance REST controller
 * Start sessions, mark attendance, get stats
 */

import { Request, Response } from 'express';
import { AttendanceService } from '../services/attendance.service';
import { requireRole } from '../middlewares/authMiddleware';

interface AuthRequest extends Request {
  user?: { id: string; role: string };
}

export class AttendanceController {
  static async startSession(req: AuthRequest, res: Response) {
    try {
      const { classSectionId } = req.body;
      const session = await AttendanceService.startSession(
        classSectionId, 
        req.user!.id
      );
      res.status(201).json(session);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async markAttendance(req: AuthRequest, res: Response) {
    try {
      const { sessionId, studentId, source, confidence } = req.body;
      const event = await AttendanceService.markAttendance(
        sessionId, 
        studentId, 
        source as any, 
        confidence
      );
      res.json(event);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getSession(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const stats = await AttendanceService.getSessionStats(sessionId);
      res.json(stats);
    } catch (error: any) {
      res.status(404).json({ error: 'Session not found' });
    }
  }
}
