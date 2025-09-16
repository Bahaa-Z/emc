// client/src/auth/keycloak.ts
import Keycloak from "keycloak-js";

const keycloak = new Keycloak({
  url: import.meta.env.VITE_KEYCLOAK_URL || "https://centralidp.arena2036-x.de/auth",
  realm: import.meta.env.VITE_KEYCLOAK_REALM || "CX-Central",
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || "CX-EDC",
});

let initPromise: Promise<boolean> | null = null;

export function initKeycloak(): Promise<boolean> {
  if (initPromise) return initPromise;
  initPromise = keycloak.init({
    onLoad: "check-sso",
    pkceMethod: "S256",
    checkLoginIframe: false,
  });
  keycloak.onTokenExpired = () => {
    keycloak.updateToken(60).catch(() => keycloak.login());
  };
  return initPromise;
}

export function login(redirectUri?: string) {
  return keycloak.login(redirectUri ? { redirectUri } : undefined);
}

export function logout(redirectUri?: string) {
  return keycloak.logout(redirectUri ? { redirectUri } : undefined);
}

export function getAccessToken(): string | undefined {
  return keycloak.token ?? undefined;
}

export function updateToken(minValidity = 30) {
  return keycloak.updateToken(minValidity);
}

export function isAuthenticated(): boolean {
  return !!keycloak.authenticated;
}

export function getUser() {
  const t = keycloak.tokenParsed as Record<string, any> | undefined;
  if (!t) return null;
  return {
    id: t.sub,
    username: t.preferred_username || t.email || "",
    email: t.email,
    name: t.name || [t.given_name, t.family_name].filter(Boolean).join(" "),
  };
}

export default keycloak;