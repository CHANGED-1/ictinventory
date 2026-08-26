import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "../lib/api";
import type { User } from "../types/models";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("ict_inventory_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get<User>("/auth/me/")
      .then((res) => setUser(res.data))
      .catch(() => localStorage.removeItem("ict_inventory_token"))
      .finally(() => setLoading(false));
  }, []);

  async function login(username: string, password: string) {
    const res = await api.post("/auth/login/", { username, password });
    localStorage.setItem("ict_inventory_token", res.data.token);
    setUser(res.data.user);
  }

  async function logout() {
    try {
      await api.post("/auth/logout/");
    } catch {
      // token may already be invalid — clear client state regardless
    }
    localStorage.removeItem("ict_inventory_token");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
