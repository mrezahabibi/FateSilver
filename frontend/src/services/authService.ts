import { api } from './apiClient';
import type { AuthenticatedUser } from '@/types';

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  password: string;
  passwordConfirmation: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const authService = {
  register: (payload: RegisterPayload) => api.post<{ user: AuthenticatedUser }>('/auth/register', payload),
  login: (payload: LoginPayload) => api.post<{ user: AuthenticatedUser }>('/auth/login', payload),
  logout: () => api.post<void>('/auth/logout'),
  me: () => api.get<{ user: AuthenticatedUser }>('/auth/me'),
  sendOtp: (mobile: string, purpose: 'login' | 'register' | 'verify_mobile' = 'login') =>
    api.post<{ sent: boolean }>('/auth/send-otp', { mobile, purpose }),
  verifyOtp: (mobile: string, code: string) => api.post<{ verified: boolean }>('/auth/verify-otp', { mobile, code }),
};
