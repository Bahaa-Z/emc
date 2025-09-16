// client/src/auth/ProtectedRoute.tsx
import { useEffect } from "react";
import { isAuthenticated, login } from "@/auth/keycloak";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const authed = isAuthenticated();

  useEffect(() => {
    if (!authed) {
      // Kick off PKCE redirect just once
      login(window.location.href);
    }
  }, [authed]);

  if (!authed) {
    // no UI updates, no state changes → no render loop
    return null; // or a small spinner
  }

  return <>{children}</>;
}