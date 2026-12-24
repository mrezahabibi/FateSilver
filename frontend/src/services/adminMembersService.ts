import { api } from './apiClient';

export interface AdminMember {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'administrator' | string;
  is_active: boolean;
  mobile: string | null;
  sms_otp_enabled: boolean;
  two_factor_enabled: boolean;
  must_change_password: boolean;
  created_at: string;
  updated_at?: string | null;
  last_login_at?: string | null;
}

export interface CreateAdminMemberPayload {
  username: string;
  email: string;
  temporaryPassword: string;
  questionKey:
    | 'favorite_instrument'
    | 'pet_name'
    | 'mom_date_of_birth';
  securityAnswer: string;
  mobile?: string;
  smsOtpEnabled?: boolean;
}

export interface UpdateAdminMemberPayload {
  mobile?: string;
  smsOtpEnabled?: boolean;
  twoFactorEnabled?: boolean;
  isActive?: boolean;
  role?: 'admin' | 'administrator';
}

export interface ResetAdminPasswordPayload {
  temporaryPassword: string;
  mustChangePassword?: boolean;
}

export interface ListAdminMembersResponse {
  admins: AdminMember[];
}

export interface CreateAdminMemberResponse {
  success: boolean;
  admin: AdminMember;
}

export interface UpdateAdminMemberResponse {
  success: boolean;
  admin: AdminMember;
}

export interface ResetAdminPasswordResponse {
  success: boolean;
  message: string;
}

export interface DeleteAdminMemberResponse {
  success: boolean;
  id: string;
}

export const adminMembersService = {
  list: () =>
    api.get<ListAdminMembersResponse>(
      '/admin/members'
    ),

  create: (payload: CreateAdminMemberPayload) =>
    api.post<CreateAdminMemberResponse>(
      '/admin/members',
      payload
    ),

  update: (
    id: string,
    payload: UpdateAdminMemberPayload
  ) =>
    api.patch<UpdateAdminMemberResponse>(
      `/admin/members/${id}`,
      payload
    ),

  resetPassword: (
    id: string,
    payload: ResetAdminPasswordPayload
  ) =>
    api.post<ResetAdminPasswordResponse>(
      `/admin/members/${id}/reset-password`,
      payload
    ),

  delete: (id: string) =>
    api.delete<DeleteAdminMemberResponse>(
      `/admin/members/${id}`
    ),
};
