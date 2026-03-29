/**
 * Core authentication service
 * Handles JWT, password, OTP logic for all roles
 */

import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { envConfig } from '../config/env';
import { hashPassword, verifyPassword } from '../utils/passwordHasher';
import { generateOTP } from '../utils/otpGenerator';
import Student, { IStudent } from '../models/core/Student';
import Faculty, { IFaculty } from '../models/core/Faculty';
import Admin, { IAdmin } from '../models/core/Admin';

interface JwtPayload {
  sub: string;
  email: string;
  role: 'student' | 'faculty' | 'HOD' | 'admin';
  iat: number;
}

const transporter = nodemailer.createTransport({
  host: envConfig.smtp.host,
  port: envConfig.smtp.port,
  secure: false,
  auth: {
    user: envConfig.smtp.user,
    pass: envConfig.smtp.pass
  }
});

export class AuthService {
  static generateToken(user: { _id: string; email: string; role: string }): string {
    return jwt.sign(
      { sub: user._id, email: user.email, role: user.role },
      envConfig.jwtSecret,
      { expiresIn: '24h' }
    );
  }

  static verifyToken(token: string): JwtPayload {
    return jwt.verify(token, envConfig.jwtSecret) as JwtPayload;
  }

  static async sendOTP(email: string): Promise<string> {
    const otp = generateOTP();

    await transporter.sendMail({
      from: envConfig.smtp.user || 'noreply@eagleeye.com',
      to: email,
      subject: 'EagleEye - OTP Verification',
      html: `<h2>Your OTP: <strong>${otp}</strong></h2><p>Valid for 10 minutes.</p>`
    });

    // In production, store OTP in Redis with TTL
    console.log(`OTP for ${email}: ${otp}`); // TEMP: console for testing

    return otp;
  }

  static async registerStudent(data: Partial<IStudent>): Promise<IStudent> {
    const hashedPassword = await hashPassword(data.passwordHash!);
    const student = new Student({
      ...data,
      passwordHash: hashedPassword
    } as IStudent);
    return student.save();
  }

  static async registerFaculty(data: Partial<IFaculty>): Promise<IFaculty> {
    const hashedPassword = await hashPassword(data.passwordHash!);
    const faculty = new Faculty({
      ...data,
      passwordHash: hashedPassword
    } as IFaculty);
    return faculty.save();
  }

  static async findStudentByEmail(email: string): Promise<IStudent | null> {
    return Student.findOne({ email });
  }

  static async findFacultyByEmail(email: string): Promise<IFaculty | null> {
    return Faculty.findOne({ email });
  }

  static async findAdminByEmail(email: string): Promise<IAdmin | null> {
    return Admin.findOne({ email });
  }
}
