import { useAuthStore } from "@/features/auth/auth.store";

interface ApiSuccess<T> { success: true; data: T; meta?: PaginationMeta }
interface ApiFailure { success: false; error: { code: string; message: string; details?: ErrorDetail[] } }
export type ApiResult<T> = ApiSuccess<T> | ApiFailure;
export interface ErrorDetail { row?: number; column?: string; path?: string; message: string }
export interface PaginationMeta { page: number; pageSize: number; total: number; totalPages: number }

async function request<T>(path: string, init: RequestInit = {}): Promise<ApiResult<T>> {
  const token = useAuthStore.getState().token;
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: {
      ...(init.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  
  const json = (await res.json()) as ApiResult<T>;
  if (!json.success && res.status === 401) {
    useAuthStore.getState().logout();
  }
  return json;
}

export const api = {
  get:    <T>(p: string) => request<T>(p),
  post:   <T>(p: string, body?: unknown) => request<T>(p, { method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body) }),
  patch:  <T>(p: string, body?: unknown) => request<T>(p, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(p: string) => request<T>(p, { method: 'DELETE' }),
};

export async function download(path: string, suggestedName: string) {
  const token = useAuthStore.getState().token;
  const res = await fetch(`/api${path}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error('Download failed');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; 
  a.download = suggestedName; 
  a.click();
  URL.revokeObjectURL(url);
}
