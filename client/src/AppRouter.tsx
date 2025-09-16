// client/src/router/AppRouter.tsx
import { Switch, Route } from "wouter";
import Dashboard from "@/pages/Dashboard";
import { ProtectedRoute } from "@/auth/ProtectedRoute";
import { AppLayout } from "@/components/layout/AppLayout";

export function AppRouter() {
  return (
    <Switch>
      <Route path="/">
        <ProtectedRoute>
          <AppLayout>
            <Dashboard />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route> <div style={{padding:24}}>404</div> </Route>
    </Switch>
  );
}