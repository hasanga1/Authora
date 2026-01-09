import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../auth-sdk/AuthContext";
import type {
  Application,
  Organization,
  IdentityProviderType,
  AvailableIdentityProvider,
} from "../types";
import { colors, borderRadius } from "../styles/theme";
import { Sidebar } from "../layouts/Sidebar";
import { Header } from "../layouts/Header";
import { Tabs } from "../components/ui/Tabs";
import { getApplicationTypeIcon } from "../constants/applicationTypes";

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
  const [activeTab, setActiveTab] = useState("overview");
  const [showClientSecret, setShowClientSecret] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editedData, setEditedData] = useState({
    name: "",
    description: "",
    redirect_uris: [] as string[],
    allowed_origins: [] as string[],
  });
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [availableIdentityProviders, setAvailableIdentityProviders] = useState<
    IdentityProviderType[]
  >([]);
  const [selectedProviderIds, setSelectedProviderIds] = useState<string[]>([]);
  const [showProviderMenu, setShowProviderMenu] = useState(false);

  const tabs = [
    { id: "overview", label: "Overview", icon: "📋" },
    { id: "users", label: "Users", icon: "👥" },
  ];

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

    const fetchAvailableIdentityProviders = async () => {
      try {
        const response = await axios.get(
          `${backendUrl}/api/identity-providers`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            withCredentials: true,
          }
        );

        const providers = response.data.data || [];
        // Extract unique provider types
        const uniqueProviderTypes = providers.reduce(
          (
            acc: IdentityProviderType[],
            provider: AvailableIdentityProvider
          ) => {
            if (
              !acc.find((p) => p.id === provider.identity_provider_types.id)
            ) {
              acc.push(provider.identity_provider_types);
            }
            return acc;
          },
          []
        );
        setAvailableIdentityProviders(
          uniqueProviderTypes.filter((p) => p.is_active)
        );
      } catch (err) {
        console.error("Failed to fetch identity providers:", err);
      }
    };

    if (accessToken) {
      fetchOrganizations();
      fetchAvailableIdentityProviders();
    }
  }, [accessToken]);

  // Fetch applications function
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

      console.log("Found app data:", foundApp);
      console.log("redirect_uris:", foundApp?.redirect_uris);
      console.log("allowed_origins:", foundApp?.allowed_origins);

      if (foundApp) {
        setApplication(foundApp);
        setEditedData({
          name: foundApp.name,
          description: foundApp.description || "",
          redirect_uris: foundApp.redirect_uris || [],
          allowed_origins: foundApp.allowed_origins || [],
        });
        // Set selected identity provider IDs
        setSelectedProviderIds(
          foundApp.identity_providers?.map((p) => p.id) || []
        );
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

  // Fetch applications when organization is selected
  useEffect(() => {
    fetchApplications();
  }, [selectedOrganization, accessToken, appName]);

  // Close provider menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showProviderMenu) {
        const target = event.target as HTMLElement;
        if (!target.closest("[data-provider-menu]")) {
          setShowProviderMenu(false);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showProviderMenu]);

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

  const handleDiscard = () => {
    if (!application) return;
    setEditedData({
      name: application.name,
      description: application.description || "",
      redirect_uris: application.redirect_uris || [],
      allowed_origins: application.allowed_origins || [],
    });
    setSelectedProviderIds(
      application.identity_providers?.map((p) => p.id) || []
    );
    setIsEditingName(false);
    setIsEditingDescription(false);
    setHasChanges(false);
    setError(null);
  };

  const handleFieldChange = (field: string, value: any) => {
    setEditedData({ ...editedData, [field]: value });
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!application || !selectedOrganization) return;

    setIsSaving(true);
    setError(null);

    try {
      const payload: any = {
        name: editedData.name.trim(),
        description: editedData.description.trim() || undefined,
      };

      const validRedirectUris = editedData.redirect_uris
        .map((uri) => uri.trim())
        .filter((uri) => uri.length > 0);
      if (validRedirectUris.length > 0) {
        payload.redirect_uris = validRedirectUris;
      }

      const validOrigins = editedData.allowed_origins
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0);
      if (validOrigins.length > 0) {
        payload.allowed_origins = validOrigins;
      }

      // Map selected provider IDs to provider codes
      const selectedProviderCodes = availableIdentityProviders
        .filter((provider) => selectedProviderIds.includes(provider.id))
        .map((provider) => provider.code);

      if (selectedProviderCodes.length > 0) {
        payload.identity_providers = selectedProviderCodes;
      }

      // Include grant_types from the application
      if (application.grant_types && application.grant_types.length > 0) {
        payload.grant_types = application.grant_types;
      }

      console.log("Saving application with payload:", payload);

      const response = await axios.put(
        `${backendUrl}/api/organizations/${selectedOrganization.id}/applications/${application.id}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          withCredentials: true,
        }
      );

      console.log("Save response:", response.data);

      // Refresh application data
      await fetchApplications();
    } catch (err: any) {
      console.error("Failed to update application:", err);
      console.error("Error response:", err.response?.data);
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to update application"
      );
    } finally {
      setIsSaving(false);
      setHasChanges(false);
      setIsEditingName(false);
      setIsEditingDescription(false);
    }
  };

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!application || !selectedOrganization) return;

    setIsDeleting(true);
    setError(null);

    try {
      await axios.delete(
        `${backendUrl}/api/organizations/${selectedOrganization.id}/applications/${application.id}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          withCredentials: true,
        }
      );

      // Navigate back to dashboard after successful deletion
      navigate("/");
    } catch (err: any) {
      console.error("Failed to delete application:", err);
      setError(err.response?.data?.message || "Failed to delete application");
      setShowDeleteConfirm(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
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
          onApplicationCreated={fetchApplications}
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
          {/* Back Button */}
          <button
            onClick={() => navigate("/")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.5rem 0.75rem",
              marginBottom: "1.5rem",
              fontSize: "0.875rem",
              fontWeight: 500,
              border: "none",
              borderRadius: borderRadius.md,
              backgroundColor: "transparent",
              color: colors.textSecondary,
              cursor: "pointer",
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = colors.textPrimary;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = colors.textSecondary;
            }}
          >
            ← Back to Applications
          </button>

          <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1.5rem",
              }}
            >
              {error && (
                <div
                  style={{
                    backgroundColor: "#FEE2E2",
                    border: "1px solid #FCA5A5",
                    color: "#DC2626",
                    padding: "0.75rem",
                    borderRadius: borderRadius.md,
                    fontSize: "0.875rem",
                  }}
                >
                  {error}
                </div>
              )}

              {/* Main Application Info Card */}
              <div
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                  borderRadius: borderRadius.xl,
                  padding: "2rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "1rem",
                  }}
                >
                  <span style={{ fontSize: "3rem", lineHeight: 1 }}>
                    {getApplicationTypeIcon(application.application_type)}
                  </span>
                  <div style={{ flex: 1 }}>
                    {/* Application Name - Double-click to edit */}
                    {isEditingName ? (
                      <input
                        type="text"
                        value={editedData.name}
                        onChange={(e) =>
                          handleFieldChange("name", e.target.value)
                        }
                        onBlur={() => setIsEditingName(false)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") setIsEditingName(false);
                          if (e.key === "Escape") {
                            setEditedData({
                              ...editedData,
                              name: application.name,
                            });
                            setIsEditingName(false);
                          }
                        }}
                        autoFocus
                        style={{
                          width: "100%",
                          padding: "0.5rem",
                          fontSize: "1.875rem",
                          fontWeight: 600,
                          border: `2px solid ${colors.primary}`,
                          borderRadius: borderRadius.md,
                          backgroundColor: colors.background,
                          color: colors.textPrimary,
                          outline: "none",
                          marginBottom: "0.5rem",
                        }}
                      />
                    ) : (
                      <h2
                        onDoubleClick={() => setIsEditingName(true)}
                        style={{
                          fontSize: "1.875rem",
                          fontWeight: 600,
                          color: colors.textPrimary,
                          margin: "0 0 0.5rem 0",
                          cursor: "text",
                          padding: "0.5rem",
                          borderRadius: borderRadius.md,
                          transition: "background-color 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            colors.surfaceHover;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "transparent";
                        }}
                      >
                        {editedData.name}
                      </h2>
                    )}

                    {/* Application Type */}
                    <p
                      style={{
                        fontSize: "0.875rem",
                        fontWeight: 500,
                        color: colors.textSecondary,
                        margin: "0 0 1rem 0.5rem",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                      }}
                    >
                      {application.application_type} Application
                    </p>

                    {/* Description - Double-click to edit */}
                    {isEditingDescription ? (
                      <textarea
                        value={editedData.description}
                        onChange={(e) =>
                          handleFieldChange("description", e.target.value)
                        }
                        onBlur={() => setIsEditingDescription(false)}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") {
                            setEditedData({
                              ...editedData,
                              description: application.description || "",
                            });
                            setIsEditingDescription(false);
                          }
                        }}
                        autoFocus
                        rows={3}
                        style={{
                          width: "100%",
                          padding: "0.75rem",
                          fontSize: "0.9375rem",
                          border: `2px solid ${colors.primary}`,
                          borderRadius: borderRadius.md,
                          backgroundColor: colors.background,
                          color: colors.textPrimary,
                          outline: "none",
                          resize: "vertical",
                          fontFamily: "inherit",
                        }}
                      />
                    ) : (
                      <p
                        onDoubleClick={() => setIsEditingDescription(true)}
                        style={{
                          fontSize: "0.9375rem",
                          color: colors.textSecondary,
                          margin: 0,
                          cursor: "text",
                          padding: "0.75rem",
                          borderRadius: borderRadius.md,
                          transition: "background-color 0.2s",
                          minHeight: "2.5rem",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            colors.surfaceHover;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "transparent";
                        }}
                      >
                        {editedData.description ||
                          "No description - double-click to add"}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Client Credentials Card */}
              <div
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                  borderRadius: borderRadius.xl,
                  padding: "2rem",
                }}
              >
                <h3
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: 600,
                    color: colors.textPrimary,
                    margin: "0 0 1.5rem 0",
                  }}
                >
                  Client Credentials
                </h3>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr",
                    gap: "1.5rem",
                  }}
                >
                  {/* Client ID */}
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "0.6875rem",
                        fontWeight: 600,
                        color: colors.textTertiary,
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        marginBottom: "0.5rem",
                      }}
                    >
                      Client ID
                    </label>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        backgroundColor: colors.background,
                        padding: "0.75rem",
                        borderRadius: borderRadius.md,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      <code
                        style={{
                          flex: 1,
                          fontSize: "0.8125rem",
                          color: colors.textPrimary,
                          fontFamily: "monospace",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {application.client_id}
                      </code>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(application.client_id);
                        }}
                        style={{
                          padding: "0.25rem 0.5rem",
                          fontSize: "0.75rem",
                          border: "none",
                          borderRadius: borderRadius.sm,
                          backgroundColor: colors.primary,
                          color: "white",
                          cursor: "pointer",
                        }}
                      >
                        Copy
                      </button>
                    </div>
                  </div>

                  {/* Client Secret */}
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "0.6875rem",
                        fontWeight: 600,
                        color: colors.textTertiary,
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        marginBottom: "0.5rem",
                      }}
                    >
                      Client Secret
                    </label>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        backgroundColor: colors.background,
                        padding: "0.75rem",
                        borderRadius: borderRadius.md,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      <code
                        style={{
                          flex: 1,
                          fontSize: "0.8125rem",
                          color: colors.textPrimary,
                          fontFamily: "monospace",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {showClientSecret
                          ? application.clientSecret || "••••••••••••••••"
                          : "••••••••••••••••"}
                      </code>
                      <button
                        onClick={() => setShowClientSecret(!showClientSecret)}
                        style={{
                          padding: "0.25rem 0.5rem",
                          fontSize: "0.75rem",
                          border: "none",
                          borderRadius: borderRadius.sm,
                          backgroundColor: colors.surfaceHover,
                          color: colors.textPrimary,
                          cursor: "pointer",
                        }}
                      >
                        {showClientSecret ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* URLs Configuration Card */}
              <div
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                  borderRadius: borderRadius.xl,
                  padding: "2rem",
                }}
              >
                <h3
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: 600,
                    color: colors.textPrimary,
                    margin: "0 0 1.5rem 0",
                  }}
                >
                  URLs Configuration
                </h3>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr",
                    gap: "1.5rem",
                  }}
                >
                  {/* Redirect URIs */}
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "0.6875rem",
                        fontWeight: 600,
                        color: colors.textTertiary,
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        marginBottom: "0.5rem",
                      }}
                    >
                      Redirect URIs
                    </label>
                    {editedData.redirect_uris.map((uri, index) => (
                      <div
                        key={index}
                        style={{
                          display: "flex",
                          gap: "0.5rem",
                          marginBottom: "0.5rem",
                        }}
                      >
                        <input
                          type="url"
                          value={uri}
                          onChange={(e) => {
                            const newUris = [...editedData.redirect_uris];
                            newUris[index] = e.target.value;
                            handleFieldChange("redirect_uris", newUris);
                          }}
                          placeholder="https://example.com/callback"
                          style={{
                            flex: 1,
                            padding: "0.75rem",
                            fontSize: "0.875rem",
                            border: `1px solid ${colors.border}`,
                            borderRadius: borderRadius.md,
                            backgroundColor: colors.background,
                            color: colors.textPrimary,
                            outline: "none",
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            handleFieldChange(
                              "redirect_uris",
                              editedData.redirect_uris.filter(
                                (_, i) => i !== index
                              )
                            );
                          }}
                          style={{
                            padding: "0.75rem",
                            border: `1px solid ${colors.border}`,
                            borderRadius: borderRadius.md,
                            backgroundColor: "transparent",
                            color: colors.textSecondary,
                            cursor: "pointer",
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        handleFieldChange("redirect_uris", [
                          ...editedData.redirect_uris,
                          "",
                        ])
                      }
                      style={{
                        padding: "0.5rem 0.75rem",
                        fontSize: "0.875rem",
                        fontWeight: 500,
                        border: `1px solid ${colors.primary}`,
                        borderRadius: borderRadius.md,
                        backgroundColor: "transparent",
                        color: colors.primary,
                        cursor: "pointer",
                        width: "100%",
                      }}
                    >
                      + Add Redirect URI
                    </button>
                  </div>

                  {/* Allowed Origins */}
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "0.6875rem",
                        fontWeight: 600,
                        color: colors.textTertiary,
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        marginBottom: "0.5rem",
                      }}
                    >
                      Allowed Origins
                    </label>
                    {editedData.allowed_origins.map((origin, index) => (
                      <div
                        key={index}
                        style={{
                          display: "flex",
                          gap: "0.5rem",
                          marginBottom: "0.5rem",
                        }}
                      >
                        <input
                          type="url"
                          value={origin}
                          onChange={(e) => {
                            const newOrigins = [...editedData.allowed_origins];
                            newOrigins[index] = e.target.value;
                            handleFieldChange("allowed_origins", newOrigins);
                          }}
                          placeholder="https://example.com"
                          style={{
                            flex: 1,
                            padding: "0.75rem",
                            fontSize: "0.875rem",
                            border: `1px solid ${colors.border}`,
                            borderRadius: borderRadius.md,
                            backgroundColor: colors.background,
                            color: colors.textPrimary,
                            outline: "none",
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            handleFieldChange(
                              "allowed_origins",
                              editedData.allowed_origins.filter(
                                (_, i) => i !== index
                              )
                            );
                          }}
                          style={{
                            padding: "0.75rem",
                            border: `1px solid ${colors.border}`,
                            borderRadius: borderRadius.md,
                            backgroundColor: "transparent",
                            color: colors.textSecondary,
                            cursor: "pointer",
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        handleFieldChange("allowed_origins", [
                          ...editedData.allowed_origins,
                          "",
                        ])
                      }
                      style={{
                        padding: "0.5rem 0.75rem",
                        fontSize: "0.875rem",
                        fontWeight: 500,
                        border: `1px solid ${colors.primary}`,
                        borderRadius: borderRadius.md,
                        backgroundColor: "transparent",
                        color: colors.primary,
                        cursor: "pointer",
                        width: "100%",
                      }}
                    >
                      + Add Allowed Origin
                    </button>
                  </div>
                </div>
              </div>

              {/* Identity Providers Card */}
              <div
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                  borderRadius: borderRadius.xl,
                  padding: "2rem",
                }}
              >
                <h3
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: 600,
                    color: colors.textPrimary,
                    margin: "0 0 1.5rem 0",
                  }}
                >
                  Identity Providers
                </h3>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr",
                    gap: "1.5rem",
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "0.6875rem",
                        fontWeight: 600,
                        color: colors.textTertiary,
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        marginBottom: "0.5rem",
                      }}
                    >
                      Enabled Providers
                    </label>

                    {/* Display enabled providers */}
                    {selectedProviderIds.length > 0 ? (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.5rem",
                          marginBottom: "0.5rem",
                        }}
                      >
                        {selectedProviderIds.map((providerId) => {
                          // Find provider details from available providers or application providers
                          const providerFromApp =
                            application.identity_providers?.find(
                              (p) => p.id === providerId
                            );
                          const providerFromAvailable =
                            availableIdentityProviders.find(
                              (p) => p.id === providerId
                            );

                          if (!providerFromApp && !providerFromAvailable)
                            return null;

                          const provider = providerFromApp || {
                            id: providerFromAvailable!.id,
                            code: providerFromAvailable!.code,
                            name: providerFromAvailable!.name,
                            category: providerFromAvailable!.category,
                            icon_url: providerFromAvailable!.icon_url,
                            oauth_version: providerFromAvailable!.oauth_version,
                            is_enabled: true,
                            display_order: 0,
                          };

                          return (
                            <div
                              key={provider.id}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "0.75rem",
                                backgroundColor: colors.background,
                                border: `1px solid ${colors.border}`,
                                borderRadius: borderRadius.md,
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.75rem",
                                }}
                              >
                                <span
                                  style={{
                                    padding: "0.25rem 0.5rem",
                                    fontSize: "0.75rem",
                                    fontWeight: 600,
                                    backgroundColor: colors.primary,
                                    color: "white",
                                    borderRadius: borderRadius.sm,
                                    textTransform: "uppercase",
                                  }}
                                >
                                  {provider.code}
                                </span>
                                <span
                                  style={{
                                    fontSize: "0.875rem",
                                    color: colors.textPrimary,
                                    fontWeight: 500,
                                  }}
                                >
                                  {provider.name}
                                </span>
                                <span
                                  style={{
                                    fontSize: "0.75rem",
                                    color: colors.textTertiary,
                                    textTransform: "capitalize",
                                  }}
                                >
                                  {provider.category}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedProviderIds((prev) =>
                                    prev.filter((id) => id !== provider.id)
                                  );
                                  setHasChanges(true);
                                }}
                                style={{
                                  padding: "0.5rem 0.75rem",
                                  border: `1px solid ${colors.border}`,
                                  borderRadius: borderRadius.md,
                                  backgroundColor: "transparent",
                                  color: colors.textSecondary,
                                  cursor: "pointer",
                                  fontSize: "0.75rem",
                                  fontWeight: 500,
                                }}
                              >
                                Remove
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div
                        style={{
                          padding: "1rem",
                          textAlign: "center",
                          color: colors.textTertiary,
                          fontSize: "0.875rem",
                          marginBottom: "0.5rem",
                        }}
                      >
                        No identity providers enabled
                      </div>
                    )}

                    {/* Add provider button and dropdown */}
                    <div style={{ position: "relative" }} data-provider-menu>
                      <button
                        type="button"
                        onClick={() => setShowProviderMenu(!showProviderMenu)}
                        style={{
                          padding: "0.5rem 0.75rem",
                          fontSize: "0.875rem",
                          fontWeight: 500,
                          border: `1px solid ${colors.primary}`,
                          borderRadius: borderRadius.md,
                          backgroundColor: "transparent",
                          color: colors.primary,
                          cursor: "pointer",
                          width: "100%",
                        }}
                      >
                        + Add Identity Provider
                      </button>

                      {/* Provider selection dropdown */}
                      {showProviderMenu && (
                        <div
                          style={{
                            position: "absolute",
                            top: "calc(100% + 0.5rem)",
                            left: 0,
                            right: 0,
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: borderRadius.md,
                            boxShadow:
                              "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                            zIndex: 10,
                            maxHeight: "300px",
                            overflowY: "auto",
                          }}
                        >
                          {availableIdentityProviders.length > 0 ? (
                            availableIdentityProviders
                              .filter(
                                (provider) =>
                                  !selectedProviderIds.includes(provider.id)
                              )
                              .map((provider) => (
                                <button
                                  key={provider.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedProviderIds((prev) => [
                                      ...prev,
                                      provider.id,
                                    ]);
                                    setShowProviderMenu(false);
                                    setHasChanges(true);
                                  }}
                                  style={{
                                    width: "100%",
                                    padding: "0.75rem",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.75rem",
                                    border: "none",
                                    borderBottom: `1px solid ${colors.border}`,
                                    backgroundColor: "transparent",
                                    cursor: "pointer",
                                    textAlign: "left",
                                    transition: "background-color 0.2s",
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor =
                                      colors.surfaceHover;
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor =
                                      "transparent";
                                  }}
                                >
                                  <span
                                    style={{
                                      padding: "0.25rem 0.5rem",
                                      fontSize: "0.75rem",
                                      fontWeight: 600,
                                      backgroundColor: colors.primary,
                                      color: "white",
                                      borderRadius: borderRadius.sm,
                                      textTransform: "uppercase",
                                    }}
                                  >
                                    {provider.code}
                                  </span>
                                  <span
                                    style={{
                                      fontSize: "0.875rem",
                                      color: colors.textPrimary,
                                      fontWeight: 500,
                                    }}
                                  >
                                    {provider.name}
                                  </span>
                                  <span
                                    style={{
                                      fontSize: "0.75rem",
                                      color: colors.textTertiary,
                                      textTransform: "capitalize",
                                    }}
                                  >
                                    {provider.category}
                                  </span>
                                </button>
                              ))
                          ) : (
                            <div
                              style={{
                                padding: "1rem",
                                textAlign: "center",
                                color: colors.textTertiary,
                                fontSize: "0.875rem",
                              }}
                            >
                              No providers available
                            </div>
                          )}
                          {availableIdentityProviders.filter(
                            (p) => !selectedProviderIds.includes(p.id)
                          ).length === 0 &&
                            availableIdentityProviders.length > 0 && (
                              <div
                                style={{
                                  padding: "1rem",
                                  textAlign: "center",
                                  color: colors.textTertiary,
                                  fontSize: "0.875rem",
                                }}
                              >
                                All providers already added
                              </div>
                            )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Info Card */}
              <div
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                  borderRadius: borderRadius.xl,
                  padding: "2rem",
                }}
              >
                <h3
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: 600,
                    color: colors.textPrimary,
                    margin: "0 0 1.5rem 0",
                  }}
                >
                  Additional Information
                </h3>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.6875rem",
                      fontWeight: 600,
                      color: colors.textTertiary,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "0.5rem",
                    }}
                  >
                    Created
                  </label>
                  <div
                    style={{
                      fontSize: "0.875rem",
                      color: colors.textSecondary,
                      padding: "0.75rem",
                    }}
                  >
                    {application.created_at
                      ? new Date(application.created_at).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          }
                        )
                      : "N/A"}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                  paddingTop: "1rem",
                }}
              >
                <button
                  onClick={handleDeleteClick}
                  disabled={isSaving || isDeleting}
                  style={{
                    padding: "0.75rem 1.5rem",
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    border: "none",
                    borderRadius: borderRadius.md,
                    backgroundColor: "#DC2626",
                    color: "white",
                    cursor: isSaving || isDeleting ? "not-allowed" : "pointer",
                    opacity: isSaving || isDeleting ? 0.5 : 1,
                  }}
                >
                  Delete Application
                </button>
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <button
                    onClick={handleDiscard}
                    disabled={!hasChanges || isSaving}
                    style={{
                      padding: "0.75rem 1.5rem",
                      fontSize: "0.875rem",
                      fontWeight: 500,
                      border: `1px solid ${colors.border}`,
                      borderRadius: borderRadius.md,
                      backgroundColor: "transparent",
                      color: colors.textPrimary,
                      cursor:
                        !hasChanges || isSaving ? "not-allowed" : "pointer",
                      opacity: !hasChanges || isSaving ? 0.5 : 1,
                    }}
                  >
                    Discard
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={
                      !hasChanges || isSaving || !editedData.name.trim()
                    }
                    style={{
                      padding: "0.75rem 1.5rem",
                      fontSize: "0.875rem",
                      fontWeight: 500,
                      border: "none",
                      borderRadius: borderRadius.md,
                      backgroundColor: colors.primary,
                      color: "white",
                      cursor:
                        !hasChanges || isSaving || !editedData.name.trim()
                          ? "not-allowed"
                          : "pointer",
                      opacity:
                        !hasChanges || isSaving || !editedData.name.trim()
                          ? 0.5
                          : 1,
                    }}
                  >
                    {isSaving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>

              {/* Delete Confirmation Modal */}
              {showDeleteConfirm && (
                <div
                  style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: "rgba(0, 0, 0, 0.5)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 10000,
                  }}
                  onClick={handleDeleteCancel}
                >
                  <div
                    style={{
                      backgroundColor: colors.surface,
                      borderRadius: borderRadius.xl,
                      padding: "2rem",
                      maxWidth: "500px",
                      width: "90%",
                      boxShadow:
                        "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div style={{ marginBottom: "1.5rem" }}>
                      <h3
                        style={{
                          fontSize: "1.25rem",
                          fontWeight: 600,
                          color: colors.textPrimary,
                          margin: "0 0 0.5rem 0",
                        }}
                      >
                        Delete Application
                      </h3>
                      <p
                        style={{
                          fontSize: "0.875rem",
                          color: colors.textSecondary,
                          margin: 0,
                        }}
                      >
                        Are you sure you want to delete{" "}
                        <strong>{application.name}</strong>? This action cannot
                        be undone.
                      </p>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: "0.75rem",
                      }}
                    >
                      <button
                        onClick={handleDeleteCancel}
                        disabled={isDeleting}
                        style={{
                          padding: "0.625rem 1.25rem",
                          fontSize: "0.875rem",
                          fontWeight: 500,
                          border: `1px solid ${colors.border}`,
                          borderRadius: borderRadius.md,
                          backgroundColor: "transparent",
                          color: colors.textPrimary,
                          cursor: isDeleting ? "not-allowed" : "pointer",
                          opacity: isDeleting ? 0.5 : 1,
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleDeleteConfirm}
                        disabled={isDeleting}
                        style={{
                          padding: "0.625rem 1.25rem",
                          fontSize: "0.875rem",
                          fontWeight: 500,
                          border: "none",
                          borderRadius: borderRadius.md,
                          backgroundColor: "#DC2626",
                          color: "white",
                          cursor: isDeleting ? "not-allowed" : "pointer",
                          opacity: isDeleting ? 0.5 : 1,
                        }}
                      >
                        {isDeleting ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Settings Tab - REMOVED */}

          {/* Users Tab */}
          {activeTab === "users" && (
            <div
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: borderRadius.xl,
                padding: "2rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1.5rem",
                }}
              >
                <h3
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: 600,
                    color: colors.textPrimary,
                    margin: 0,
                  }}
                >
                  Application Users
                </h3>
              </div>
              <div
                style={{
                  textAlign: "center",
                  padding: "3rem 1rem",
                }}
              >
                <span
                  style={{
                    fontSize: "3rem",
                    display: "block",
                    marginBottom: "1rem",
                  }}
                >
                  👥
                </span>
                <p
                  style={{
                    fontSize: "1rem",
                    color: colors.textSecondary,
                    marginBottom: "0.5rem",
                  }}
                >
                  No users yet
                </p>
                <p
                  style={{
                    fontSize: "0.875rem",
                    color: colors.textTertiary,
                  }}
                >
                  Users who sign up through this application will appear here
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
