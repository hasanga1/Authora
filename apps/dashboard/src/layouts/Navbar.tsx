import React from "react";
import { useAuth } from "../auth-sdk/AuthContext";
import { colors, spacing, borderRadius, shadows } from "../styles/theme";

export const Navbar: React.FC = () => {
  const { logout } = useAuth();

  return (
    <nav
      style={{
        background: colors.surface,
        borderBottom: `1px solid ${colors.borderLight}`,
        padding: `${spacing.lg} ${spacing.xl}`,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        position: "sticky",
        top: 0,
        zIndex: 100,
        boxShadow: shadows.sm,
        backdropFilter: "blur(10px)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: spacing.md }}>
        <div
          style={{
            width: "36px",
            height: "36px",
            borderRadius: borderRadius.lg,
            background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryHover} 100%)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.25rem",
          }}
        >
          🔐
        </div>
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: "1.25rem",
              fontWeight: 700,
              color: colors.textPrimary,
              letterSpacing: "-0.01em",
            }}
          >
            Authora
          </h1>
          <div
            style={{
              fontSize: "0.6875rem",
              color: colors.textTertiary,
              fontWeight: 500,
              marginTop: "0.125rem",
            }}
          >
            Developer Console
          </div>
        </div>
      </div>

      <button
        onClick={logout}
        style={{
          background: colors.surface,
          color: colors.textSecondary,
          border: `1px solid ${colors.border}`,
          padding: `0.5rem 1rem`,
          borderRadius: borderRadius.md,
          cursor: "pointer",
          fontSize: "0.875rem",
          fontWeight: 500,
          transition: "all 0.2s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = colors.background;
          e.currentTarget.style.borderColor = colors.primary;
          e.currentTarget.style.color = colors.textPrimary;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = colors.surface;
          e.currentTarget.style.borderColor = colors.border;
          e.currentTarget.style.color = colors.textSecondary;
        }}
      >
        Logout
      </button>
    </nav>
  );
};
