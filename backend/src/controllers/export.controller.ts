/**
 * CSV/PDF export controller
 * Attendance reports + proctoring logs
 */

import { Request, Response } from 'express';
import { Parser } from 'json2csv';
import { Types } from 'mongoose';
// Type for populated studentId
interface PopulatedStudent {
  _id: Types.ObjectId;
  name: string;
  rollNumber: string;
}
import AttendanceEvent from '../models/attendance/AttendanceEvent';
import ProctoringAlert from '../models/proctor/ProctoringAlert';

export class ExportController {
  static async exportAttendance(req: Request, res: Response) {
    try {
      const { sessionId, format = 'csv' } = req.query as { sessionId: string; format: string };

      const events = await AttendanceEvent.find({ sessionId })
        .populate('studentId', 'name rollNumber')
        .populate('sessionId', 'startTime endTime');

      const data = events.map(event => ({
        studentName: (event.studentId as unknown as PopulatedStudent).name,
        rollNumber: (event.studentId as unknown as PopulatedStudent).rollNumber,
        status: event.status,
        source: event.source,
        confidence: event.confidence,
        timestamp: event.timestamp
      }));

      if (format === 'csv') {
        const csv = new Parser().parse(data);
        res.header('Content-Type', 'text/csv');
        res.attachment('attendance.csv');
        res.send(csv);
      } else {
        // PDF stub - use puppeteer later
        res.json({ message: 'PDF export stub', count: data.length });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async exportProctorAlerts(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;

      const alerts = await ProctoringAlert.find({ proctoringSessionId: sessionId })
        .populate('studentId', 'name rollNumber');

      const csv = new Parser().parse(alerts.map(a => ({
        studentName: (a.studentId as unknown as PopulatedStudent).name,
        violationType: a.violationType,
        severity: a.severity,
        timestamp: a.timestamp
      })));

      res.header('Content-Type', 'text/csv');
      res.attachment('proctoring-alerts.csv');
      res.send(csv);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
