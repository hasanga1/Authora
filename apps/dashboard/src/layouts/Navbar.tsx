import React from "react";
import { useAuth } from "../auth-sdk/AuthContext";
import { colors, spacing, borderRadius, shadows } from "../styles/theme";

export const Navbar: React.FC = () => {
  const { logout, user } = useAuth();

  return (
    <nav
      style={{
        background: "rgba(255, 255, 255, 0.8)",
        borderBottom: `1px solid ${colors.borderLight}`,
        padding: `${spacing.lg} ${spacing.xl}`,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        position: "sticky",
        top: 0,
        zIndex: 100,
        boxShadow: shadows.sm,
        backdropFilter: "blur(20px)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: spacing.md }}>
        <div
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "0.75rem",
            background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryHover} 100%)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px -4px rgba(14, 165, 233, 0.4)",
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 2L3 7V11C3 16.55 6.84 21.74 12 23C17.16 21.74 21 16.55 21 11V7L12 2Z"
              fill="white"
              opacity="0.9"
            />
            <path
              d="M10 11L8 13L11 16L16 11L14 9L11 12L10 11Z"
              fill={colors.primary}
            />
          </svg>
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
            Authora Console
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

      <div style={{ display: "flex", alignItems: "center", gap: spacing.lg }}>
        {user && (
          <div
            style={{ display: "flex", alignItems: "center", gap: spacing.sm }}
          >
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                background: user.picture
                  ? `url(${user.picture}) center/cover`
                  : `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryLight} 100%)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: 600,
                fontSize: "0.875rem",
                border: `2px solid ${colors.surface}`,
                boxShadow: shadows.sm,
              }}
            >
              {!user.picture &&
                (user.name?.[0] || user.email?.[0] || "U").toUpperCase()}
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  color: colors.textPrimary,
                }}
              >
                {user.name || "User"}
              </span>
              <span
                style={{ fontSize: "0.75rem", color: colors.textSecondary }}
              >
                {user.email}
              </span>
            </div>
          </div>
        )}

        <div
          style={{
            width: "1px",
            height: "24px",
            background: colors.borderLight,
          }}
        />

        <button
          onClick={logout}
          style={{
            background: "rgba(255, 255, 255, 0.5)",
            color: colors.textSecondary,
            border: `1px solid ${colors.border}`,
            padding: `0.5rem 1rem`,
            borderRadius: borderRadius.md,
            cursor: "pointer",
            fontSize: "0.875rem",
            fontWeight: 500,
            transition: "all 0.2s",
            backdropFilter: "blur(4px)",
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
      </div>
    </nav>
  );
};
