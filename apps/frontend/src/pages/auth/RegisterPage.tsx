import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuthStore } from "@/features/auth/auth.store";

export function RegisterPage() {
  const [schoolName, setSchoolName] = useState("");
  const [schoolCode, setSchoolCode] = useState("");
  const [adminName, setAdminName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [clientError, setClientError] = useState("");
  
  const register = useAuthStore((s) => s.register);
  const { isLoading, error } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setClientError("");
    
    if (password !== confirmPassword) {
      setClientError("Passwords do not match");
      return;
    }
    if (password.length < 8) {
      setClientError("Password must be at least 8 characters");
      return;
    }

    const success = await register({ schoolName, schoolCode, userName: adminName, email, password });
    if (success) {
      navigate("/dashboard", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-surface p-8 rounded-lg shadow-sm border">
        <h1 className="font-display font-bold text-display-lg text-ink-900 mb-2">Set up your school.</h1>
        <p className="text-ink-600 mb-8">Create your School Result System account.</p>

        {(error || clientError) && (
          <div className="mb-6 p-4 bg-danger-100 border border-danger-500 rounded text-danger-600 text-sm">
            {clientError || error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-900 mb-1">School Name</label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                required
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-900 mb-1">School Code</label>
              <input
                type="text"
                value={schoolCode}
                onChange={(e) => setSchoolCode(e.target.value)}
                required
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-ink-900 mb-1">Admin Name</label>
            <input
              type="text"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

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
          
          <div>
            <label className="block text-sm font-medium text-ink-900 mb-1">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-brand-500 hover:bg-brand-600 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50 mt-4"
          >
            {isLoading ? "Setting up..." : "Register"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-ink-600">
          Already have an account?{" "}
          <Link to="/login" className="text-brand-500 font-medium hover:underline">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}
