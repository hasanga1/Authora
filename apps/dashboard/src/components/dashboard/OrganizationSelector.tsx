import React, { useState, useMemo } from "react";
import type { Organization } from "../../types";
import { colors } from "../../styles/theme";

interface OrganizationSelectorProps {
  organizations: Organization[];
  selectedOrganization: Organization | null;
  onSelectOrganization: (org: Organization) => void;
  onCreateOrganization?: () => void;
}

export const OrganizationSelector: React.FC<OrganizationSelectorProps> = ({
  organizations,
  selectedOrganization,
  onSelectOrganization,
  onCreateOrganization,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredOrganizations = useMemo(() => {
    if (!searchQuery) return organizations;
    return organizations.filter((org) =>
      org.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [organizations, searchQuery]);

  const handleSelect = (org: Organization) => {
    onSelectOrganization(org);
    setIsOpen(false);
    setSearchQuery("");
  };

  if (organizations.length === 0) {
    return (
      <button
        onClick={onCreateOrganization}
        style={{
          padding: "8px 16px",
          backgroundColor: colors.primary,
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "14px",
          fontWeight: "500",
        }}
      >
        + Create Organization
      </button>
    );
  }

  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          padding: "8px 16px",
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "14px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          minWidth: "200px",
          justifyContent: "space-between",
          color: colors.textPrimary,
        }}
      >
        <span style={{ fontWeight: "500" }}>
          {selectedOrganization?.name || "Select Organization"}
        </span>
        <span style={{ color: colors.textSecondary }}>▼</span>
      </button>

      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            borderRadius: "6px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
            minWidth: "250px",
            zIndex: 1000,
            maxHeight: "400px",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ padding: "8px" }}>
            <input
              type="text"
              placeholder="Search organizations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: "100%",
                padding: "8px",
                border: `1px solid ${colors.border}`,
                borderRadius: "4px",
                fontSize: "14px",
                outline: "none",
                backgroundColor: colors.surface,
                color: colors.textPrimary,
              }}
              autoFocus
            />
          </div>

          <div style={{ overflowY: "auto", maxHeight: "300px" }}>
            {filteredOrganizations.length === 0 ? (
              <div
                style={{
                  padding: "16px",
                  textAlign: "center",
                  color: colors.textSecondary,
                  fontSize: "14px",
                }}
              >
                No organizations found
              </div>
            ) : (
              filteredOrganizations.map((org) => (
                <button
                  key={org.id}
                  onClick={() => handleSelect(org)}
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: "none",
                    backgroundColor:
                      selectedOrganization?.id === org.id
                        ? colors.primaryLight
                        : "transparent",
                    cursor: "pointer",
                    textAlign: "left",
                    fontSize: "14px",
                    transition: "background-color 0.2s",
                    color: colors.textPrimary,
                  }}
                  onMouseEnter={(e) => {
                    if (selectedOrganization?.id !== org.id) {
                      e.currentTarget.style.backgroundColor = colors.background;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedOrganization?.id !== org.id) {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }
                  }}
                >
                  {org.name}
                </button>
              ))
            )}
          </div>

          {onCreateOrganization && (
            <div
              style={{
                borderTop: `1px solid ${colors.border}`,
                padding: "8px",
              }}
            >
              <button
                onClick={() => {
                  setIsOpen(false);
                  onCreateOrganization();
                }}
                style={{
                  width: "100%",
                  padding: "8px",
                  backgroundColor: colors.primary,
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "500",
                }}
              >
                + Create Organization
              </button>
            </div>
          )}
        </div>
      )}

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999,
          }}
        />
      )}
    </div>
  );
};
