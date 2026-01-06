// apps/playground/src/auth-sdk/AuthContext.tsx
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
} from "react";
import axios from "axios";
import { generateCodeChallenge, generateCodeVerifier } from "./pkce";

interface AuthConfig {
  clientId: string;
  authorizationEndpoint: string;
  tokenEndpoint: string;
  redirectUri: string;
}

interface AuthContextType {
  token: string | null;
  login: () => void;
  logout: () => void;
  isLoading: boolean;
  error: string | null; // Added Error state for debugging
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{
  config: AuthConfig;
  children: React.ReactNode;
}> = ({ config, children }) => {
  const [token, setToken] = useState<string | null>(() => {
    // Initialize from localStorage on first render
    return localStorage.getItem("auth_token");
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Ref to prevent Strict Mode from firing twice
  const effectRan = useRef(false);

  useEffect(() => {
    // 1. Prevent double-invocation in React 18 Dev Mode
    if (effectRan.current === true) return;

    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    if (code) {
      // Mark as run so we don't run it again
      effectRan.current = true;
      handleTokenExchange(code);
    } else {
      setIsLoading(false);
    }
  }, []); // Run once on mount

  const handleTokenExchange = async (code: string) => {
    setIsLoading(true);
    const verifier = sessionStorage.getItem("pkce_verifier");

    if (!verifier) {
      setError("Security Error: No PKCE verifier found in session.");
      setIsLoading(false);
      return;
    }

    try {
      console.log("🔵 Exchanging code for token...");
      const response = await axios.post(config.tokenEndpoint, {
        grant_type: "authorization_code",
        code: code,
        redirect_uri: config.redirectUri,
        client_id: config.clientId,
        code_verifier: verifier,
      });

      console.log("✅ Token received:", response.data);
      const accessToken = response.data.access_token;
      setToken(accessToken);

      // Persist token to localStorage
      localStorage.setItem("auth_token", accessToken);

      // Clear the code from URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (err: any) {
      console.error("🔴 Login failed:", err.response?.data || err.message);
      setError(`Login Failed: ${err.response?.data?.error || err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async () => {
    const verifier = generateCodeVerifier();
    const challenge = await generateCodeChallenge(verifier);
    sessionStorage.setItem("pkce_verifier", verifier);

    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      response_type: "code",
      code_challenge: challenge,
      scope: "openid profile",
    });

    window.location.href = `${
      config.authorizationEndpoint
    }?${params.toString()}`;
  };

  const logout = () => {
    setToken(null);
    localStorage.removeItem("auth_token");
    sessionStorage.removeItem("pkce_verifier");
    window.location.href = "/";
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
