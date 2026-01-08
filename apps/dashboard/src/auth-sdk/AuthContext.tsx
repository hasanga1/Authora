import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import axios, { AxiosError } from "axios";

/**
 * OAuth 2.0 Configuration for Authorization Code Flow
 * Uses standard Authorization Code Grant (RFC 6749) with server-side token exchange
 */
interface AuthConfig {
  clientId: string;
  authorizationEndpoint: string;
  tokenEndpoint: string;
  backendUrl: string;
  redirectUri: string;
  scope?: string;
}

/**
 * User information from the OAuth provider
 */
interface User {
  id: string;
  email: string;
  name?: string;
  picture?: string;
}

/**
 * Auth context interface
 */
interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (returnTo?: string) => void;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

/**
 * AuthProvider Component
 * Manages OAuth 2.0 Authorization Code Flow authentication state
 * Uses httpOnly cookies for refresh token storage (handled by backend)
 */
export const AuthProvider: React.FC<{
  config: AuthConfig;
  children: React.ReactNode;
}> = ({ config, children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Check if user has an active session
   * Called on mount and after OAuth callback
   */
  const checkSession = useCallback(async () => {
    try {
      const response = await axios.get(`${config.backendUrl}/auth/session`, {
        withCredentials: true, // Include httpOnly cookies
      });

      if (response.data.authenticated) {
        setUser(response.data.user);
        setAccessToken(response.data.accessToken);
        setError(null);
      } else {
        setUser(null);
        setAccessToken(null);
      }
    } catch (err) {
      const axiosError = err as AxiosError;
      if (axiosError.response?.status !== 401) {
        console.error("Session check failed:", err);
        setError("Failed to verify session");
      }
      setUser(null);
      setAccessToken(null);
    } finally {
      setIsLoading(false);
    }
  }, [config.backendUrl]);

  /**
   * Refresh the access token using the refresh token
   */
  const refreshSession = useCallback(async () => {
    try {
      const response = await axios.post(
        `${config.backendUrl}/auth/refresh`,
        {},
        {
          withCredentials: true,
        }
      );

      if (response.data.accessToken) {
        setAccessToken(response.data.accessToken);
        setError(null);
      }
    } catch (err) {
      console.error("Token refresh failed:", err);
      setUser(null);
      setAccessToken(null);
      setError("Session expired. Please sign in again.");
    }
  }, [config.backendUrl]);

  /**
   * Initialize session on mount
   */
  useEffect(() => {
    checkSession();
  }, [checkSession]);

  /**
   * Initiate OAuth Authorization Code Flow
   * Redirects to authorization server
   */
  const login = useCallback(
    (returnTo?: string) => {
      // Store return URL in sessionStorage to redirect after login
      if (returnTo) {
        sessionStorage.setItem("auth_return_to", returnTo);
      }

      // Build authorization request
      const params = new URLSearchParams({
        client_id: config.clientId,
        redirect_uri: config.redirectUri,
        response_type: "code",
        scope: config.scope || "openid profile email",
        state: generateState(),
      });

      // Redirect to authorization endpoint
      window.location.href = `${
        config.authorizationEndpoint
      }?${params.toString()}`;
    },
    [config]
  );

  /**
   * Logout user and clear session
   */
  const logout = useCallback(async () => {
    try {
      await axios.post(
        `${config.backendUrl}/auth/logout`,
        {},
        {
          withCredentials: true,
        }
      );
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setUser(null);
      setAccessToken(null);
      sessionStorage.removeItem("auth_return_to");
      window.location.href = "/signin";
    }
  }, [config.backendUrl]);

  const value: AuthContextType = {
    user,
    accessToken,
    isAuthenticated: !!user && !!accessToken,
    isLoading,
    error,
    login,
    logout,
    refreshSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Hook to access auth context
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

/**
 * Generate a random state parameter for CSRF protection
 */
function generateState(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join(
    ""
  );
}
