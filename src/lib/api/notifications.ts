import { apiClient } from "../api-client";

export type NotificationType = "order" | "promo" | "payment" | "stock" | "customer" | "system";

export interface BackendNotification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}

export const notificationsApi = {
  getNotifications(): Promise<BackendNotification[]> {
    return apiClient.get<BackendNotification[]>("/notifications");
  },

  markRead(id: string): Promise<{ id: number; read: boolean }> {
    return apiClient.patch<{ id: number; read: boolean }>(`/notifications/${id}/read`);
  },

  markAllRead(): Promise<{ updated: boolean }> {
    return apiClient.patch<{ updated: boolean }>("/notifications/read-all");
  },

  clearAll(): Promise<{ deleted: number }> {
    return apiClient.delete<{ deleted: number }>("/notifications");
  },
};
