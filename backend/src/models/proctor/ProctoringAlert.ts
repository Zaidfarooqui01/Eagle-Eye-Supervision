/**
 * Proctoring violation alert
 * Phone detected, gaze deviation, etc.
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IProctoringAlert extends Document {
  proctoringSessionId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  violationType: string;  // "phone", "gaze", "multiple_faces", "lip_movement"
  severity: 'low' | 'medium' | 'high';
  screenshotUrl?: string;
  timestamp: Date;
  createdAt: Date;
}

const ProctoringAlertSchema: Schema = new Schema({
  proctoringSessionId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'ProctoringSession', 
    required: true 
  },
  studentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Student', 
    required: true 
  },
  violationType: { 
    type: String, 
    required: true,
    enum: ['phone', 'gaze_deviation', 'multiple_faces', 'lip_movement', 'left_desk']
  },
  severity: { 
    type: String, 
    enum: ['low', 'medium', 'high'], 
    required: true 
  },
  screenshotUrl: { type: String },
  timestamp: { type: Date, default: Date.now }
}, {
  timestamps: true
});

export default mongoose.model<IProctoringAlert>('ProctoringAlert', ProctoringAlertSchema);
