/**
 * Main server entry point
 * Sets up Express, Socket.io, routes, middleware, and starts server
 * Handles session/proctor Socket.io rooms + connection management
 */

import express, { Request, Response, NextFunction } from 'express';
import { Server, Socket } from 'socket.io';
import http from 'http';
import cors from 'cors';
import { connectDB } from './config/db';
import { envConfig } from './config/env';
import authRoutes from './routes/auth.routes';
import attendanceRoutes from './routes/attendance.routes';
import adminRoutes from './routes/admin.routes';
import proctorRoutes from './routes/proctor.routes';
import exportRoutes from './routes/export.routes';

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors({
  origin: envConfig.clientUrl,
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Socket.io
export const io = new Server(server, {
  cors: {
    origin: envConfig.clientUrl,
    credentials: true
  }
});

// Socket.io event handlers
io.on('connection', (socket: Socket) => {
  console.log('🔌 Client connected:', socket.id);

  // Join attendance session room
  socket.on('join-session', (sessionId: string) => {
    socket.join(`session:${sessionId}`);
    console.log(`📚 Client ${socket.id} joined attendance session ${sessionId}`);
  });

  // Join proctoring session room  
  socket.on('join-proctor', (sessionId: string) => {
    socket.join(`proctor:${sessionId}`);
    console.log(`👁️ Client ${socket.id} joined proctor session ${sessionId}`);
  });

  // Live notifications room
  socket.on('join-notifications', (userId: string) => {
    socket.join(`user:${userId}`);
    console.log(`🔔 Client ${socket.id} joined notifications for user ${userId}`);
  });

  socket.on('disconnect', (reason) => {
    console.log('❌ Client disconnected:', socket.id, reason);
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/proctor', proctorRoutes);
app.use('/api/export', exportRoutes);

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 404 handler
app.use('*', (req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('🚨 Server Error:', err.stack);
  res.status(err.status || 500).json({ 
    error: err.message || 'Internal server error' 
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    process.exit(0);
  });
});

// Connect DB and start server
const PORT = parseInt(process.env.BACKEND_PORT || '4000');
const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    server.listen(PORT, () => {
      console.log(`🚀 EagleEye Backend running on port ${PORT}`);
      console.log(`📡 Socket.io ready for live updates`);
      console.log(`🔗 ML Services: Face=${envConfig.faceServiceUrl} Proctor=${envConfig.proctorServiceUrl}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
