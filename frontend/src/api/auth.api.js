/**
 * Auth API calls - login, register, OTP
 */

import client from './client';

export const registerUser = (data) => client.post('/auth/register', data);
export const loginUser = (data) => client.post('/auth/login', data);
export const verifyOTP = (data) => client.post('/auth/verify-otp', data);
export const getCurrentUser = () => client.get('/auth/me');
