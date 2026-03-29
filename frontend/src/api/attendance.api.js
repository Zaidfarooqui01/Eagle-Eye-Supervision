/**
 * Attendance API calls - sessions, marking, reports
 */

import client from './client';

export const startSession = (data) => client.post('/attendance/sessions/start', data);
export const markAttendance = (data) => client.post('/attendance/mark', data);
export const getSession = (id) => client.get(`/attendance/sessions/${id}`);
export const getStudentReport = (id) => client.get(`/admin/students/${id}/report`);
export const exportAttendance = (sessionId, format = 'csv') =>
  client.get(`/export/attendance?sessionId=${sessionId}&format=${format}`);
