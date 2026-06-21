import { Navigate, Outlet, useLocation } from "react-router";
import { useAuthStore } from "@/features/auth/auth.store";

export function RequireAuth() {
  const token = useAuthStore((s) => s.token);
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace state={{ next: location.pathname }} />;
  }

  return <Outlet />;
}
