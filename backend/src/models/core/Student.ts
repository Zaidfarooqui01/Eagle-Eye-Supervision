/**
 * Student Mongoose model
 * Core identity for attendance + proctoring systems
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IStudent extends Document {
  rollNumber: string;
  name: string;
  email: string;
  section: string;
  branch: string;
  year: number;
  passwordHash?: string;
  faceEmbedding?: number[];
  consentGiven: boolean;
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema: Schema = new Schema({
  rollNumber: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  section: { type: String, required: true },
  branch: { type: String, required: true },
  year: { type: Number, required: true },
  passwordHash: { type: String },
  faceEmbedding: { type: [Number] }, // Vector from face_service
  consentGiven: { type: Boolean, default: false },
  isEmailVerified: { type: Boolean, default: false }
}, {
  timestamps: true
});

export default mongoose.model<IStudent>('Student', StudentSchema);
