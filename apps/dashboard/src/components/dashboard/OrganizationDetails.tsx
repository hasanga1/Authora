import React from "react";
import type { Organization } from "../../types";
import { colors } from "../../styles/theme";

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
        borderRadius: "8px",
        padding: "24px",
        marginBottom: "24px",
      }}
    >
      <h2
        style={{
          fontSize: "24px",
          fontWeight: "600",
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
              fontSize: "12px",
              color: colors.textSecondary,
              marginBottom: "4px",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            Organization ID
          </p>
          <p
            style={{
              fontSize: "14px",
              color: colors.textPrimary,
              fontFamily: "monospace",
            }}
          >
            {organization.id}
          </p>
        </div>
        <div>
          <p
            style={{
              fontSize: "12px",
              color: colors.textSecondary,
              marginBottom: "4px",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            Created At
          </p>
          <p style={{ fontSize: "14px", color: colors.textPrimary }}>
            {new Date(organization.createdAt).toLocaleDateString("en-US", {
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
