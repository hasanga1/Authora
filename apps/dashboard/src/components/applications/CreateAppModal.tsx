import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../../auth-sdk/AuthContext";
import { colors, borderRadius, shadows } from "../../styles/theme";

interface CreateAppModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateAppModal: React.FC<CreateAppModalProps> = ({
  onClose,
  onSuccess,
}) => {
  const { token } = useAuth();
  const [name, setName] = useState("");
  const [redirectUri, setRedirectUri] = useState("");
  const [origin, setOrigin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await axios.post(
        "http://localhost:4000/api/apps/register",
        {
          name,
          redirectUris: [redirectUri],
          origin,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      onSuccess();
      onClose();
    } catch (err) {
      setError(
        (err as any).response?.data?.error || "Failed to create application"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
        padding: "1rem",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: colors.surface,
          borderRadius: borderRadius.xl,
          padding: "2rem",
          maxWidth: "500px",
          width: "100%",
          boxShadow: shadows.xl,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          style={{
            margin: "0 0 0.5rem 0",
            fontSize: "1.5rem",
            fontWeight: 700,
            color: colors.textPrimary,
          }}
        >
          Create New Application
        </h2>
        <p
          style={{
            margin: "0 0 1.5rem 0",
            fontSize: "0.875rem",
            color: colors.textSecondary,
          }}
        >
          Register a new OAuth application to get started
        </p>

        {error && (
          <div
            style={{
              background: "#FEE2E2",
              color: "#991B1B",
              padding: "0.75rem",
              borderRadius: borderRadius.md,
              marginBottom: "1rem",
              fontSize: "0.875rem",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "1rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.875rem",
                fontWeight: 600,
                color: colors.textPrimary,
                marginBottom: "0.5rem",
              }}
            >
              Application Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="My Awesome App"
              style={{
                width: "100%",
                padding: "0.75rem",
                border: `1px solid ${colors.border}`,
                borderRadius: borderRadius.md,
                fontSize: "0.875rem",
                outline: "none",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = colors.primary;
                e.currentTarget.style.boxShadow = `0 0 0 3px rgba(20, 184, 166, 0.1)`;
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = colors.border;
                e.currentTarget.style.boxShadow = "none";
              }}
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.875rem",
                fontWeight: 600,
                color: colors.textPrimary,
                marginBottom: "0.5rem",
              }}
            >
              Redirect URI
            </label>
            <input
              type="url"
              value={redirectUri}
              onChange={(e) => setRedirectUri(e.target.value)}
              required
              placeholder="http://localhost:3000/callback"
              style={{
                width: "100%",
                padding: "0.75rem",
                border: `1px solid ${colors.border}`,
                borderRadius: borderRadius.md,
                fontSize: "0.875rem",
                outline: "none",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = colors.primary;
                e.currentTarget.style.boxShadow = `0 0 0 3px rgba(20, 184, 166, 0.1)`;
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = colors.border;
                e.currentTarget.style.boxShadow = "none";
              }}
            />
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.875rem",
                fontWeight: 600,
                color: colors.textPrimary,
                marginBottom: "0.5rem",
              }}
            >
              Allowed Origin
            </label>
            <input
              type="url"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              required
              placeholder="http://localhost:3000"
              style={{
                width: "100%",
                padding: "0.75rem",
                border: `1px solid ${colors.border}`,
                borderRadius: borderRadius.md,
                fontSize: "0.875rem",
                outline: "none",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = colors.primary;
                e.currentTarget.style.boxShadow = `0 0 0 3px rgba(20, 184, 166, 0.1)`;
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = colors.border;
                e.currentTarget.style.boxShadow = "none";
              }}
            />
          </div>

          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button
              type="submit"
              disabled={loading}
              style={{
                flex: 1,
                padding: "0.75rem",
                background: loading ? colors.textSecondary : colors.primary,
                color: "white",
                border: "none",
                borderRadius: borderRadius.md,
                fontSize: "0.875rem",
                fontWeight: 600,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Creating..." : "Create Application"}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              style={{
                padding: "0.75rem 1.5rem",
                background: colors.surface,
                color: colors.textSecondary,
                border: `1px solid ${colors.border}`,
                borderRadius: borderRadius.md,
                fontSize: "0.875rem",
                fontWeight: 600,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
