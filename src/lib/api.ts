const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

async function request<T>(path: string, method: HttpMethod = 'GET', body?: unknown): Promise<T> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : {};

  if (!res.ok) {
    const message = data?.error || data?.message || `Request failed: ${res.status}`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  getStyles: () => request<{ success: boolean; data: Array<{ id: string; name: string }> }>(`/styles`),
  getStyleById: (id: string) => request<{ success: boolean; data: { id: string; name: string } }>(`/styles/${id}`),

  createRoll: (payload: {
    style: string;
    rollId: string;
    fabricWidth: number;
    widthShrinkage: number;
    length: number;
    location: string;
  }) => request<{ success: boolean; data: any }>(`/rolls`, 'POST', payload),
  getRolls: (params?: { styleId?: string; styleName?: string }) => {
    const q = new URLSearchParams();
    if (params?.styleId) q.set('styleId', params.styleId);
    if (params?.styleName) q.set('styleName', params.styleName);
    const qs = q.toString();
    return request<{ success: boolean; data: any[] }>(`/rolls${qs ? `?${qs}` : ''}`);
  },
  deleteRoll: (id: string) => request<{ success: boolean; message: string }>(`/rolls/${id}`, 'DELETE'),
  updateRoll: (
    id: string,
    payload: Partial<{
      style: string;
      fabricWidth: number;
      widthShrinkage: number;
      length: number;
      location: string;
    }>
  ) => request<{ success: boolean; data: any }>(`/rolls/${id}`, 'PUT', payload),

  createRule: (payload: {
    styleId: string;
    widthToleranceMin: number;
    widthToleranceMax: number;
    shrinkageToleranceMin: number;
    shrinkageToleranceMax: number;
  }) => request<{ success: boolean; data: any }>(`/rules`, 'POST', payload),
  getRules: () => request<{ success: boolean; data: any[] }>(`/rules`),
  getRulesByStyle: (styleId: string) => request<{ success: boolean; data: any[] }>(`/rules/by-style/${styleId}`),

  categorizeByRule: (ruleId: string) =>
    request<{ success: boolean; data: { categorizedRolls: { rolls: any[] } } }>(`/allocation/categorize/${ruleId}`),
  snapshotCategorizedByRule: (ruleId: string) =>
    request<{ success: boolean; data: { ruleId: string; inserted: number } }>(`/allocation/categorize/${ruleId}/snapshot`, 'POST'),
  getPersistedCategorized: (ruleId: string) =>
    request<{ success: boolean; data: { count: number; rolls: any[] } }>(`/allocation/categorized/${ruleId}`),
  availableRolls: (payload: { styleId: string; requiredLength: number }) =>
    request<{ success: boolean; data: { rolls: any[] } }>(`/allocation/available-rolls`, 'POST', payload),
  consume: (payload: { rollId: string; requiredLength: number }) =>
    request<{ success: boolean; data: { updatedRoll: any; rollDeleted: boolean } }>(`/allocation/consume`, 'POST', payload),

  getAllocationLogs: (params?: { styleName?: string; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.styleName) q.set('styleName', params.styleName);
    if (params?.limit) q.set('limit', String(params.limit));
    const qs = q.toString();
    return request<{ success: boolean; data: any[] }>(`/allocation/logs${qs ? `?${qs}` : ''}`);
  },
};

export type BackendRoll = {
  id: string;
  rollId: string;
  fabricWidth: number;
  widthShrinkage: number;
  length: number;
  location: string;
  isBalance: boolean;
  style?: { id: string; name: string };
};


