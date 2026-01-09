import React from "react";
import type { Application } from "../../types";
import { colors } from "../../styles/theme";

interface ApplicationCardProps {
  application: Application;
}

export const ApplicationCard: React.FC<ApplicationCardProps> = ({
  application,
}) => {
  return (
    <div
      style={{
        backgroundColor: colors.surfaceGlassStrong,
        backdropFilter: "blur(12px)",
        border: `1px solid ${colors.primary}`,
        borderRadius: "8px",
        padding: "20px",
        transition: "box-shadow 0.2s, transform 0.2s",
        cursor: "pointer",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "0 10px 20px rgba(0, 0, 0, 0.12)";
        e.currentTarget.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      <h3
        style={{
          fontSize: "18px",
          fontWeight: "600",
          color: colors.textPrimary,
          marginBottom: "12px",
        }}
      >
        {application.name}
      </h3>

      <div style={{ marginBottom: "8px" }}>
        <p
          style={{
            fontSize: "12px",
            color: colors.textSecondary,
            marginBottom: "4px",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          Client ID
        </p>
        <p
          style={{
            fontSize: "13px",
            color: colors.textPrimary,
            fontFamily: "monospace",
            wordBreak: "break-all",
          }}
        >
          {application.clientId}
        </p>
      </div>

      {application.createdAt && (
        <div
          style={{
            marginTop: "12px",
            paddingTop: "12px",
            borderTop: `1px solid ${colors.primary}`,
          }}
        >
          <p style={{ fontSize: "12px", color: colors.textSecondary }}>
            Created{" "}
            {new Date(application.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>
      )}
    </div>
  );
};
