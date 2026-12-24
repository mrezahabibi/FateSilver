import { api } from './apiClient';

export interface CaptchaResponse {
  id: string;
  code: string;
  expiresIn: number;
}

export interface AdminLoginPayload {
  identifier: string;
  password: string;
  captchaId: string;
  captchaCode: string;
}

export interface AdminInfo {
  id: string;
  email: string;
  displayName: string;
  role: string;
}

export interface AdminLoginResponse {
  requires2FA: boolean;
  requires2FASetup: boolean;
  mustChangePassword: boolean;
  mfaMethods: {
    sms: boolean;
    totp: boolean;
  };
  mobile: string | null;
  admin: AdminInfo;
}

export interface VerifyMfaResponse {
  success: boolean;
  verified: boolean;
  mustChangePassword: boolean;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface Setup2FAResponse {
  success: boolean;
  configured: boolean;
  otpauthUrl: string;
}

export const adminAuthService = {
  getCaptcha: () =>
    api.get<CaptchaResponse>('/admin/auth/captcha'),

  login: (payload: AdminLoginPayload) =>
    api.post<AdminLoginResponse>(
      '/admin/auth/login',
      payload
    ),

  sendSmsOtp: () =>
    api.post<{ success: boolean; message?: string }>(
      '/admin/auth/send-sms-otp'
    ),

  verifyMfa: (method: 'sms' | 'totp', code: string) =>
    api.post<VerifyMfaResponse>(
      '/admin/auth/verify-mfa',
      {
        method,
        code,
      }
    ),

  setup2FA: () =>
    api.post<Setup2FAResponse>(
      '/admin/auth/setup-2fa'
    ),

  verify2FA: (code: string) =>
    api.post<VerifyMfaResponse>(
      '/admin/auth/verify-2fa',
      { code }
    ),

  changePassword: (payload: ChangePasswordPayload) =>
    api.post<{ success: boolean; message: string }>(
      '/admin/auth/change-password',
      payload
    ),

  logout: () =>
    api.post<void>('/admin/auth/logout'),

  me: () =>
    api.get<{ admin: AdminInfo }>('/admin/auth/me'),
};
