/**
 * Admin superuser model
 * Full system access + institute management
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IAdmin extends Document {
  email: string;
  passwordHash: string;
  twoFASecret?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema: Schema = new Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  twoFASecret: { type: String }
}, {
  timestamps: true
});

export default mongoose.model<IAdmin>('Admin', AdminSchema);
