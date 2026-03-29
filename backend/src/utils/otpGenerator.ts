/**
 * OTP generation and validation utilities
 */

export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const isValidOTP = (otp: string, storedOtp: string): boolean => {
  return otp === storedOtp;
};
