import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { initKeycloak, login } from "@/auth/keycloak";

(async () => {
  const authenticated = await initKeycloak();
  if (!authenticated) {
    // no session yet → go to Keycloak
    await login(window.location.href);
    return; // stop rendering until redirect comes back
  }

  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
})();