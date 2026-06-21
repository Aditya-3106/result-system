import { api } from "@/lib/api/client";
import type { LoginRequest, AuthResponse, RegisterRequest } from "@school-result/types";

export const authApi = {
  login: (data: LoginRequest) => api.post<AuthResponse>("/auth/login", data),
  register: (data: RegisterRequest) => api.post<AuthResponse>("/auth/register", data),
  me: () => api.get<AuthResponse>("/auth/me"),
};
