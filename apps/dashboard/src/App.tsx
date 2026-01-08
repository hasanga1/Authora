import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth-sdk/AuthContext";
import { SignInPage } from "./pages/SignInPage";
import { colors } from "./styles/theme";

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
 * Dashboard Home Page (Placeholder)
 */
const DashboardHome: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <div style={styles.dashboard}>
      <div style={styles.dashboardCard}>
        <div style={styles.header}>
          <h1 style={styles.dashboardTitle}>Authora Console</h1>
          <button onClick={logout} style={styles.logoutButton}>
            Sign Out
          </button>
        </div>

        <div style={styles.welcomeSection}>
          <div style={styles.avatar}>
            {user?.picture ? (
              <img
                src={user.picture}
                alt={user.name || "User"}
                style={styles.avatarImage}
              />
            ) : (
              <div style={styles.avatarPlaceholder}>
                {user?.name?.charAt(0) || user?.email?.charAt(0) || "U"}
              </div>
            )}
          </div>
          <div>
            <h2 style={styles.welcomeTitle}>
              Welcome, {user?.name || user?.email}!
            </h2>
            <p style={styles.welcomeSubtitle}>
              You are successfully authenticated with Authora.
            </p>
          </div>
        </div>

        <div style={styles.infoBox}>
          <div style={styles.infoIcon}>ℹ️</div>
          <div>
            <h3 style={styles.infoTitle}>Dashboard Under Construction</h3>
            <p style={styles.infoText}>
              This is the authenticated area of your Authora Console. Additional
              features and management pages will be added here.
            </p>
          </div>
        </div>

        <div style={styles.userInfo}>
          <h3 style={styles.sectionTitle}>User Information</h3>
          <div style={styles.infoGrid}>
            <div style={styles.infoItem}>
              <span style={styles.label}>User ID:</span>
              <span style={styles.value}>{user?.id}</span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.label}>Email:</span>
              <span style={styles.value}>{user?.email}</span>
            </div>
            {user?.name && (
              <div style={styles.infoItem}>
                <span style={styles.label}>Name:</span>
                <span style={styles.value}>{user.name}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Main App Component
 */
function App() {
  return (
    <AuthProvider config={authConfig}>
      <BrowserRouter>
        <Routes>
          <Route path="/signin" element={<SignInPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardHome />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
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
  dashboard: {
    minHeight: "100vh",
    background: `linear-gradient(135deg, ${colors.background} 0%, #f0f9ff 100%)`,
    padding: "2rem",
  },
  dashboardCard: {
    maxWidth: "1200px",
    margin: "0 auto",
    background: colors.surface,
    borderRadius: "1.5rem",
    padding: "2.5rem",
    boxShadow:
      "0 20px 60px -15px rgba(0, 0, 0, 0.1), 0 10px 20px -10px rgba(0, 0, 0, 0.04)",
    border: `1px solid ${colors.borderLight}`,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "2.5rem",
    paddingBottom: "1.5rem",
    borderBottom: `2px solid ${colors.borderLight}`,
  },
  dashboardTitle: {
    margin: 0,
    fontSize: "1.875rem",
    fontWeight: 700,
    color: colors.textPrimary,
    letterSpacing: "-0.02em",
  },
  logoutButton: {
    padding: "0.625rem 1.25rem",
    background: "white",
    color: colors.textPrimary,
    border: `1px solid ${colors.borderLight}`,
    borderRadius: "0.5rem",
    fontSize: "0.875rem",
    fontWeight: 500,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  welcomeSection: {
    display: "flex",
    alignItems: "center",
    gap: "1.5rem",
    marginBottom: "2rem",
    padding: "1.5rem",
    background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.primary}05 100%)`,
    borderRadius: "1rem",
    border: `1px solid ${colors.primary}20`,
  },
  avatar: {
    width: "64px",
    height: "64px",
    flexShrink: 0,
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: "50%",
    objectFit: "cover",
  },
  avatarPlaceholder: {
    width: "100%",
    height: "100%",
    borderRadius: "50%",
    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryHover} 100%)`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontSize: "1.5rem",
    fontWeight: 600,
  },
  welcomeTitle: {
    margin: "0 0 0.25rem 0",
    fontSize: "1.5rem",
    fontWeight: 600,
    color: colors.textPrimary,
  },
  welcomeSubtitle: {
    margin: 0,
    fontSize: "0.875rem",
    color: colors.textSecondary,
  },
  infoBox: {
    display: "flex",
    gap: "1rem",
    padding: "1.5rem",
    marginBottom: "2rem",
    background: "#EFF6FF",
    border: "1px solid #DBEAFE",
    borderRadius: "1rem",
  },
  infoIcon: {
    fontSize: "1.5rem",
    flexShrink: 0,
  },
  infoTitle: {
    margin: "0 0 0.5rem 0",
    fontSize: "1rem",
    fontWeight: 600,
    color: colors.textPrimary,
  },
  infoText: {
    margin: 0,
    fontSize: "0.875rem",
    color: colors.textSecondary,
    lineHeight: 1.6,
  },
  userInfo: {
    padding: "1.5rem",
    background: colors.background,
    borderRadius: "1rem",
  },
  sectionTitle: {
    margin: "0 0 1rem 0",
    fontSize: "1.125rem",
    fontWeight: 600,
    color: colors.textPrimary,
  },
  infoGrid: {
    display: "grid",
    gap: "1rem",
  },
  infoItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0.75rem 0",
    borderBottom: `1px solid ${colors.borderLight}`,
  },
  label: {
    fontSize: "0.875rem",
    fontWeight: 500,
    color: colors.textSecondary,
  },
  value: {
    fontSize: "0.875rem",
    fontWeight: 500,
    color: colors.textPrimary,
    fontFamily: "monospace",
  },
};
