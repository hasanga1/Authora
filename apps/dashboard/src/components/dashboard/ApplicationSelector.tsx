import React, { useState, useMemo } from "react";
import type { Application } from "../../types";
import { colors } from "../../styles/theme";

interface ApplicationSelectorProps {
  applications: Application[];
  selectedApplication: Application | null;
  onSelectApplication: (app: Application) => void;
  onCreateApplication?: () => void;
  disabled?: boolean;
}

export const ApplicationSelector: React.FC<ApplicationSelectorProps> = ({
  applications,
  selectedApplication,
  onSelectApplication,
  onCreateApplication,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredApplications = useMemo(() => {
    if (!searchQuery) return applications;
    return applications.filter((app) =>
      app.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [applications, searchQuery]);

  const handleSelect = (app: Application) => {
    onSelectApplication(app);
    setIsOpen(false);
    setSearchQuery("");
  };

  if (disabled) {
    return (
      <button
        disabled
        style={{
          padding: "8px 16px",
          backgroundColor: colors.background,
          color: colors.textSecondary,
          border: `1px solid ${colors.border}`,
          borderRadius: "6px",
          cursor: "not-allowed",
          fontSize: "14px",
          minWidth: "200px",
        }}
      >
        Select Application
      </button>
    );
  }

  if (applications.length === 0) {
    return (
      <button
        onClick={onCreateApplication}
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
        + Create Application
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
          {selectedApplication?.name || "Select Application"}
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
              placeholder="Search applications..."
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
            {filteredApplications.length === 0 ? (
              <div
                style={{
                  padding: "16px",
                  textAlign: "center",
                  color: colors.textSecondary,
                  fontSize: "14px",
                }}
              >
                No applications found
              </div>
            ) : (
              filteredApplications.map((app) => (
                <button
                  key={app.id}
                  onClick={() => handleSelect(app)}
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: "none",
                    backgroundColor:
                      selectedApplication?.id === app.id
                        ? colors.primaryLight
                        : "transparent",
                    cursor: "pointer",
                    textAlign: "left",
                    fontSize: "14px",
                    transition: "background-color 0.2s",
                    color: colors.textPrimary,
                  }}
                  onMouseEnter={(e) => {
                    if (selectedApplication?.id !== app.id) {
                      e.currentTarget.style.backgroundColor = colors.background;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedApplication?.id !== app.id) {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }
                  }}
                >
                  {app.name}
                </button>
              ))
            )}
          </div>

          {onCreateApplication && (
            <div
              style={{
                borderTop: `1px solid ${colors.border}`,
                padding: "8px",
              }}
            >
              <button
                onClick={() => {
                  setIsOpen(false);
                  onCreateApplication();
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
                + Create Application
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
