import { Navigate, Outlet } from "react-router";
import { useAuthStore } from "@/features/auth/auth.store";

export function RequireRole({ role }: { role: "SCHOOL_ADMIN" | "TEACHER" }) {
  const user = useAuthStore((s) => s.user);

  if (!user || user.role !== role) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
