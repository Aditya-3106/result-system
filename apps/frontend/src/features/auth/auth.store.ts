import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authApi } from "./auth.api";
import type { LoginRequest, RegisterRequest } from "@school-result/types";

export interface School {
  id: string;
  name: string;
  code: string;
  address?: string | null;
  logoUrl?: string | null;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "SCHOOL_ADMIN" | "TEACHER";
  school: School;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isLoading: boolean;
  error: string | null;
  
  login: (data: LoginRequest) => Promise<boolean>;
  register: (data: RegisterRequest) => Promise<boolean>;
  fetchMe: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isLoading: false,
      error: null,

      login: async (data) => {
        set({ isLoading: true, error: null });
        const res = await authApi.login(data);
        if (!res.success) {
          set({ error: res.error.message, isLoading: false });
          return false;
        }
        set({ token: res.data.token, user: res.data.user as AuthUser, isLoading: false });
        return true;
      },

      register: async (data) => {
        set({ isLoading: true, error: null });
        const res = await authApi.register(data);
        if (!res.success) {
          set({ error: res.error.message, isLoading: false });
          return false;
        }
        set({ token: res.data.token, user: res.data.user as AuthUser, isLoading: false });
        return true;
      },

      fetchMe: async () => {
        set({ isLoading: true, error: null });
        const res = await authApi.me();
        if (!res.success) {
          set({ token: null, user: null, error: res.error.message, isLoading: false });
          return;
        }
        set({ token: res.data.token, user: res.data.user as AuthUser, isLoading: false });
      },

      logout: () => set({ token: null, user: null }),
    }),
    {
      name: "srs-auth",
      partialize: (state) => ({ token: state.token, user: state.user }),
    }
  )
);
