import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router";
import { useAuthStore } from "@/features/auth/auth.store";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useAuthStore((s) => s.login);
  const { isLoading, error } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login({ email, password });
    if (success) {
      const next = location.state?.next || "/dashboard";
      navigate(next, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-surface p-8 rounded-lg shadow-sm border">
        <h1 className="font-display font-bold text-display-lg text-ink-900 mb-2">Welcome back.</h1>
        <p className="text-ink-600 mb-8">Sign in to your School Result System account.</p>

        {error && (
          <div className="mb-6 p-4 bg-danger-100 border border-danger-500 rounded text-danger-600 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink-900 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-900 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-brand-500 hover:bg-brand-600 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50"
          >
            {isLoading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-ink-600">
          Don't have a school account?{" "}
          <Link to="/register" className="text-brand-500 font-medium hover:underline">
            Set up your school
          </Link>
        </div>
      </div>
    </div>
  );
}
