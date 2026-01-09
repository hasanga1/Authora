import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../auth-sdk/AuthContext";
import type { Application, Organization } from "../types";
import { colors } from "../styles/theme";
import { Sidebar } from "../layouts/Sidebar";
import { Header } from "../layouts/Header";

const backendUrl = import.meta.env.VITE_BACKEND_URL;

export const ApplicationDetailPage: React.FC = () => {
  const { appName } = useParams<{ appName: string }>();
  const navigate = useNavigate();
  const { accessToken } = useAuth();

  const [application, setApplication] = useState<Application | null>(null);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [selectedOrganization, setSelectedOrganization] =
    useState<Organization | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch organizations on mount
  useEffect(() => {
    const fetchOrganizations = async () => {
      try {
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
        return;
      }

      try {
        const response = await axios.get(
          `${backendUrl}/api/organizations/${selectedOrganization.id}/applications`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            withCredentials: true,
          }
        );

        const apps = response.data.data || [];
        setApplications(apps);

        // Find the application by name
        const foundApp = apps.find(
          (app: Application) => app.name === decodeURIComponent(appName || "")
        );

        if (foundApp) {
          setApplication(foundApp);
          setError(null);
        } else {
          setError("Application not found");
        }
        setIsLoading(false);
      } catch (err) {
        console.error("Failed to fetch applications:", err);
        setError("Failed to load application");
        setIsLoading(false);
      }
    };

    fetchApplications();
  }, [selectedOrganization, accessToken, appName]);

  const handleOrganizationSelect = (org: Organization) => {
    setSelectedOrganization(org);
    navigate("/");
  };

  const handleApplicationSelect = (app: Application) => {
    navigate(`/${encodeURIComponent(app.name)}`);
  };

  const handleCreateOrganization = () => {
    alert("Create Organization functionality will be implemented later");
  };

  const handleCreateApplication = () => {
    alert("Create Application functionality will be implemented later");
  };

  if (isLoading) {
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

  if (error || !application) {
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
        {error || "Application not found"}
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
        <Header
          title={application.name}
          subtitle="Application Details"
          organizations={organizations}
          selectedOrganization={selectedOrganization}
          applications={applications}
          selectedApplication={application}
          onSelectOrganization={handleOrganizationSelect}
          onSelectApplication={handleApplicationSelect}
          onCreateOrganization={handleCreateOrganization}
          onCreateApplication={handleCreateApplication}
        />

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
          <div
            style={{
              backgroundColor: colors.surfaceGlassStrong,
              backdropFilter: "blur(12px)",
              border: `1px solid ${colors.border}`,
              borderRadius: "8px",
              padding: "48px",
              textAlign: "center",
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
              Application Details
            </h2>
            <p
              style={{
                fontSize: "16px",
                color: colors.textSecondary,
                marginBottom: "32px",
                lineHeight: "1.6",
              }}
            >
              Application details page will be implemented later.
            </p>
            <div
              style={{
                backgroundColor: colors.surface,
                borderRadius: "8px",
                padding: "24px",
                textAlign: "left",
                marginTop: "24px",
              }}
            >
              <div style={{ marginBottom: "16px" }}>
                <p
                  style={{
                    fontSize: "12px",
                    color: colors.textSecondary,
                    marginBottom: "4px",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  Application Name
                </p>
                <p
                  style={{
                    fontSize: "16px",
                    color: colors.textPrimary,
                    fontWeight: "500",
                  }}
                >
                  {application.name}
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
                  {application.client_id}
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
