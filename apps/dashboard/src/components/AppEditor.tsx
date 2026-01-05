import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../auth-sdk/AuthContext";

interface AppEditorProps {
  app: any;
  onUpdate: () => void;
  onCancel: () => void;
}

const AVAILABLE_SCOPES = [
  {
    id: "email",
    label: "Email (email)",
    description: "Access to email address",
  },
  {
    id: "profile",
    label: "Profile (profile)",
    description: "Name, picture, nickname",
  },
  { id: "phone", label: "Phone (phone)", description: "Phone number" },
  {
    id: "address",
    label: "Address (address)",
    description: "Physical address",
  },
  { id: "roles", label: "Roles (roles)", description: "User roles/groups" },
];

export const AppEditor: React.FC<AppEditorProps> = ({
  app,
  onUpdate,
  onCancel,
}) => {
  const { token } = useAuth();

  // Parse existing config
  const existingConfig = app.config ? JSON.parse(app.config) : {};

  const [googleEnabled, setGoogleEnabled] = useState(
    existingConfig.social?.includes("google") || false
  );
  const [isSaving, setIsSaving] = useState(false);

  const [selectedScopes, setSelectedScopes] = useState<string[]>(
    app.allowedScopes ? app.allowedScopes.split(",") : ["openid"]
  );

  const toggleScope = (scopeId: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scopeId)
        ? prev.filter((s) => s !== scopeId)
        : [...prev, scopeId]
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    const newConfig = {
      social: googleEnabled ? ["google"] : [],
    };

    try {
      await axios.put(
        `http://localhost:4000/api/apps/${app.clientId}`,
        {
          config: { social: googleEnabled ? ["google"] : [] },
          // Send the new scopes string
          allowedScopes: selectedScopes.join(","),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      alert("Configuration & Scopes Saved!");
      onUpdate();
    } catch (err) {
      alert("Failed to save");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      style={
        {
          /* styles */
        }
      }
    >
      <h3>Edit App: {app.name}</h3>

      {/* ... Social Login Section ... */}

      <hr
        style={{
          margin: "20px 0",
          border: "none",
          borderTop: "1px solid #ddd",
        }}
      />

      <div style={{ marginBottom: "20px" }}>
        <h4>User Attribute Selection</h4>
        <p style={{ fontSize: "0.9rem", color: "#666", marginBottom: "10px" }}>
          Select scopes (grouped user attributes) that are allowed to be shared
          with this application.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "10px",
          }}
        >
          {AVAILABLE_SCOPES.map((scope) => (
            <label
              key={scope.id}
              style={{
                padding: "10px",
                border: "1px solid #eee",
                borderRadius: "4px",
                display: "flex",
                flexDirection: "column",
                cursor: "pointer",
                background: selectedScopes.includes(scope.id)
                  ? "#f0f9ff"
                  : "white",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontWeight: "bold",
                }}
              >
                <input
                  type="checkbox"
                  checked={selectedScopes.includes(scope.id)}
                  onChange={() => toggleScope(scope.id)}
                />
                {scope.label}
              </div>
              <span
                style={{
                  fontSize: "0.8rem",
                  color: "#777",
                  marginLeft: "24px",
                }}
              >
                {scope.description}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", gap: "10px" }}>
        <button
          onClick={handleSave}
          disabled={isSaving}
          style={{
            padding: "8px 16px",
            background: "green",
            color: "white",
            border: "none",
            borderRadius: "4px",
          }}
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
        <button
          onClick={onCancel}
          style={{
            padding: "8px 16px",
            background: "#ccc",
            border: "none",
            borderRadius: "4px",
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
};
