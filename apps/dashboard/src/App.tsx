import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth-sdk/AuthContext";
import { SignInPage } from "./pages/SignInPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ApplicationDetailPage } from "./pages/ApplicationDetailPage";
import { colors } from "./styles/theme";
import { ThemeProvider } from "./styles/ThemeProvider";

/**
 * OAuth 2.0 Configuration
 * Using Authorization Code Flow with Refresh Token
 * Configuration loaded from environment variables
 */
const authConfig = {
  clientId: import.meta.env.VITE_CLIENT_ID,
  authorizationEndpoint: import.meta.env.VITE_AUTHORIZATION_ENDPOINT,
  tokenEndpoint: import.meta.env.VITE_TOKEN_ENDPOINT,
  backendUrl: import.meta.env.VITE_BACKEND_URL,
  redirectUri: import.meta.env.VITE_REDIRECT_URI,
  scope: import.meta.env.VITE_SCOPE,
};

// Validate required environment variables
const requiredEnvVars = [
  "VITE_CLIENT_ID",
  "VITE_AUTHORIZATION_ENDPOINT",
  "VITE_TOKEN_ENDPOINT",
  "VITE_BACKEND_URL",
  "VITE_REDIRECT_URI",
  "VITE_SCOPE",
];

const missingEnvVars = requiredEnvVars.filter(
  (varName) => !import.meta.env[varName]
);

if (missingEnvVars.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missingEnvVars.join(", ")}. ` +
      `Please check your .env file.`
  );
}

/**
 * Protected Route Component
 * Redirects to sign-in if not authenticated
 */
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner} />
        <p style={styles.loadingText}>Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace />;
  }

  return <>{children}</>;
};

/**
 * Main App Component
 */
function App() {
  return (
    <AuthProvider config={authConfig}>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/signin" element={<SignInPage />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/:appName"
              element={
                <ProtectedRoute>
                  <ApplicationDetailPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;

// Styles
const styles: { [key: string]: React.CSSProperties } = {
  loadingContainer: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    background: colors.background,
    gap: "1.5rem",
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: `4px solid ${colors.borderLight}`,
    borderTop: `4px solid ${colors.primary}`,
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  loadingText: {
    margin: 0,
    fontSize: "1rem",
    color: colors.textSecondary,
  },
};
