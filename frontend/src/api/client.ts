const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: Array<{
    type?: string;
    value?: unknown;
    msg?: string;
    path?: string;
    location?: string;
  }>;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: ApiErrorPayload["details"];

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message);
    this.name = "ApiError";
    this.status = status;
    this.code = payload.code;
    this.details = payload.details;
  }
}

const GENERIC_NETWORK_MESSAGE =
  "ارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت خود را بررسی کرده و دوباره تلاش کنید.";

const GENERIC_SERVER_MESSAGE =
  "خطایی در سرور رخ داد. لطفاً بعداً دوباره تلاش کنید.";

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  let response: Response;

  const isFormData = init?.body instanceof FormData;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(isFormData
          ? {}
          : {
              "Content-Type": "application/json; charset=utf-8",
            }),
        ...(init?.headers ?? {}),
      },
      credentials: "include",
    });
  } catch {
    throw new ApiError(0, {
      code: "NETWORK_ERROR",
      message: GENERIC_NETWORK_MESSAGE,
    });
  }

  let body: unknown = null;

  try {
    const text = await response.text();
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }

  if (!response.ok) {
    const errorPayload: ApiErrorPayload =
      body &&
      typeof body === "object" &&
      "error" in body &&
      body.error &&
      typeof body.error === "object"
        ? (body.error as ApiErrorPayload)
        : {
            code: "UNKNOWN_ERROR",
            message: GENERIC_SERVER_MESSAGE,
          };

    throw new ApiError(response.status, errorPayload);
  }

  return body as T;
}

export const apiClient = {
  get: <T>(path: string) =>
    request<T>(path, {
      method: "GET",
    }),

  post: <T>(path: string, data: unknown) =>
    request<T>(path, {
      method: "POST",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),

  put: <T>(path: string, data: unknown) =>
    request<T>(path, {
      method: "PUT",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),

  patch: <T>(path: string, data: unknown) =>
    request<T>(path, {
      method: "PATCH",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),

  delete: <T>(path: string) =>
    request<T>(path, {
      method: "DELETE",
    }),
};
