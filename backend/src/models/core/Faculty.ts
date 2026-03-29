/**
 * Faculty/HOD Mongoose model
 * Handles session management + proctoring
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IFaculty extends Document {
  name: string;
  email: string;
  dept: string;
  role: 'faculty' | 'HOD';
  passwordHash: string;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FacultySchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  dept: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['faculty', 'HOD'], 
    default: 'faculty' 
  },
  passwordHash: { type: String, required: true },
  isApproved: { type: Boolean, default: false }
}, {
  timestamps: true
});

export default mongoose.model<IFaculty>('Faculty', FacultySchema);
