/**
 * Proctoring business logic service
 * Exam session management + violation alerts + reporting
 */

import ProctoringSession, { IProctoringSession } from '../models/proctor/ProctoringSession';
import ProctoringAlert, { IProctoringAlert } from '../models/proctor/ProctoringAlert';
import { io } from '../server';
import { ProctorClient } from '../ml-clients/proctorClient';

export class ProctorService {

  static async startProctorSession(
    examName: string,
    subjectId: string,
    room: string,
    invigilatorId: string,
    durationMinutes: number = 120
  ): Promise<IProctoringSession> {
    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1000);

    const session = new ProctoringSession({
      examName,
      subjectId,
      room,
      invigilatorId,
      startTime,
      endTime,
      status: 'active'
    });

    const saved = await session.save();

    io.to(`proctor:${saved._id}`).emit('proctor:sessionStarted', {
      sessionId: saved._id,
      examName,
      room,
      startTime
    });

    return saved;
  }

  static async endProctorSession(sessionId: string): Promise<IProctoringSession | null> {
    const session = await ProctoringSession.findByIdAndUpdate(
      sessionId,
      { status: 'completed', endTime: new Date() },
      { new: true }
    );

    if (session) {
      io.to(`proctor:${sessionId}`).emit('proctor:sessionEnded', { sessionId });
    }

    return session;
  }

  static async logAlert(
    proctoringSessionId: string,
    studentId: string,
    violationType: string,
    severity: 'low' | 'medium' | 'high',
    screenshotUrl?: string
  ): Promise<IProctoringAlert> {
    const alert = new ProctoringAlert({
      proctoringSessionId,
      studentId,
      violationType,
      severity,
      screenshotUrl,
      timestamp: new Date()
    });

    const saved = await alert.save();

    // Push live alert to invigilator dashboard
    io.to(`proctor:${proctoringSessionId}`).emit('proctor:newAlert', {
      alertId: saved._id,
      studentId,
      violationType,
      severity,
      timestamp: saved.timestamp
    });

    return saved;
  }

  static async analyzeFrameAndLog(
    proctoringSessionId: string,
    studentId: string,
    frameBase64: string
  ): Promise<IProctoringAlert[]> {
    const violations = await ProctorClient.analyzeFrame(frameBase64);
    const savedAlerts: IProctoringAlert[] = [];

    for (const violation of violations) {
      const alert = await ProctorService.logAlert(
        proctoringSessionId,
        studentId,
        violation.type,
        violation.severity as 'low' | 'medium' | 'high'
      );
      savedAlerts.push(alert);
    }

    return savedAlerts;
  }

  static async getExamReport(examId: string) {
    const session = await ProctoringSession.findById(examId)
      .populate('invigilatorId', 'name email');

    const alerts = await ProctoringAlert.find({ proctoringSessionId: examId })
      .populate('studentId', 'name rollNumber')
      .sort({ timestamp: 1 });

    // Group by student
    const studentMap: Record<string, any> = {};
    for (const alert of alerts) {
      const student = alert.studentId as any;
      const sid = student._id.toString();
      if (!studentMap[sid]) {
        studentMap[sid] = {
          studentId: sid,
          name: student.name,
          rollNumber: student.rollNumber,
          violations: [],
          severityScore: 0
        };
      }
      studentMap[sid].violations.push({
        type: alert.violationType,
        severity: alert.severity,
        timestamp: alert.timestamp
      });
      studentMap[sid].severityScore +=
        alert.severity === 'high' ? 3 :
        alert.severity === 'medium' ? 2 : 1;
    }

    return {
      session,
      totalAlerts: alerts.length,
      studentReports: Object.values(studentMap)
    };
  }

  static async getAllActiveSessions() {
    return ProctoringSession.find({ status: 'active' })
      .populate('invigilatorId', 'name email');
  }
}
