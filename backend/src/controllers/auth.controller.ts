/**
 * Auth controller - handles register/login/verify endpoints
 * Fixed TypeScript interfaces for all request bodies
 */

import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { verifyPassword } from '../utils/passwordHasher';
import Student, { IStudent } from '../models/core/Student';
import Faculty, { IFaculty } from '../models/core/Faculty';

interface StudentRegisterBody {
  role: 'student';
  name: string;
  email: string;
  password: string;
  rollNumber: string;
  section: string;
  branch: string;
  year: number;
}

interface FacultyRegisterBody {
  role: 'faculty' | 'HOD';
  name: string;
  email: string;
  password: string;
  dept: string;
}

interface LoginBody {
  email: string;
  password: string;
  role: 'student' | 'faculty' | 'HOD';
}

export class AuthController {
  static async register(req: Request<{}, {}, StudentRegisterBody | FacultyRegisterBody>, res: Response) {
    try {
      const data = req.body;

      let user;
      
      if (data.role === 'student') {
        const studentData = data as StudentRegisterBody;
        user = await AuthService.registerStudent({
          rollNumber: studentData.rollNumber,
          section: studentData.section,
          branch: studentData.branch,
          year: studentData.year,
          name: studentData.name,
          email: studentData.email,
          passwordHash: studentData.password  // Will be hashed in service
        });
      } else if (data.role === 'faculty' || data.role === 'HOD') {
        const facultyData = data as FacultyRegisterBody;
        user = await AuthService.registerFaculty({
          role: facultyData.role,
          dept: facultyData.dept,
          name: facultyData.name,
          email: facultyData.email,
          passwordHash: facultyData.password  // Will be hashed in service
        });
      }

      await AuthService.sendOTP(user!.email);
      return res.status(201).json({ 
        message: `${data.role} registered. OTP sent to email.`,
        userId: user!._id 
      });
    } catch (error: any) {
      if (error.code === 11000) {
        return res.status(409).json({ error: 'User already exists' });
      }
      console.error('Register error:', error);
      res.status(500).json({ error: error.message });
    }
  }

  static async login(req: Request<{}, {}, LoginBody>, res: Response) {
    try {
      const { email, password, role } = req.body;

      let user;
      if (role === 'student') {
        user = await AuthService.findStudentByEmail(email);
      } else {
        user = await AuthService.findFacultyByEmail(email);
      }

      if (!user || !await verifyPassword(password, user.passwordHash!)) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = AuthService.generateToken({
        _id: user._id.toString(),
        email: user.email,
        role
      });

      res.json({ 
        token, 
        user: { id: user._id, email: user.email, role } 
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static verifyOTP(req: Request, res: Response) {
    const { email, otp } = req.body;
    console.log(`OTP verification attempt - Email: ${email}, OTP: ${otp}`);
    res.json({ message: 'OTP verified successfully (demo mode)' });
  }
}
