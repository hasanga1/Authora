import React, { useState } from "react";
import { AuthProvider, useAuth } from "./auth-sdk/AuthContext";
import { type Application } from "./types";
import { Navbar } from "./layouts/Navbar";
import { Button } from "./components/ui/Button";
import { ApplicationsListPage } from "./pages/ApplicationsListPage";
import { ApplicationDetailPage } from "./pages/ApplicationDetailPage";
import { colors } from "./styles/theme";

// CONFIGURATION
const authConfig = {
  clientId: "iam_dashboard_client",
  authorizationEndpoint: "http://localhost:4000/oauth/authorize",
  backendUrl: "http://localhost:4000", // Backend handles OAuth
  redirectUri: "http://localhost:4000/auth/callback", // Points to backend
};

// --- MAIN COMPONENT ---

const Main = () => {
  const { token, login, isLoading } = useAuth();
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  if (isLoading) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: colors.background,
          color: colors.textSecondary,
          fontSize: "1.125rem",
        }}
      >
        Loading Console...
      </div>
    );
  }

  if (!token) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          background: colors.background,
          backgroundImage: "radial-gradient(#ccfbf1 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          padding: "2rem",
        }}
      >
        <div
          style={{
            maxWidth: "500px",
            textAlign: "center",
            background: colors.surface,
            padding: "3rem 2.5rem",
            borderRadius: "1rem",
            boxShadow:
              "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
            border: `1px solid ${colors.borderLight}`,
          }}
        >
          <div
            style={{
              width: "64px",
              height: "64px",
              margin: "0 auto 1.5rem",
              borderRadius: "1rem",
              background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryHover} 100%)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "2rem",
            }}
          >
            🔐
          </div>
          <h1
            style={{
              margin: "0 0 0.75rem 0",
              fontSize: "2rem",
              fontWeight: 700,
              color: colors.textPrimary,
              letterSpacing: "-0.02em",
            }}
          >
            Authora Console
          </h1>
          <p
            style={{
              margin: "0 0 2rem 0",
              fontSize: "1rem",
              color: colors.textSecondary,
              lineHeight: 1.6,
            }}
          >
            Manage your OAuth applications, authentication settings, and user
            access
          </p>
          <Button
            onClick={login}
            variant="primary"
            size="lg"
            style={{
              fontSize: "1rem",
              padding: "0.875rem 2rem",
              width: "100%",
            }}
          >
            Sign In to Console
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        background: colors.background,
        backgroundImage: "radial-gradient(#ccfbf1 1px, transparent 1px)",
        backgroundSize: "20px 20px",
        minHeight: "100vh",
      }}
    >
      <Navbar />

      {selectedApp ? (
        <ApplicationDetailPage
          key={refreshKey}
          app={selectedApp}
          onBack={() => {
            setSelectedApp(null);
            setRefreshKey((k) => k + 1); // Refresh the list when going back
          }}
          onUpdate={() => {
            setSelectedApp(null);
            setRefreshKey((k) => k + 1);
          }}
          onDelete={() => {
            setRefreshKey((k) => k + 1); // Refresh the list after deletion
          }}
        />
      ) : (
        <ApplicationsListPage key={refreshKey} onSelectApp={setSelectedApp} />
      )}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider config={authConfig}>
      <Main />
    </AuthProvider>
  );
}
