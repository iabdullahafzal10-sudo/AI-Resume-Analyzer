"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

interface Profile {
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
  target_role: string;
  skills: string[];
}

interface User {
  id: number;
  email: string;
  role: string;
  profile?: Profile;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string, role: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (profileData: Partial<Profile>) => Promise<boolean>;
  apiCall: (path: string, options?: RequestInit) => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// API Backend Base URL
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const API_TIMEOUT_MS = 8000;

export class ApiError extends Error {
  status: number;
  detail: unknown;

  constructor(status: number, detail: unknown) {
    super(extractErrorMessage(detail) || `HTTP Error: ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

function extractErrorMessage(detail: unknown): string {
  if (typeof detail === "string") return detail;
  if (detail && typeof detail === "object" && "detail" in detail) {
    return extractErrorMessage((detail as { detail: unknown }).detail);
  }
  return "";
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Load token on startup
  useEffect(() => {
    const savedToken = localStorage.getItem("auth_token");
    const savedUser = localStorage.getItem("auth_user");
    
    if (savedToken?.startsWith("mock_")) {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");
    } else if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const apiCall = async (path: string, options: RequestInit = {}) => {
    const url = `${API_BASE_URL}${path}`;
    const headers = new Headers(options.headers || {});
    const controller = options.signal ? null : new AbortController();
    const timeout = controller
      ? window.setTimeout(() => controller.abort(), API_TIMEOUT_MS)
      : null;
    
    // Inject JWT authorization header if token is active
    const savedToken = token || localStorage.getItem("auth_token");
    if (savedToken) {
      headers.set("Authorization", `Bearer ${savedToken}`);
    }
    
    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: options.signal || controller?.signal
      });
      if (!response.ok) {
        let detail: unknown = null;
        try {
          detail = await response.json();
        } catch {
          detail = await response.text();
        }
        throw new ApiError(response.status, detail);
      }
      // Return stream directly for SSE chat stream, otherwise parse json
      if (headers.get("Accept") === "text/event-stream") {
        return response;
      }
      return await response.json();
    } catch (error) {
      console.warn("Backend request failed.", error);
      throw error;
    } finally {
      if (timeout) window.clearTimeout(timeout);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      
      if (response.ok) {
        const data = await response.json();
        setToken(data.access_token);
        localStorage.setItem("auth_token", data.access_token);
        
        // Fetch user data
        const profileResponse = await fetch(`${API_BASE_URL}/api/auth/me`, {
          headers: { "Authorization": `Bearer ${data.access_token}` }
        });
        const profileData = await profileResponse.json();
        setUser(profileData);
        localStorage.setItem("auth_user", JSON.stringify(profileData));
        return true;
      }
    } catch (e) {
      console.warn("Login request failed.", e);
    }

    return false;
  };

  const signup = async (email: string, password: string, role: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role })
      });
      if (response.ok) {
        return true;
      }
    } catch (e) {
      console.warn("Signup request failed.", e);
    }
    return false;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
  };

  const updateProfile = async (profileData: Partial<Profile>): Promise<boolean> => {
    if (!user) return false;
    const updatedUser = {
      ...user,
      profile: {
        ...(user.profile || { first_name: "", last_name: "", phone: "", address: "", target_role: "", skills: [] }),
        ...profileData
      }
    };
    setUser(updatedUser);
    localStorage.setItem("auth_user", JSON.stringify(updatedUser));
    return true;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, updateProfile, apiCall }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
