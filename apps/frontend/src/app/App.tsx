import { RouterProvider } from "react-router";
import { router } from "./router";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/features/auth/auth.store";

export function App() {
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const token = useAuthStore((s) => s.token);
  const [init, setInit] = useState(false);

  useEffect(() => {
    if (token) {
      fetchMe().finally(() => setInit(true));
    } else {
      setInit(true);
    }
  }, [token, fetchMe]);

  if (!init) {
    return <div className="h-screen w-screen flex items-center justify-center bg-canvas">Loading...</div>;
  }

  return <RouterProvider router={router} />;
}
