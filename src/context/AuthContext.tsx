import { createContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "../types/user";
import authService from "../services/authService";

interface AuthContextType {
  [x: string]: unknown;
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  setAuth: (token: string, user: User) => void;
  clearAuth: () => void;
  refreshUser: () => Promise<User | null>;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("token"),
  );

  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      return null;
    }

    try {
      return JSON.parse(storedUser) as User;
    } catch {
      return null;
    }
  });

  const setAuth = (newToken: string, newUser: User) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));

    setToken(newToken);
    setUser(newUser);
  };

  const clearAuth = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
  };

  // Always re-read the current role/permissions from the server, never trust
  // a cached copy in localStorage as the source of truth.
  const refreshUser = async (): Promise<User | null> => {
    const data = await authService.getCurrentUser();
    if (data?.user) {
      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    }
    return null;
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) return;

    let cancelled = false;
    authService
      .getCurrentUser()
      .then((data) => {
        if (cancelled) return;
        if (data?.user) {
          localStorage.setItem("user", JSON.stringify(data.user));
          setUser(data.user);
        }
      })
      .catch(() => {
        if (cancelled) return;
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setToken(null);
        setUser(null);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const value: AuthContextType = {
    token,
    user,
    isAuthenticated: Boolean(token),
    setAuth,
    clearAuth,
    refreshUser,
    loading: false,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthContext;
