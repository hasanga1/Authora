// apps/dashboard/src/auth-sdk/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

interface AuthConfig {
  clientId: string;
  authorizationEndpoint: string;
  backendUrl: string; // Server that handles OAuth callback
  redirectUri: string; // Points to backend callback
}

interface AuthContextType {
  token: string | null;
  login: () => void;
  logout: () => void;
  isLoading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{
  config: AuthConfig;
  children: React.ReactNode;
}> = ({ config, children }) => {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if user has an active session on the backend
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const response = await axios.get(`${config.backendUrl}/auth/session`, {
        withCredentials: true, // Send cookies
      });

      if (response.data.authenticated) {
        console.log("✅ User is authenticated");
        setToken(response.data.accessToken);
      }
    } catch (err: any) {
      console.log("ℹ️ No active session");
      // No session, user needs to login
    } finally {
      setIsLoading(false);
    }
  };

  const login = () => {
    // Redirect to OAuth server for login
    // After login, OAuth server will redirect back to config.redirectUri (backend callback)
    // Backend will handle token exchange and create session
    // Then backend redirects here, and we check session
    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      response_type: "code",
      scope: "openid profile email",
    });

    window.location.href = `${
      config.authorizationEndpoint
    }?${params.toString()}`;
  };

  const logout = async () => {
    try {
      await axios.post(
        `${config.backendUrl}/auth/logout`,
        {},
        {
          withCredentials: true,
        }
      );
      setToken(null);
      window.location.href = "/";
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    <AuthContext.Provider value={{ token, login, logout, isLoading, error }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
