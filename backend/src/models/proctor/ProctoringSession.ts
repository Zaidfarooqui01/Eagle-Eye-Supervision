/**
 * Exam proctoring session model
 * Separate from attendance - exam only
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IProctoringSession extends Document {
  examName: string;
  subjectId: string;
  room: string;
  startTime: Date;
  endTime: Date;
  invigilatorId: mongoose.Types.ObjectId;
  status: 'active' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

const ProctoringSessionSchema: Schema = new Schema({
  examName: { type: String, required: true },
  subjectId: { type: String, required: true },
  room: { type: String, required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  invigilatorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Faculty', 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['active', 'completed', 'cancelled'], 
    default: 'active' 
  }
}, {
  timestamps: true
});

export default mongoose.model<IProctoringSession>('ProctoringSession', ProctoringSessionSchema);
