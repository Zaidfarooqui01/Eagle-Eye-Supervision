/**
 * Attendance business logic service
 * Handles session lifecycle + marking + stats
 */

import Session, { ISession } from '../models/attendance/Session';
import AttendanceEvent, { IAttendanceEvent } from '../models/attendance/AttendanceEvent';
import ClassSection from '../models/attendance/ClassSection';
import Student from '../models/core/Student';
import { io } from '../server';

export class AttendanceService {
  static async startSession(
    classSectionId: string, 
    facultyId: string
  ): Promise<ISession> {
    const classSection = await ClassSection.findById(classSectionId);
    if (!classSection) throw new Error('Class section not found');

    const students = await Student.find({ 
      branch: classSection.branch, 
      year: classSection.year,
      section: classSection.section 
    });
    
    const session = new Session({
      classSectionId,
      facultyId,
      startTime: new Date(),
      endTime: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      totalStudents: students.length
    });

    const savedSession = await session.save();
    
    // Socket.io broadcast
    io.to(`session:${savedSession._id}`).emit('session:started', {
      sessionId: savedSession._id,
      presentCount: 0,
      total: savedSession.totalStudents
    });

    return savedSession;
  }

  static async markAttendance(
    sessionId: string, 
    studentId: string, 
    source: 'face' | 'qr' | 'manual' = 'face',
    confidence?: number
  ): Promise<IAttendanceEvent> {
    const session = await Session.findById(sessionId);
    if (!session || session.status !== 'active') {
      throw new Error('Session not active');
    }

    const event = new AttendanceEvent({
      sessionId,
      studentId,
      status: 'present',
      source,
      confidence,
      timestamp: new Date()
    });

    const savedEvent = await event.save();
    
    // Update session counter
    const presentCount = await AttendanceEvent.countDocuments({
      sessionId,
      status: 'present'
    });
    
    session.presentCount = presentCount;
    await session.save();

    // Socket.io live update
    io.to(`session:${sessionId}`).emit('attendance:marked', {
      studentId,
      presentCount: session.presentCount,
      total: session.totalStudents
    });

    return savedEvent;
  }

  static async getSessionStats(sessionId: string) {
    const session = await Session.findById(sessionId).populate('classSectionId');
    const events = await AttendanceEvent.find({ sessionId }).populate('studentId');
    
    return {
      session,
      stats: {
        present: events.filter(e => e.status === 'present').length,
        total: events.length
      },
      events
    };
  }
}
