// client/src/lib/queryClient.ts
import { QueryClient } from "@tanstack/react-query";
import { getAccessToken, updateToken } from "@/auth/keycloak";

async function withAuth(init?: RequestInit): Promise<RequestInit> {
  try { await updateToken(30); } catch {}
  const token = getAccessToken();
  return {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  };
}

export async function apiRequest(method: string, url: string, data?: unknown) {
  const init = await withAuth({
    method,
    body: data ? JSON.stringify(data) : undefined,
  });
  const res = await fetch(url, init);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: false },
    mutations: { retry: false },
  },
});