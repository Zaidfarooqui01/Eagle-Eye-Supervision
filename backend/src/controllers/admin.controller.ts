/**
 * Admin controller - institute management + test data
 */

import { Request, Response } from 'express';
import ClassSection from '../models/attendance/ClassSection';
import Student from '../models/core/Student';

export class AdminController {
  static async createClassSection(req: Request, res: Response) {
    try {
      const classSection = new ClassSection(req.body);
      await classSection.save();
      res.status(201).json(classSection);
    } catch (error: any) {
      if (error.code === 11000) {
        return res.status(409).json({ error: 'Class section already exists' });
      }
      res.status(400).json({ error: error.message });
    }
  }

  static async listClassSections(req: Request, res: Response) {
    try {
      const sections = await ClassSection.find();
      res.json(sections);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async listStudents(req: Request, res: Response) {
    try {
      const students = await Student.find().select('-passwordHash -faceEmbedding');
      res.json(students);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
