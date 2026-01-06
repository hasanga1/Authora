import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../../auth-sdk/AuthContext";
import { colors, borderRadius, shadows } from "../../styles/theme";

interface DeleteAppModalProps {
  appName: string;
  clientId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const DeleteAppModal: React.FC<DeleteAppModalProps> = ({
  appName,
  clientId,
  onClose,
  onSuccess,
}) => {
  const { token } = useAuth();
  const [confirmText, setConfirmText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isConfirmed = confirmText === appName;

  const handleDelete = async () => {
    if (!isConfirmed) return;

    setLoading(true);
    setError(null);

    try {
      await axios.delete(`http://localhost:4000/api/apps/${clientId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      onSuccess();
      onClose();
    } catch (err) {
      const errorMessage =
        (err as { response?: { data?: { error?: string } } }).response?.data
          ?.error || "Failed to delete application";
      setError(errorMessage);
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
        <div
          style={{
            width: "48px",
            height: "48px",
            borderRadius: "50%",
            background: "#FEE2E2",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "1rem",
          }}
        >
          <span style={{ fontSize: "1.5rem" }}>⚠️</span>
        </div>

        <h2
          style={{
            margin: "0 0 0.5rem 0",
            fontSize: "1.5rem",
            fontWeight: 700,
            color: colors.textPrimary,
          }}
        >
          Delete Application
        </h2>
        <p
          style={{
            margin: "0 0 1.5rem 0",
            fontSize: "0.875rem",
            color: colors.textSecondary,
            lineHeight: 1.6,
          }}
        >
          This action cannot be undone. This will permanently delete the{" "}
          <strong>{appName}</strong> application and remove all associated data.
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
            Type <strong>{appName}</strong> to confirm
          </label>
          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder={appName}
            style={{
              width: "100%",
              padding: "0.75rem",
              border: `1px solid ${colors.border}`,
              borderRadius: borderRadius.md,
              fontSize: "0.875rem",
              outline: "none",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "#EF4444";
              e.currentTarget.style.boxShadow = `0 0 0 3px rgba(239, 68, 68, 0.1)`;
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = colors.border;
              e.currentTarget.style.boxShadow = "none";
            }}
          />
        </div>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button
            type="button"
            onClick={handleDelete}
            disabled={!isConfirmed || loading}
            style={{
              flex: 1,
              padding: "0.75rem",
              background:
                !isConfirmed || loading ? colors.textSecondary : "#DC2626",
              color: "white",
              border: "none",
              borderRadius: borderRadius.md,
              fontSize: "0.875rem",
              fontWeight: 600,
              cursor: !isConfirmed || loading ? "not-allowed" : "pointer",
              opacity: !isConfirmed || loading ? 0.5 : 1,
            }}
          >
            {loading ? "Deleting..." : "Delete Application"}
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
      </div>
    </div>
  );
};
