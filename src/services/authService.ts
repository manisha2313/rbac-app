import api from "./api";
import type { User } from "../types/user";

const authService = {
  login: async (username: string, password: string) => {
    const response = await api.post("/api/auth/login", {
      username,
      password,
    });
    return response.data;
  },
  register: async (
    username: string,
    password: string,
    email: string,
    fullName: string,
  ) => {
    const response = await api.post("/api/auth/register", {
      username,
      password,
      email,
      fullName,
    });
    return response.data;
  },
  getCurrentUser: async (): Promise<{ user: User }> => {
    const response = await api.get<{ user: User }>("/api/auth/me");
    return response.data;
  },
};

export default authService;
