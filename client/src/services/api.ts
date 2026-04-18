const API_BASE = '/api';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const result: ApiResponse<T> = await response.json();

  if (!result.success) {
    throw new Error(result.message || 'Request failed');
  }

  return result.data as T;
}

export const authApi = {
  register: (data: { name: string; email: string; password: string; address: string }) =>
    request<{ id: string; email: string; name: string; role: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<{ id: string; email: string; name: string; role: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  logout: () => request('/auth/logout', { method: 'POST' }),

  me: () => request<{ id: string; email: string; name: string; address: string; role: string }>('/auth/me'),

  updatePassword: (data: { currentPassword: string; newPassword: string }) =>
    request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

export const adminApi = {
  getDashboard: () =>
    request<{ totalUsers: number; totalStores: number; totalRatings: number }>('/admin/dashboard'),

  getUsers: (params?: { page?: number; limit?: number; sortBy?: string; sortOrder?: 'asc' | 'desc'; search?: string; filterRole?: string }) =>
    request<{ id: string; name: string; email: string; address: string; role: string; createdAt: string }[]>('/admin/users' + (params ? '?' + new URLSearchParams(params as any).toString() : '')),

  getStores: (params?: { page?: number; limit?: number; sortBy?: string; sortOrder?: 'asc' | 'desc'; search?: string }) =>
    request<any[]>('/admin/stores' + (params ? '?' + new URLSearchParams(params as any).toString() : '')),

  createUser: (data: { name: string; email: string; password: string; address: string; role: string }) =>
    request<any>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  createStore: (data: { name: string; email: string; address: string; ownerId: string }) =>
    request<any>('/admin/stores', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getUserDetails: (id: string) =>
    request<any>(`/admin/users/${id}`),
};

export const storeApi = {
  getStores: (params?: { page?: number; limit?: number; sortBy?: string; sortOrder?: 'asc' | 'desc'; search?: string }) =>
    request<any[]>('/stores' + (params ? '?' + new URLSearchParams(params as any).toString() : '')),

  submitRating: (data: { storeId: string; rating: number }) =>
    request<any>('/stores/ratings', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateRating: (storeId: string, rating: number) =>
    request<any>(`/stores/ratings/${storeId}`, {
      method: 'PUT',
      body: JSON.stringify({ rating }),
    }),
};

export const ownerApi = {
  getDashboard: () => request<any>('/owner/dashboard'),
  getRatings: () => request<any[]>('/owner/ratings'),
};