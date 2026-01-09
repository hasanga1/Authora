import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../auth-sdk/AuthContext";
import type { Organization, Application } from "../types";
import { colors } from "../styles/theme";
import { OrganizationSelector } from "../components/dashboard/OrganizationSelector";
import { ApplicationSelector } from "../components/dashboard/ApplicationSelector";
import { Sidebar } from "../layouts/Sidebar";
import { OrganizationDetails } from "../components/dashboard/OrganizationDetails";
import { ApplicationCard } from "../components/dashboard/ApplicationCard";

const backendUrl = import.meta.env.VITE_BACKEND_URL;

export const DashboardPage: React.FC = () => {
  const { accessToken } = useAuth();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [selectedOrganization, setSelectedOrganization] =
    useState<Organization | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApplication, setSelectedApplication] =
    useState<Application | null>(null);
  const [isLoadingOrgs, setIsLoadingOrgs] = useState(true);
  const [isLoadingApps, setIsLoadingApps] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch organizations on mount
  useEffect(() => {
    const fetchOrganizations = async () => {
      try {
        setIsLoadingOrgs(true);
        const response = await axios.get(`${backendUrl}/api/organizations`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          withCredentials: true,
        });

        const orgs = response.data.data || [];
        setOrganizations(orgs);

        // Auto-select first organization if available
        if (orgs.length > 0) {
          setSelectedOrganization(orgs[0]);
        }
      } catch (err) {
        console.error("Failed to fetch organizations:", err);
        setError("Failed to load organizations");
      } finally {
        setIsLoadingOrgs(false);
      }
    };

    if (accessToken) {
      fetchOrganizations();
    }
  }, [accessToken]);

  // Fetch applications when organization is selected
  useEffect(() => {
    const fetchApplications = async () => {
      if (!selectedOrganization) {
        setApplications([]);
        setSelectedApplication(null);
        return;
      }

      try {
        setIsLoadingApps(true);
        const response = await axios.get(
          `${backendUrl}/api/organizations/${selectedOrganization.id}/applications`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            withCredentials: true,
          }
        );

        setApplications(response.data.data || []);
        setSelectedApplication(null);
      } catch (err) {
        console.error("Failed to fetch applications:", err);
        setApplications([]);
      } finally {
        setIsLoadingApps(false);
      }
    };

    fetchApplications();
  }, [selectedOrganization, accessToken]);

  const handleCreateOrganization = () => {
    alert("Create Organization functionality will be implemented later");
  };

  const handleCreateApplication = () => {
    alert("Create Application functionality will be implemented later");
  };

  if (isLoadingOrgs) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          color: colors.textSecondary,
        }}
      >
        Loading...
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex" }}>
      <Sidebar />

      {/* Main Layout */}
      <div
        style={{
          flex: 1,
          marginLeft: "280px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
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
              Overview
            </h1>
            <p
              style={{
                margin: "4px 0 0 0",
                color: colors.textSecondary,
                fontSize: "0.875rem",
              }}
            >
              Welcome back to your console
            </p>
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
              onSelectOrganization={setSelectedOrganization}
              onCreateOrganization={handleCreateOrganization}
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
              onSelectApplication={setSelectedApplication}
              onCreateApplication={handleCreateApplication}
              disabled={!selectedOrganization}
            />
          </div>
        </header>

        {/* Main Content */}
        <main
          style={{
            flex: 1,
            padding: "2.5rem",
            maxWidth: "1600px",
            width: "100%",
            margin: "0 auto",
          }}
        >
          {error && (
            <div
              style={{
                backgroundColor: "#fee",
                border: "1px solid #fcc",
                color: "#c33",
                padding: "16px",
                borderRadius: "8px",
                marginBottom: "24px",
              }}
            >
              {error}
            </div>
          )}

          {organizations.length === 0 ? (
            // No organizations - show introduction
            <div
              style={{
                backgroundColor: colors.surfaceGlassStrong,
                backdropFilter: "blur(12px)",
                border: `1px solid ${colors.border}`,
                borderRadius: "8px",
                padding: "48px",
                textAlign: "center",
                maxWidth: "600px",
                margin: "0 auto",
              }}
            >
              <h2
                style={{
                  fontSize: "28px",
                  fontWeight: "600",
                  color: colors.textPrimary,
                  marginBottom: "16px",
                }}
              >
                Welcome to Auth Platform
              </h2>
              <p
                style={{
                  fontSize: "16px",
                  color: colors.textSecondary,
                  marginBottom: "32px",
                  lineHeight: "1.6",
                }}
              >
                Auth Platform helps you manage authentication for your
                applications with ease. Create an organization to get started
                and manage your OAuth applications, users, and more.
              </p>
              <button
                onClick={handleCreateOrganization}
                style={{
                  padding: "12px 32px",
                  backgroundColor: colors.primary,
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "16px",
                  fontWeight: "500",
                }}
              >
                Create Your First Organization
              </button>
            </div>
          ) : (
            // Has organizations - show dashboard
            <>
              {selectedOrganization && (
                <>
                  <OrganizationDetails organization={selectedOrganization} />

                  <div style={{ marginBottom: "16px" }}>
                    <h3
                      style={{
                        fontSize: "20px",
                        fontWeight: "600",
                        color: colors.textPrimary,
                        marginBottom: "16px",
                      }}
                    >
                      Applications
                    </h3>

                    {isLoadingApps ? (
                      <div
                        style={{
                          textAlign: "center",
                          padding: "32px",
                          color: colors.textSecondary,
                        }}
                      >
                        Loading applications...
                      </div>
                    ) : applications.length === 0 ? (
                      <div
                        style={{
                          backgroundColor: colors.surfaceGlassStrong,
                          backdropFilter: "blur(12px)",
                          border: `1px solid ${colors.border}`,
                          borderRadius: "8px",
                          padding: "32px",
                          textAlign: "center",
                        }}
                      >
                        <p
                          style={{
                            fontSize: "16px",
                            color: colors.textSecondary,
                            marginBottom: "16px",
                          }}
                        >
                          No applications yet. Create your first application to
                          get started.
                        </p>
                        <button
                          onClick={handleCreateApplication}
                          style={{
                            padding: "10px 24px",
                            backgroundColor: colors.primary,
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: "500",
                          }}
                        >
                          Create Application
                        </button>
                      </div>
                    ) : (
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fill, minmax(320px, 1fr))",
                          gap: "20px",
                        }}
                      >
                        {applications.map((app) => (
                          <ApplicationCard key={app.id} application={app} />
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};
