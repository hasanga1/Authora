// apps/dashboard/src/App.tsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { AuthProvider, useAuth } from "./auth-sdk/AuthContext";
import { AppEditor } from "./components/AppEditor";
import { UserList } from "./components/UserList";

// CONFIGURATION
const authConfig = {
  clientId: "911e3674-b0f7-43bd-8519-f04d744a4e57",
  authorizationEndpoint: "http://localhost:4000/oauth/authorize",
  tokenEndpoint: "http://localhost:4000/oauth/token",
  redirectUri: "http://localhost:5000/callback", // Port 5000!
};

// --- COMPONENTS ---

// 1. The Navbar (Shows who is logged in)
const Navbar = () => {
  const { logout } = useAuth();
  return (
    <nav
      style={{
        padding: "15px",
        background: "#2c3e50",
        color: "white",
        display: "flex",
        justifyContent: "space-between",
      }}
    >
      <span style={{ fontWeight: "bold" }}>MyAuth Console</span>
      <button
        onClick={logout}
        style={{
          background: "white",
          color: "black",
          border: "none",
          padding: "5px 10px",
          cursor: "pointer",
        }}
      >
        Logout
      </button>
    </nav>
  );
};

// 2. The Applications List (Fetch data from API)
const DashboardHome = () => {
  const { token } = useAuth();
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingApp, setEditingApp] = useState<any>(null);

  // Fetch Apps from Server
  useEffect(() => {
    const fetchApps = async () => {
      try {
        // We need to create this endpoint in the next step!
        const res = await axios.get("http://localhost:4000/api/apps", {
          headers: { Authorization: `Bearer ${token}` }, // Send the token!
        });
        setApps(res.data);
      } catch (err) {
        console.error("Failed to fetch apps", err);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchApps();
  }, [token]);

  return (
    <div>
      <h2 style={{ color: "#333", marginBottom: "20px" }}>Your Applications</h2>

      {/* If editing, show editor */}
      {editingApp ? (
        <AppEditor
          app={editingApp}
          onUpdate={() => {
            setEditingApp(null); /* Reload apps here if needed */
          }}
          onCancel={() => setEditingApp(null)}
        />
      ) : (
        // List Apps
        <div style={{ display: "grid", gap: "20px" }}>
          {apps.map((app) => (
            <div
              key={app.id}
              style={{
                border: "1px solid #ddd",
                padding: "20px",
                borderRadius: "8px",
                background: "white",
              }}
            >
              <h3 style={{ color: "#333", marginBottom: "10px" }}>
                {app.name}
              </h3>
              <p style={{ color: "#666", marginBottom: "8px" }}>
                Client ID: {app.clientId}
              </p>

              {/* Show current status */}
              <p style={{ color: "#666", marginBottom: "15px" }}>
                Google Login:{" "}
                {app.config?.includes("google") ? "✅ On" : "❌ Off"}
              </p>

              <button
                onClick={() => setEditingApp(app)}
                style={{
                  padding: "8px 16px",
                  background: "#007bff",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                }}
              >
                Manage Login Flow
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// 3. The Main Layout
const Main = () => {
  const { token, login, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<"apps" | "users">("apps"); // <--- Tab State

  if (isLoading) return <div>Loading Console...</div>;

  if (!token) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
        }}
      >
        <h1>Developer Portal</h1>
        <p>Manage your applications and login flows.</p>
        <button
          onClick={login}
          style={{
            fontSize: "1.2rem",
            padding: "10px 20px",
            cursor: "pointer",
            background: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "5px",
          }}
        >
          Log In to Console
        </button>
      </div>
    );
  }

  return (
    <div style={{ background: "#f4f6f8", minHeight: "100vh" }}>
      <Navbar />

      {/* Sub-Navigation Tabs */}
      <div
        style={{
          background: "white",
          padding: "0 40px",
          borderBottom: "1px solid #ddd",
        }}
      >
        <button
          onClick={() => setActiveTab("apps")}
          style={{
            padding: "15px 20px",
            background: "none",
            border: "none",
            borderBottom: activeTab === "apps" ? "2px solid #007bff" : "none",
            cursor: "pointer",
            fontWeight: activeTab === "apps" ? "bold" : "normal",
            color: activeTab === "apps" ? "#007bff" : "#666",
          }}
        >
          Applications
        </button>
        <button
          onClick={() => setActiveTab("users")}
          style={{
            padding: "15px 20px",
            background: "none",
            border: "none",
            borderBottom: activeTab === "users" ? "2px solid #007bff" : "none",
            cursor: "pointer",
            fontWeight: activeTab === "users" ? "bold" : "normal",
            color: activeTab === "users" ? "#007bff" : "#666",
          }}
        >
          Users
        </button>
      </div>

      <div style={{ padding: "20px 40px" }}>
        {activeTab === "apps" ? <DashboardHome /> : <UserList />}
      </div>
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
