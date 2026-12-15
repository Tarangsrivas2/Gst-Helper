import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { go } from "./router";

export type UserRole = "BUSINESS_USER" | "ACCOUNTANT" | "SUPER_ADMIN";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  businessOrFirmName?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (emailOrMobile: string, pass: string, remember?: boolean) => Promise<{ success: boolean; error?: string; role?: UserRole }>;
  register: (data: {
    fullName: string;
    email: string;
    mobile: string;
    password: string;
    role: "BUSINESS_USER" | "ACCOUNTANT";
    businessOrFirmName: string;
    businessType?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const STORAGE_KEY = "gsthelper_auth_user";

// Pre-seeded verified demo accounts for all 3 official roles
const DEMO_USERS: Record<string, { pass: string; user: AuthUser }> = {
  "business@gsthelper.in": {
    pass: "Password@123",
    user: { id: "usr_biz_1", name: "Tarang Srivastava", email: "business@gsthelper.in", role: "BUSINESS_USER", businessOrFirmName: "Tarang Enterprises" },
  },
  "ca@gsthelper.in": {
    pass: "Password@123",
    user: { id: "usr_ca_1", name: "Amit Shah & Associates (CA)", email: "ca@gsthelper.in", role: "ACCOUNTANT", businessOrFirmName: "Shah & Co Chartered Accountants" },
  },
  "admin@gsthelper.in": {
    pass: "AdminSecret@2026",
    user: { id: "usr_admin_1", name: "GSTHelper Operations Admin", email: "admin@gsthelper.in", role: "SUPER_ADMIN", businessOrFirmName: "GSTHelper Central System" },
  },
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const login = async (emailOrMobile: string, pass: string, remember = false): Promise<{ success: boolean; error?: string; role?: UserRole }> => {
    // Check registered accounts in storage
    const trimmed = emailOrMobile.trim().toLowerCase();
    
    // Check in demo users first
    let matched = DEMO_USERS[trimmed];

    // Check custom registered users in localStorage
    if (!matched) {
      try {
        const customUsers = JSON.parse(localStorage.getItem("gsthelper_registered_db") || "{}");
        if (customUsers[trimmed]) {
          matched = customUsers[trimmed];
        }
      } catch {
        // ignore parse error
      }
    }

    if (!matched || matched.pass !== pass) {
      return { success: false, error: "Invalid email/mobile number or password. Please verify and try again." };
    }

    const authUser = matched.user;
    setUser(authUser);

    if (remember) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser));
    } else {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(authUser));
    }

    return { success: true, role: authUser.role };
  };

  const register = async (data: {
    fullName: string;
    email: string;
    mobile: string;
    password: string;
    role: "BUSINESS_USER" | "ACCOUNTANT";
    businessOrFirmName: string;
    businessType?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    const emailKey = data.email.trim().toLowerCase();
    
    // Disallow registration as SUPER_ADMIN
    if ((data.role as string) === "SUPER_ADMIN") {
      return { success: false, error: "Public registration as Super Admin is strictly prohibited." };
    }

    try {
      const customUsers = JSON.parse(localStorage.getItem("gsthelper_registered_db") || "{}");
      if (customUsers[emailKey] || DEMO_USERS[emailKey]) {
        return { success: false, error: "An account with this email address already exists. Please log in instead." };
      }

      const newUser: AuthUser = {
        id: "usr_" + Math.random().toString(36).slice(2, 9),
        name: data.fullName,
        email: emailKey,
        role: data.role,
        businessOrFirmName: data.businessOrFirmName,
      };

      customUsers[emailKey] = {
        pass: data.password,
        user: newUser,
      };

      localStorage.setItem("gsthelper_registered_db", JSON.stringify(customUsers));
      return { success: true };
    } catch {
      return { success: false, error: "Failed to create account due to storage limits." };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    go("home");
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
