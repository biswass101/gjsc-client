/**
 * Glorious Japan Skin Care - Unified API Client
 * Provides typed, JWT-authenticated HTTP communication with the Express/MySQL backend.
 */

const API_BASE_URL =
  process.env['NEXT_PUBLIC_API_URL'] || 'http://localhost:4000/api/v1';

const TOKEN_KEY = 'gjsc_token';
const REFRESH_TOKEN_KEY = 'gjsc_refresh_token';
export const AUTH_EXPIRED_EVENT = 'gjsc_auth_expired';

export class ApiClientError extends Error {
  status: number;
  code: string | undefined;
  details: any;

  constructor(message: string, status: number, code?: string | undefined, details?: any) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function decodeJwtExp(token: string): number | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2 || !parts[1]) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const json = atob(padded);
    const payload = JSON.parse(json) as { exp?: unknown };
    return typeof payload.exp === 'number' ? payload.exp : null;
  } catch {
    return null;
  }
}

function notifyAuthExpired(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
  }
}

export const tokenStorage = {
  get(): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token: string): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* ignore */
    }
  },
  getRefresh(): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return localStorage.getItem(REFRESH_TOKEN_KEY);
    } catch {
      return null;
    }
  },
  setRefresh(token: string): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(REFRESH_TOKEN_KEY, token);
    } catch {
      /* ignore */
    }
  },
  isExpired(token: string, leewaySeconds = 60): boolean {
    const exp = decodeJwtExp(token);
    if (exp === null) return false;
    return Date.now() / 1000 >= exp - leewaySeconds;
  },
  clear(): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
    } catch {
      /* ignore */
    }
  },
};

let activeRefreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (activeRefreshPromise) return activeRefreshPromise;

  const refreshToken = tokenStorage.getRefresh();
  if (!refreshToken) return null;

  activeRefreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) {
        tokenStorage.clear();
        notifyAuthExpired();
        return null;
      }
      const json = (await res.json()) as { data?: { accessToken?: string }; accessToken?: string };
      const newAccessToken = json?.data?.accessToken || json?.accessToken;
      if (newAccessToken) {
        tokenStorage.set(newAccessToken);
        return newAccessToken;
      }
      return null;
    } catch {
      return null;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
}

function isAuthLifecycleEndpoint(endpoint: string): boolean {
  return (
    endpoint.startsWith('/auth/login') ||
    endpoint.startsWith('/auth/register') ||
    endpoint.startsWith('/auth/google') ||
    endpoint.startsWith('/auth/facebook') ||
    endpoint.startsWith('/auth/refresh-token') ||
    endpoint.startsWith('/auth/logout')
  );
}

async function resolveUsableToken(skipRefresh: boolean): Promise<string | null> {
  let token = tokenStorage.get();
  if (!token || skipRefresh) return token;
  if (tokenStorage.isExpired(token, 60) && tokenStorage.getRefresh()) {
    const refreshed = await refreshAccessToken();
    if (refreshed) token = refreshed;
  }
  return token;
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  params?: Record<string, string | number | boolean | undefined | null> | undefined;
  body?: any;
}

export async function request<T = any>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, headers: customHeaders, body, ...restOptions } = options;

  let url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  if (params) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, String(val));
      }
    });
    const queryString = query.toString();
    if (queryString) {
      url += (url.includes('?') ? '&' : '?') + queryString;
    }
  }

  const skipAuthRefresh = isAuthLifecycleEndpoint(endpoint);
  const headers = new Headers(customHeaders);
  const hasExplicitAuth = headers.has('Authorization');

  let attachedStoredToken = false;
  if (!hasExplicitAuth) {
    const token = await resolveUsableToken(skipAuthRefresh);
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
      attachedStoredToken = true;
    }
  }

  let finalBody: BodyInit | undefined = undefined;
  if (body !== undefined) {
    if (typeof body === 'object' && !(body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
      finalBody = JSON.stringify(body);
    } else {
      finalBody = body as BodyInit;
    }
  }

  try {
    const buildFetchOptions = (): RequestInit => {
      const fetchOptions: RequestInit = {
        ...restOptions,
        headers,
      };
      if (finalBody !== undefined) {
        fetchOptions.body = finalBody;
      }
      return fetchOptions;
    };

    let response = await fetch(url, buildFetchOptions());

    if (response.status === 401 && !skipAuthRefresh && attachedStoredToken) {
      const refreshedToken = await refreshAccessToken();
      if (refreshedToken) {
        headers.set('Authorization', `Bearer ${refreshedToken}`);
        response = await fetch(url, buildFetchOptions());
      } else {
        tokenStorage.clear();
        notifyAuthExpired();
      }
    }

    const isJson = response.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await response.json() : null;

    if (!response.ok) {
      const errorMessage =
        data?.error?.message ||
        data?.message ||
        `Request failed with status ${response.status}`;
      const errorCode = data?.error?.code || 'API_ERROR';
      const errorDetails = data?.error?.details;

      throw new ApiClientError(errorMessage, response.status, errorCode, errorDetails);
    }

    // Backend responses conform to { success: true, data: T }
    if (data && typeof data === 'object' && 'success' in data && 'data' in data) {
      return data.data as T;
    }

    return (data as T) ?? ({} as T);
  } catch (error: any) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    throw new ApiClientError(
      error?.message || 'Network connection failed. Please ensure the backend is running.',
      0,
      'NETWORK_ERROR'
    );
  }
}

export const apiClient = {
  get: <T = any>(
    endpoint: string,
    params?: Record<string, string | number | boolean | undefined | null> | undefined,
    options?: RequestOptions
  ) => {
    const opts: RequestOptions = { method: 'GET', ...options };
    if (params !== undefined) opts.params = params;
    return request<T>(endpoint, opts);
  },

  post: <T = any>(endpoint: string, body?: any, options?: RequestOptions) => {
    const opts: RequestOptions = { method: 'POST', ...options };
    if (body !== undefined) opts.body = body;
    return request<T>(endpoint, opts);
  },

  put: <T = any>(endpoint: string, body?: any, options?: RequestOptions) => {
    const opts: RequestOptions = { method: 'PUT', ...options };
    if (body !== undefined) opts.body = body;
    return request<T>(endpoint, opts);
  },

  patch: <T = any>(endpoint: string, body?: any, options?: RequestOptions) => {
    const opts: RequestOptions = { method: 'PATCH', ...options };
    if (body !== undefined) opts.body = body;
    return request<T>(endpoint, opts);
  },

  delete: <T = any>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { method: 'DELETE', ...options }),

  upload: async <T = any>(endpoint: string, formData: FormData) => {
    const token = await resolveUsableToken(false);
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    let response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData,
    });
    if (response.status === 401 && token) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        response = await fetch(url, {
          method: 'POST',
          headers: { Authorization: `Bearer ${refreshed}` },
          body: formData,
        });
      } else {
        tokenStorage.clear();
        notifyAuthExpired();
      }
    }
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new ApiClientError(
        data?.error?.message || 'Upload failed',
        response.status,
        data?.error?.code || 'UPLOAD_ERROR'
      );
    }
    return data.data as T;
  },
};
