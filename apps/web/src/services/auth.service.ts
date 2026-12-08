import api from "./api";

import type { User } from "../types/auth.types";

import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  RegisterResponse,
} from "../types/auth.types";

export const login = async (
  credentials: LoginRequest,
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/login", credentials);

  return response.data;
};

export const register = async (
  userData: RegisterRequest,
): Promise<RegisterResponse> => {
  const response = await api.post<RegisterResponse>("/auth/register", userData);

  return response.data;
};

export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<{
    status: string;
    data: User;
  }>("/auth/me");

  return response.data.data;
};
