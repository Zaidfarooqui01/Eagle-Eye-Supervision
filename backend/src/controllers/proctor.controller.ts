/**
 * Proctor REST controller
 * Start/end exam sessions + log alerts + get reports
 */

import { Request, Response } from 'express';
import { ProctorService } from '../services/proctor.service';

interface AuthRequest extends Request {
  user?: { id: string; role: string };
}

export class ProctorController {
  static async startSession(req: AuthRequest, res: Response) {
    try {
      const { examName, subjectId, room, durationMinutes } = req.body;
      const session = await ProctorService.startProctorSession(
        examName,
        subjectId,
        room,
        req.user!.id,
        durationMinutes
      );
      res.status(201).json(session);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async endSession(req: AuthRequest, res: Response) {
    try {
      const { sessionId } = req.params;
      const session = await ProctorService.endProctorSession(sessionId);
      if (!session) return res.status(404).json({ error: 'Session not found' });
      res.json(session);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async logAlert(req: AuthRequest, res: Response) {
    try {
      const { proctoringSessionId, studentId, violationType, severity, screenshotUrl } = req.body;
      const alert = await ProctorService.logAlert(
        proctoringSessionId,
        studentId,
        violationType,
        severity,
        screenshotUrl
      );
      res.status(201).json(alert);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async analyzeFrame(req: AuthRequest, res: Response) {
    try {
      const { proctoringSessionId, studentId, frame } = req.body;
      const alerts = await ProctorService.analyzeFrameAndLog(
        proctoringSessionId,
        studentId,
        frame
      );
      res.json({ alerts, count: alerts.length });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getReport(req: Request, res: Response) {
    try {
      const { examId } = req.params;
      const report = await ProctorService.getExamReport(examId);
      res.json(report);
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  }

  static async getActiveSessions(req: Request, res: Response) {
    try {
      const sessions = await ProctorService.getAllActiveSessions();
      res.json(sessions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
