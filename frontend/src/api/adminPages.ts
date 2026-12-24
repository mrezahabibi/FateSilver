import { apiClient } from "./client";
import type { ContactRequestStatus } from "@/types";

export type PagesReport = {
  overview: {
    today: number;
    last_7_days: number;
    last_30_days: number;
    all_time: number;
  };

  sections: {
    home: number;
    about: number;
    contact: number;
    products: number;
    news: number;
    market: number;
  };

  news: Array<{
    id: string;
    title: string;
    slug: string;
    views: number;
  }>;

  products: Array<{
    id: string;
    name: string;
    slug: string;
    views: number;
  }>;

  contacts: {
    total: number;
    new: number;
    contacted: number;
    closed: number;

    items: Array<{
      id: string;
      name: string;
      mobile: string;
      email: string | null;
      subject: string | null;
      message: string;
      product_id: string | null;
      product_name: string | null;
      status: ContactRequestStatus;
      created_at: string;
      updated_at: string;
    }>;
  };

  filters: {
    from: string | null;
    to: string | null;
  };
};

export const adminPagesApi = {
  report: (params?: { from?: string; to?: string }) => {
    const search = new URLSearchParams();

    if (params?.from) {
      search.set("from", params.from);
    }

    if (params?.to) {
      search.set("to", params.to);
    }

    const query = search.toString();

    return apiClient.get<PagesReport>(
      `/admin/reports${query ? `?${query}` : ""}`,
    );
  },

  recordView: (path: string) =>
    apiClient.post<{ success: true }>("/page-views", { path }),

  updateContactStatus: (
    id: string,
    status: ContactRequestStatus,
  ) =>
    apiClient.put<{
      message: string;
      item: {
        id: string;
        status: ContactRequestStatus;
      };
    }>(`/admin/contact-requests/${id}/status`, { status }),

  deleteContactRequest: (id: string) =>
    apiClient.delete<{
      message: string;
      id: string;
    }>(`/admin/contact-requests/${id}`),


};
