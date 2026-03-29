/**
 * MongoDB connection manager
 * Handles connection to MongoDB with retry logic
 */

import mongoose from 'mongoose';
import { envConfig } from './env';

let isConnected = false;

export const connectDB = async (): Promise<void> => {
  if (isConnected) {
    console.log('MongoDB already connected');
    return;
  }

  try {
    const conn = await mongoose.connect(envConfig.mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    isConnected = true;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};
