import { api } from './apiClient';
import type { UserNotification, CommunicationPreferences } from '@/types';

export const userService = {
  myNotifications: () => api.get<{ notifications: UserNotification[] }>('/notifications/mine'),
  markNotificationRead: (id: string) => api.post<void>(`/notifications/${id}/read`),
  getPreferences: () => api.get<CommunicationPreferences>('/preferences'),
  updatePreferences: (prefs: CommunicationPreferences) => api.put<CommunicationPreferences>('/preferences', prefs),
};
