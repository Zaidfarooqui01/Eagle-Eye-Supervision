/**
 * Proctoring API calls - separate from attendance
 */

import client from './client';

export const startProctorSession = (data) => client.post('/proctor/session/start', data);
export const logAlert = (data) => client.post('/proctor/alert', data);
export const analyzeFrame = (data) => client.post('/proctor/analyze', data);
export const getExamReport = (examId) => client.get(`/proctor/report/${examId}`);
export const getActiveSessions = () => client.get('/proctor/sessions/active');
