import React from "react";
import type { Organization } from "../../types";
import { colors, borderRadius } from "../../styles/theme";

interface OrganizationDetailsProps {
  organization: Organization;
}

export const OrganizationDetails: React.FC<OrganizationDetailsProps> = ({
  organization,
}) => {
  return (
    <div
      style={{
        backgroundColor: colors.surfaceGlassStrong,
        backdropFilter: "blur(12px)",
        border: `1px solid ${colors.border}`,
        borderRadius: borderRadius.xl,
        padding: "24px",
        marginBottom: "24px",
      }}
    >
      <h2
        style={{
          fontSize: "1.125rem",
          fontWeight: 600,
          color: colors.textPrimary,
          marginBottom: "16px",
        }}
      >
        {organization.name}
      </h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
        }}
      >
        <div>
          <p
            style={{
              fontSize: "0.6875rem",
              color: colors.textTertiary,
              marginBottom: "0.375rem",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Organization ID
          </p>
          <p
            style={{
              fontSize: "0.8125rem",
              color: colors.textSecondary,
              fontFamily: "'Monaco', 'Menlo', monospace",
            }}
          >
            {organization.id}
          </p>
        </div>
        <div>
          <p
            style={{
              fontSize: "0.6875rem",
              color: colors.textTertiary,
              marginBottom: "0.375rem",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Created At
          </p>
          <p
            style={{
              fontSize: "0.8125rem",
              color: colors.textSecondary,
            }}
          >
            {new Date(organization.created_at).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </div>
    </div>
  );
};
