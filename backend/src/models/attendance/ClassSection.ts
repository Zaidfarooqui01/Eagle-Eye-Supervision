/**
 * Class/Section model - represents academic grouping
 * Links students to timetable sessions
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IClassSection extends Document {
  name: string;           // "CSE-3A"
  section: string;        // "A"
  subject: string;        // "Data Structures"
  branch: string;         // "CSE"
  year: number;           // 3
  room?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ClassSectionSchema: Schema = new Schema({
  name: { type: String, required: true, unique: true },
  section: { type: String, required: true },  // ADDED
  subject: { type: String, required: true },
  branch: { type: String, required: true },
  year: { type: Number, required: true },
  room: { type: String }
}, {
  timestamps: true
});

export default mongoose.model<IClassSection>('ClassSection', ClassSectionSchema);
