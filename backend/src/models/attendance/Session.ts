/**
 * Attendance Session model
 * Represents one class period with live marking
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface ISession extends Document {
  classSectionId: mongoose.Types.ObjectId;
  facultyId: mongoose.Types.ObjectId;
  startTime: Date;
  endTime: Date;
  mode: 'normal' | 'substitute' | 'makeup';
  status: 'active' | 'closed' | 'cancelled';
  presentCount: number;
  totalStudents: number;
  createdAt: Date;
  updatedAt: Date;
}

const SessionSchema: Schema = new Schema({
  classSectionId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'ClassSection', 
    required: true 
  },
  facultyId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Faculty', 
    required: true 
  },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  mode: { 
    type: String, 
    enum: ['normal', 'substitute', 'makeup'], 
    default: 'normal' 
  },
  status: { 
    type: String, 
    enum: ['active', 'closed', 'cancelled'], 
    default: 'active' 
  },
  presentCount: { type: Number, default: 0 },
  totalStudents: { type: Number, default: 0 }
}, {
  timestamps: true
});

export default mongoose.model<ISession>('Session', SessionSchema);
