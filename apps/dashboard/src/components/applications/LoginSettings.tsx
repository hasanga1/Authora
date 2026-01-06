import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../../auth-sdk/AuthContext";
import { type Application } from "../../types";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { colors } from "../../styles/theme";

interface LoginSettingsProps {
  app: Application;
  onUpdate: () => void;
}

export const LoginSettings: React.FC<LoginSettingsProps> = ({
  app,
  onUpdate,
}) => {
  const { token } = useAuth();
  const [formLoginEnabled, setFormLoginEnabled] = useState(
    app.config?.includes("form") !== false
  );
  const [googleLoginEnabled, setGoogleLoginEnabled] = useState(
    app.config?.includes("google") || false
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);

      const enabledMethods = [];
      if (formLoginEnabled) enabledMethods.push("form");
      if (googleLoginEnabled) enabledMethods.push("google");

      await axios.put(
        `http://localhost:4000/api/apps/${app.id}`,
        {
          config: enabledMethods.join(","),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      alert("Settings saved successfully!");
      onUpdate();
    } catch (err) {
      console.error("Failed to update settings", err);
      alert("Failed to save settings. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {/* Login Methods Card */}
      <Card>
        <h3
          style={{
            margin: "0 0 1rem 0",
            fontSize: "1.125rem",
            fontWeight: 600,
            color: colors.textPrimary,
          }}
        >
          Login Methods
        </h3>
        <p
          style={{
            margin: "0 0 1.5rem 0",
            fontSize: "0.875rem",
            color: colors.textSecondary,
          }}
        >
          Choose which authentication methods are available for your users
        </p>

        <div style={{ display: "grid", gap: "1rem" }}>
          {/* Form-based Login */}
          <div
            style={{
              padding: "1rem",
              background: colors.background,
              borderRadius: "0.5rem",
              border: `2px solid ${
                formLoginEnabled ? colors.primary : colors.border
              }`,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontWeight: 600,
                    color: colors.textPrimary,
                    marginBottom: "0.25rem",
                  }}
                >
                  📧 Form-based Sign In/Sign Up
                </div>
                <div
                  style={{ fontSize: "0.875rem", color: colors.textSecondary }}
                >
                  Traditional username/email and password authentication
                </div>
              </div>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={formLoginEnabled}
                  onChange={(e) => setFormLoginEnabled(e.target.checked)}
                  style={{
                    width: "20px",
                    height: "20px",
                    cursor: "pointer",
                  }}
                />
              </label>
            </div>
          </div>

          {/* Google OAuth */}
          <div
            style={{
              padding: "1rem",
              background: colors.background,
              borderRadius: "0.5rem",
              border: `2px solid ${
                googleLoginEnabled ? colors.primary : colors.border
              }`,
              opacity: 0.7, // Show it's not fully implemented yet
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontWeight: 600,
                    color: colors.textPrimary,
                    marginBottom: "0.25rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  🔵 Google OAuth Sign In/Sign Up
                  <span
                    style={{
                      fontSize: "0.75rem",
                      background: "#FEF3C7",
                      color: "#92400E",
                      padding: "0.125rem 0.5rem",
                      borderRadius: "0.25rem",
                      fontWeight: 500,
                    }}
                  >
                    Coming Soon
                  </span>
                </div>
                <div
                  style={{ fontSize: "0.875rem", color: colors.textSecondary }}
                >
                  Allow users to sign in with their Google account
                </div>
              </div>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={googleLoginEnabled}
                  onChange={(e) => setGoogleLoginEnabled(e.target.checked)}
                  disabled
                  style={{
                    width: "20px",
                    height: "20px",
                    cursor: "not-allowed",
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.75rem" }}>
          <Button onClick={handleSave} disabled={saving} variant="primary">
            {saving ? "Saving..." : "Save Changes"}
          </Button>
          <Button variant="secondary" onClick={onUpdate}>
            Cancel
          </Button>
        </div>
      </Card>

      {/* App Details Card */}
      <Card>
        <h3
          style={{
            margin: "0 0 1rem 0",
            fontSize: "1.125rem",
            fontWeight: 600,
            color: colors.textPrimary,
          }}
        >
          Application Details
        </h3>

        <div style={{ display: "grid", gap: "1rem" }}>
          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.75rem",
                fontWeight: 600,
                color: colors.textTertiary,
                marginBottom: "0.5rem",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Application Name
            </label>
            <div
              style={{
                padding: "0.75rem",
                background: colors.background,
                borderRadius: "0.375rem",
                color: colors.textPrimary,
                fontWeight: 500,
              }}
            >
              {app.name}
            </div>
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.75rem",
                fontWeight: 600,
                color: colors.textTertiary,
                marginBottom: "0.5rem",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Client ID
            </label>
            <code
              style={{
                display: "block",
                padding: "0.75rem",
                background: colors.background,
                borderRadius: "0.375rem",
                color: colors.textSecondary,
                fontFamily: "monospace",
                fontSize: "0.875rem",
              }}
            >
              {app.clientId}
            </code>
          </div>

          {app.redirectUris && app.redirectUris.length > 0 && (
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  color: colors.textTertiary,
                  marginBottom: "0.5rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                Redirect URIs
              </label>
              <div
                style={{
                  padding: "0.75rem",
                  background: colors.background,
                  borderRadius: "0.375rem",
                }}
              >
                {app.redirectUris.map((uri, idx) => (
                  <code
                    key={idx}
                    style={{
                      display: "block",
                      color: colors.textSecondary,
                      fontFamily: "monospace",
                      fontSize: "0.875rem",
                      marginBottom:
                        idx < app.redirectUris!.length - 1 ? "0.5rem" : 0,
                    }}
                  >
                    {uri}
                  </code>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
