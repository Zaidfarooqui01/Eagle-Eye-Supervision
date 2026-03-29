/**
 * Individual attendance record
 * Links student to session with status + confidence
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IAttendanceEvent extends Document {
  sessionId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  status: 'present' | 'late' | 'absent' | 'correction';
  source: 'face' | 'qr' | 'manual';
  confidence?: number;     // Face recognition confidence (0-1)
  timestamp: Date;
  createdAt: Date;
}

const AttendanceEventSchema: Schema = new Schema({
  sessionId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Session', 
    required: true 
  },
  studentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Student', 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['present', 'late', 'absent', 'correction'],
    required: true 
  },
  source: { 
    type: String, 
    enum: ['face', 'qr', 'manual'],
    required: true 
  },
  confidence: { type: Number, min: 0, max: 1 },
  timestamp: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// Prevent duplicate attendance per student/session
AttendanceEventSchema.index({ sessionId: 1, studentId: 1 }, { unique: true });

export default mongoose.model<IAttendanceEvent>('AttendanceEvent', AttendanceEventSchema);
