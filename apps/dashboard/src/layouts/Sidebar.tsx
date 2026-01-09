import React from "react";
import { useAuth } from "../auth-sdk/AuthContext";
import { colors, spacing, borderRadius, shadows } from "../styles/theme";
import { useTheme } from "../styles/themeContext";

export const Sidebar: React.FC = () => {
  const { logout, user } = useAuth();
  const { mode, toggle } = useTheme();

  return (
    <aside
      style={{
        width: "280px",
        height: "100vh",
        background: colors.surfaceGlassStrong,
        backdropFilter: "blur(20px)",
        borderRight: `1px solid ${colors.borderLight}`,
        padding: spacing.xl,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "fixed",
        left: 0,
        top: 0,
        zIndex: 100,
        boxShadow: shadows.lg,
      }}
    >
      <div>
        {/* Logo Section */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: spacing.md,
            marginBottom: "3rem",
          }}
        >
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
              flexShrink: 0,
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
              Console
            </div>
          </div>
        </div>

        {/* Navigation Links - Placeholder for now */}
        <div
          style={{ display: "flex", flexDirection: "column", gap: spacing.sm }}
        >
          <div
            style={{
              padding: "0.75rem 1rem",
              background: colors.surfaceHover,
              color: colors.primary,
              borderRadius: borderRadius.md,
              fontWeight: 600,
              fontSize: "0.9rem",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              cursor: "pointer",
              border: `1px solid ${colors.borderLight}`,
            }}
          >
            <span>📊</span> Dashboard
          </div>
          <div
            style={{
              padding: "0.75rem 1rem",
              color: colors.textSecondary,
              borderRadius: borderRadius.md,
              fontWeight: 500,
              fontSize: "0.9rem",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = colors.surfaceHover)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            <span>⚙️</span> Settings
          </div>
        </div>
      </div>

      {/* User Profile & Logout */}
      <div>
        <button
          onClick={toggle}
          type="button"
          style={{
            width: "100%",
            height: "36px",
            padding: "0 12px",
            borderRadius: "9999px",
            border: `1px solid ${colors.border}`,
            background: colors.surfaceGlass,
            color: colors.textPrimary,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            fontSize: "0.8125rem",
            fontWeight: 600,
            backdropFilter: "blur(10px)",
            transition: "all 0.2s",
            marginBottom: spacing.lg,
          }}
          aria-label={
            mode === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          title={mode === "dark" ? "Light mode" : "Dark mode"}
        >
          <span style={{ fontSize: "0.95rem" }}>
            {mode === "dark" ? "☀️" : "🌙"}
          </span>
          {mode === "dark" ? "Light" : "Dark"}
        </button>

        <div
          style={{
            paddingTop: spacing.lg,
            borderTop: `1px solid ${colors.borderLight}`,
          }}
        >
          {user && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: spacing.md,
                marginBottom: spacing.lg,
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  background: user.picture
                    ? `url(${user.picture}) center/cover`
                    : `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryLight} 100%)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontWeight: 600,
                  fontSize: "1rem",
                  border: `2px solid ${colors.surface}`,
                  boxShadow: shadows.sm,
                }}
              >
                {!user.picture &&
                  (user.name?.[0] || user.email?.[0] || "U").toUpperCase()}
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                }}
              >
                <span
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: colors.textPrimary,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {user.name || "User"}
                </span>
                <span
                  style={{
                    fontSize: "0.75rem",
                    color: colors.textSecondary,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {user.email}
                </span>
              </div>
            </div>
          )}

          <button
            onClick={logout}
            style={{
              width: "100%",
              background: "transparent",
              color: colors.textSecondary,
              border: `1px solid ${colors.border}`,
              padding: `0.75rem 1rem`,
              borderRadius: borderRadius.md,
              cursor: "pointer",
              fontSize: "0.875rem",
              fontWeight: 500,
              transition: "all 0.2s",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#FEF2F2";
              e.currentTarget.style.borderColor = "#FCA5A5";
              e.currentTarget.style.color = "#DC2626";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.borderColor = colors.border;
              e.currentTarget.style.color = colors.textSecondary;
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
};
