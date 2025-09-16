// client/src/lib/fetch.ts
import { updateToken, getAccessToken } from "@/auth/keycloak";

async function withAuthHeaders(init?: RequestInit): Promise<RequestInit> {
  // keep token fresh
  try {
    await updateToken(30);
  } catch {
    // ignore: update may trigger login via onTokenExpired
  }

  const token = getAccessToken();

  return {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    // if your backend uses only Bearer auth, you typically don't need cookies:
    credentials: "omit",
  };
}

export async function apiFetch(input: RequestInfo | URL, init?: RequestInit) {
  const reqInit = await withAuthHeaders(init);
  const res = await fetch(input, reqInit);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res;
}