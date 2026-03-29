/**
 * Global auth state management
 * JWT + user info stored in localStorage
 */

import { create } from 'zustand';

const useAuthStore = create((set) => ({
  token: localStorage.getItem('eagleeye_token') || null,
  user: JSON.parse(localStorage.getItem('eagleeye_user') || 'null'),
  
  setAuth: (token, user) => {
    localStorage.setItem('eagleeye_token', token);
    localStorage.setItem('eagleeye_user', JSON.stringify(user));
    set({ token, user });
  },

  logout: () => {
    localStorage.removeItem('eagleeye_token');
    localStorage.removeItem('eagleeye_user');
    set({ token: null, user: null });
  }
}));

export default useAuthStore;
