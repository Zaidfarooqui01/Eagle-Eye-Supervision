/**
 * Environment configuration loader
 * Loads .env variables and validates required ones
 * SMTP is optional in development
 */

import dotenv from 'dotenv';
dotenv.config();

export interface EnvConfig {
  mongoUri: string;
  jwtSecret: string;
  clientUrl: string;
  faceServiceUrl: string;
  proctorServiceUrl: string;
  analyticsServiceUrl: string;
  backendPort: number;
  smtp: {
    host: string;
    port: number;
    user: string;
    pass: string;
  };
}

// Only truly required vars — SMTP is optional in dev
const requiredEnvVars = [
  'MONGO_URI',
  'JWT_SECRET',
];

const missingVars = requiredEnvVars.filter(key => !process.env[key]);
if (missingVars.length > 0) {
  throw new Error(`Missing required env vars: ${missingVars.join(', ')}`);
}

export const envConfig: EnvConfig = {
  mongoUri:            process.env.MONGO_URI!,
  jwtSecret:           process.env.JWT_SECRET!,
  clientUrl:           process.env.CLIENT_URL            || 'http://localhost:3000',
  faceServiceUrl:      process.env.FACE_SERVICE_URL      || 'http://localhost:8001',
  proctorServiceUrl:   process.env.PROCTOR_SERVICE_URL   || 'http://localhost:8002',
  analyticsServiceUrl: process.env.ANALYTICS_SERVICE_URL || 'http://localhost:8003',
  backendPort:         parseInt(process.env.BACKEND_PORT || '4000'),
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  }
};
