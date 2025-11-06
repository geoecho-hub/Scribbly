import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { apiRequest } from "./queryClient";

interface User {
  id: string;
  username: string;
  email: string;
  emailVerified: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await apiRequest("GET", "/api/auth/session");
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        localStorage.setItem("username", userData.username);
      }
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await apiRequest("POST", "/api/auth/login", { email, password });
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || "Login failed");
    }
    const userData = await response.json();
    setUser(userData);
    localStorage.setItem("username", userData.username);
    localStorage.setItem("onboarding_completed", "true");
  };

  const signup = async (username: string, email: string, password: string) => {
    const response = await apiRequest("POST", "/api/auth/signup", {
      username,
      email,
      password,
    });
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || "Signup failed");
    }
    const userData = await response.json();
    setUser(userData);
    localStorage.setItem("username", userData.username);
    localStorage.setItem("onboarding_completed", "true");
  };

  const logout = async () => {
    try {
      await apiRequest("POST", "/api/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      localStorage.removeItem("username");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
