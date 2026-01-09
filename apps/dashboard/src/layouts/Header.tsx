import React from "react";
import type { Organization, Application } from "../types";
import { colors } from "../styles/theme";
import { OrganizationSelector } from "../components/dashboard/OrganizationSelector";
import { ApplicationSelector } from "../components/dashboard/ApplicationSelector";

interface HeaderProps {
  title: string;
  subtitle?: string;
  organizations: Organization[];
  selectedOrganization: Organization | null;
  applications: Application[];
  selectedApplication: Application | null;
  onSelectOrganization: (org: Organization) => void;
  onSelectApplication: (app: Application) => void;
  onCreateOrganization?: () => void;
  onApplicationCreated?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  organizations,
  selectedOrganization,
  applications,
  selectedApplication,
  onSelectOrganization,
  onSelectApplication,
  onCreateOrganization,
  onApplicationCreated,
}) => {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        padding: "1.5rem 2.5rem",
        background: colors.surfaceGlassStrong,
        backdropFilter: "blur(12px)",
        borderBottom: `1px solid ${colors.borderLight}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "2rem",
      }}
    >
      <div>
        <h1
          style={{
            margin: 0,
            fontSize: "1.5rem",
            fontWeight: 700,
            color: colors.textPrimary,
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            style={{
              margin: "4px 0 0 0",
              color: colors.textSecondary,
              fontSize: "0.875rem",
            }}
          >
            {subtitle}
          </p>
        )}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
          background: colors.surfaceGlass,
          padding: "0.5rem",
          borderRadius: "1rem",
          border: `1px solid ${colors.border}`,
          boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
          backdropFilter: "blur(10px)",
        }}
      >
        <OrganizationSelector
          organizations={organizations}
          selectedOrganization={selectedOrganization}
          onSelectOrganization={onSelectOrganization}
          onCreateOrganization={onCreateOrganization}
        />

        <div
          style={{
            width: "1px",
            height: "24px",
            background: colors.borderLight,
          }}
        />

        <ApplicationSelector
          applications={applications}
          selectedApplication={selectedApplication}
          onSelectApplication={onSelectApplication}
          organizationId={selectedOrganization?.id}
          onApplicationCreated={onApplicationCreated}
          disabled={!selectedOrganization}
        />
      </div>
    </header>
  );
};
