import React from "react";
import { type Application } from "../../types";
import { colors, borderRadius, shadows } from "../../styles/theme";

interface ApplicationCardProps {
  application: Application;
  onClick?: (app: Application) => void;
}

export const ApplicationCard: React.FC<ApplicationCardProps> = ({
  application,
  onClick,
}) => {
  const [isHovered, setIsHovered] = React.useState(false);

  // Application type icons mapping
  const applicationTypeIcons: Record<string, string> = {
    web: "🌐",
    native: "📱",
    spa: "⚡",
    machine: "🤖",
  };

  const getApplicationTypeIcon = (type: string | undefined) => {
    if (!type) return "🏷️";
    return applicationTypeIcons[type.toLowerCase()] || "🏷️";
  };

  const handleClick = () => {
    if (onClick) {
      onClick(application);
    }
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
      style={{
        background: colors.surface,
        borderRadius: borderRadius.xl,
        padding: "1.75rem",
        cursor: "pointer",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: isHovered ? shadows.lg : shadows.md,
        transform: isHovered ? "translateY(-4px)" : "translateY(0)",
        border: `1px solid ${colors.primary}`,
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: "1.5rem" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            marginBottom: "0.5rem",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: borderRadius.lg,
              background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryHover} 100%)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.25rem",
              flexShrink: 0,
            }}
          >
            📱
          </div>
          <h3
            style={{
              margin: 0,
              fontSize: "1.125rem",
              fontWeight: 600,
              color: colors.textPrimary,
              lineHeight: 1.3,
            }}
          >
            {application.name}
          </h3>
        </div>
      </div>

      {/* Client ID */}
      <div style={{ marginBottom: "1.25rem", flex: 1 }}>
        <div
          style={{
            fontSize: "0.6875rem",
            color: colors.textTertiary,
            marginBottom: "0.375rem",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          Client ID
        </div>
        <div
          style={{
            fontSize: "0.8125rem",
            color: colors.textSecondary,
            background: colors.background,
            padding: "0.5rem 0.75rem",
            borderRadius: borderRadius.md,
            fontFamily: "'Monaco', 'Menlo', monospace",
            wordBreak: "break-all",
            border: `1px solid ${colors.borderLight}`,
          }}
        >
          {application.client_id}
        </div>
      </div>

      {/* Application Type */}
      <div style={{ marginBottom: "1.5rem" }}>
        <div
          style={{
            fontSize: "0.6875rem",
            color: colors.textTertiary,
            marginBottom: "0.5rem",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          Application Type
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {application.application_type ? (
            <span
              style={{
                background: "#D1FAE5",
                color: "#065F46",
                padding: "0.375rem 0.75rem",
                borderRadius: borderRadius.md,
                fontSize: "0.75rem",
                fontWeight: 600,
                display: "inline-flex",
                alignItems: "center",
                gap: "0.375rem",
              }}
            >
              <span style={{ fontSize: "0.875rem" }}>
                {getApplicationTypeIcon(application.application_type)}
              </span>
              {application.application_type}
            </span>
          ) : (
            <span
              style={{
                background: colors.background,
                color: colors.textSecondary,
                padding: "0.375rem 0.75rem",
                borderRadius: borderRadius.md,
                fontSize: "0.75rem",
                fontWeight: 600,
              }}
            >
              Not Configured
            </span>
          )}
        </div>
      </div>

      {/* Action */}
      <div
        style={{
          marginTop: "auto",
          paddingTop: "1rem",
          borderTop: `1px solid ${colors.borderLight}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span
          style={{
            fontSize: "0.875rem",
            fontWeight: 600,
            color: colors.primary,
          }}
        >
          View Details →
        </span>
        <div
          style={{
            width: "8px",
            height: "8px",
            borderRadius: "50%",
            background: colors.success,
            boxShadow: `0 0 0 3px ${colors.background}`,
          }}
        />
      </div>
    </div>
  );
};
