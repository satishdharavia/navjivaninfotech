export interface ProgramSettings {
  discount_pct: number;
  level1_pct: number;
  level2_pct: number;
  level3_pct: number;
  renewal_pct: number;
  min_withdrawal: number;
}

export const DEFAULT_SETTINGS: ProgramSettings = {
  discount_pct: 10,
  level1_pct: 3,
  level2_pct: 1.5,
  level3_pct: 0.5,
  renewal_pct: 3,
  min_withdrawal: 500,
};

const TOKEN_KEY = 'navjivan_partner_token';

export function getToken(): string {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setToken(token: string) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function apiFetch<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(path, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}
