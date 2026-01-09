import React, { useState } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import { useAuth } from "../../auth-sdk/AuthContext";
import { colors, borderRadius } from "../../styles/theme";
import { APPLICATION_TYPE_LIST } from "../../constants/applicationTypes";

const backendUrl = import.meta.env.VITE_BACKEND_URL;

interface CreateAppModalProps {
  organizationId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateAppModal: React.FC<CreateAppModalProps> = ({
  organizationId,
  onClose,
  onSuccess,
}) => {
  const { accessToken } = useAuth();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    application_type: "web" as "web" | "spa" | "native" | "machine",
    is_public_client: false,
    grant_types: [] as string[],
    redirect_uris: [""],
    allowed_origins: [""],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Default grant types based on application type
  const getDefaultGrantTypes = (appType: string): string[] => {
    const defaults: Record<string, string[]> = {
      web: ["authorization_code", "refresh_token"],
      spa: ["authorization_code", "refresh_token"],
      native: ["authorization_code", "refresh_token"],
      machine: ["client_credentials"],
    };
    return defaults[appType] || defaults.web;
  };

  // Update grant types when application type changes
  React.useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      grant_types: getDefaultGrantTypes(prev.application_type),
    }));
  }, [formData.application_type]);

  const hasFormData =
    formData.name.trim() ||
    formData.description.trim() ||
    formData.redirect_uris.some((uri) => uri.trim()) ||
    formData.allowed_origins.some((origin) => origin.trim());

  const handleBackdropClick = () => {
    if (hasFormData) {
      const confirmed = window.confirm(
        "Are you sure you want to close? All entered data will be lost."
      );
      if (confirmed) {
        onClose();
      }
    } else {
      onClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Only allow submission on step 3
    if (step !== 3) {
      return;
    }

    setError(null);

    if (!formData.name.trim()) {
      setError("Application name is required");
      return;
    }

    if (formData.grant_types.length === 0) {
      setError("At least one grant type must be selected");
      return;
    }

    // Validate redirect URIs
    const validRedirectUris = formData.redirect_uris
      .map((uri) => uri.trim())
      .filter((uri) => uri.length > 0);

    for (const uri of validRedirectUris) {
      try {
        new URL(uri);
      } catch {
        setError(`Invalid redirect URI: ${uri}`);
        return;
      }
    }

    // Validate allowed origins
    const validOrigins = formData.allowed_origins
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0);

    for (const origin of validOrigins) {
      try {
        const url = new URL(origin);
        if (url.pathname !== "/" || url.search || url.hash) {
          setError(
            `Invalid origin (must be protocol + domain only): ${origin}`
          );
          return;
        }
      } catch {
        setError(`Invalid origin format: ${origin}`);
        return;
      }
    }

    try {
      setIsSubmitting(true);

      const payload: any = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        application_type:
          formData.application_type === "machine"
            ? "m2m"
            : formData.application_type,
        is_public_client: formData.is_public_client,
        grant_types: formData.grant_types,
      };

      if (validRedirectUris.length > 0) {
        payload.redirect_uris = validRedirectUris;
      }

      if (validOrigins.length > 0) {
        payload.allowed_origins = validOrigins;
      }

      await axios.post(
        `${backendUrl}/api/organizations/${organizationId}/applications`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          withCredentials: true,
        }
      );

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error("Failed to create application:", err);
      setError(
        err.response?.data?.message ||
          "Failed to create application. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return createPortal(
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
      onClick={handleBackdropClick}
    >
      <div
        style={{
          backgroundColor: colors.surface,
          borderRadius: borderRadius.xl,
          padding: "2rem",
          maxWidth: "500px",
          width: "90%",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          style={{
            margin: "0 0 0.5rem 0",
            fontSize: "1.5rem",
            fontWeight: 600,
            color: colors.textPrimary,
          }}
        >
          Create New Application
        </h2>

        {/* Step indicator */}
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            marginBottom: "1.5rem",
          }}
        >
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              style={{
                flex: 1,
                height: "4px",
                backgroundColor: s <= step ? colors.primary : colors.border,
                borderRadius: "2px",
                transition: "background-color 0.3s",
              }}
            />
          ))}
        </div>

        {error && (
          <div
            style={{
              backgroundColor: "#FEE2E2",
              border: "1px solid #FCA5A5",
              color: "#DC2626",
              padding: "0.75rem",
              borderRadius: borderRadius.md,
              marginBottom: "1rem",
              fontSize: "0.875rem",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Step 1: Basic Information */}
          {step === 1 && (
            <>
              <div style={{ marginBottom: "1.25rem" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: colors.textPrimary,
                    marginBottom: "0.5rem",
                  }}
                >
                  Application Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="My Application"
                  style={{
                    width: "100%",
                    padding: "0.625rem 0.75rem",
                    fontSize: "0.875rem",
                    border: `1px solid ${colors.border}`,
                    borderRadius: borderRadius.md,
                    backgroundColor: colors.background,
                    color: colors.textPrimary,
                    outline: "none",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = colors.primary)}
                  onBlur={(e) => (e.target.style.borderColor = colors.border)}
                />
              </div>

              <div style={{ marginBottom: "1.25rem" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: colors.textPrimary,
                    marginBottom: "0.5rem",
                  }}
                >
                  Description (Optional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="A brief description of your application"
                  rows={3}
                  style={{
                    width: "100%",
                    padding: "0.625rem 0.75rem",
                    fontSize: "0.875rem",
                    border: `1px solid ${colors.border}`,
                    borderRadius: borderRadius.md,
                    backgroundColor: colors.background,
                    color: colors.textPrimary,
                    outline: "none",
                    resize: "vertical",
                    fontFamily: "inherit",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = colors.primary)}
                  onBlur={(e) => (e.target.style.borderColor = colors.border)}
                />
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: colors.textPrimary,
                    marginBottom: "0.5rem",
                  }}
                >
                  Application Type *
                </label>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                  }}
                >
                  {APPLICATION_TYPE_LIST.map((type) => (
                    <label
                      key={type.value}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        padding: "0.75rem",
                        border: `2px solid ${
                          formData.application_type === type.value
                            ? colors.primary
                            : colors.border
                        }`,
                        borderRadius: borderRadius.md,
                        cursor: "pointer",
                        backgroundColor:
                          formData.application_type === type.value
                            ? colors.surfaceHover
                            : "transparent",
                        transition: "all 0.2s",
                      }}
                    >
                      <input
                        type="radio"
                        name="application_type"
                        value={type.value}
                        checked={formData.application_type === type.value}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            application_type: e.target.value as any,
                          })
                        }
                        style={{ marginRight: "0.75rem", marginTop: "0.25rem" }}
                      />
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            marginBottom: "0.25rem",
                          }}
                        >
                          <span style={{ fontSize: "1.125rem" }}>
                            {type.icon}
                          </span>
                          <span
                            style={{
                              fontSize: "0.875rem",
                              fontWeight: 600,
                              color: colors.textPrimary,
                            }}
                          >
                            {type.label}
                          </span>
                        </div>
                        <span
                          style={{
                            fontSize: "0.75rem",
                            color: colors.textSecondary,
                          }}
                        >
                          {type.description}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Step 2: Client Configuration */}
          {step === 2 && (
            <>
              <div style={{ marginBottom: "1.25rem" }}>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    cursor: "pointer",
                    padding: "0.75rem",
                    border: `1px solid ${colors.border}`,
                    borderRadius: borderRadius.md,
                    backgroundColor: colors.background,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={formData.is_public_client}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        is_public_client: e.target.checked,
                      })
                    }
                    style={{ marginRight: "0.5rem" }}
                  />
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: "0.875rem",
                        fontWeight: 600,
                        color: colors.textPrimary,
                        marginBottom: "0.25rem",
                      }}
                    >
                      Public Client
                    </div>
                    <div
                      style={{
                        fontSize: "0.75rem",
                        color: colors.textSecondary,
                      }}
                    >
                      Public clients (SPAs, mobile apps) cannot securely store
                      secrets
                    </div>
                  </div>
                </label>
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: colors.textPrimary,
                    marginBottom: "0.5rem",
                  }}
                >
                  Grant Types *
                </label>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                  }}
                >
                  {formData.application_type === "machine"
                    ? ["client_credentials"]
                    : ["authorization_code", "refresh_token"].map(
                        (grantType) => (
                          <label
                            key={grantType}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              padding: "0.625rem",
                              border: `1px solid ${colors.border}`,
                              borderRadius: borderRadius.md,
                              backgroundColor: colors.background,
                              cursor: "pointer",
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={formData.grant_types.includes(grantType)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setFormData({
                                    ...formData,
                                    grant_types: [
                                      ...formData.grant_types,
                                      grantType,
                                    ],
                                  });
                                } else {
                                  setFormData({
                                    ...formData,
                                    grant_types: formData.grant_types.filter(
                                      (gt) => gt !== grantType
                                    ),
                                  });
                                }
                              }}
                              style={{ marginRight: "0.75rem" }}
                            />
                            <span
                              style={{
                                fontSize: "0.875rem",
                                color: colors.textPrimary,
                              }}
                            >
                              {grantType
                                .replace(/_/g, " ")
                                .replace(/\b\w/g, (l) => l.toUpperCase())}
                            </span>
                          </label>
                        )
                      )}
                </div>
              </div>
            </>
          )}

          {/* Step 3: URLs & Origins */}
          {step === 3 && (
            <>
              <div style={{ marginBottom: "1.25rem" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: colors.textPrimary,
                    marginBottom: "0.5rem",
                  }}
                >
                  Redirect URIs (Optional)
                </label>
                <div
                  style={{
                    fontSize: "0.75rem",
                    color: colors.textSecondary,
                    marginBottom: "0.5rem",
                  }}
                >
                  Where users will be redirected after authentication
                </div>
                {formData.redirect_uris.map((uri, index) => (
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
                        const newUris = [...formData.redirect_uris];
                        newUris[index] = e.target.value;
                        setFormData({ ...formData, redirect_uris: newUris });
                      }}
                      placeholder="https://example.com/callback"
                      style={{
                        flex: 1,
                        padding: "0.625rem 0.75rem",
                        fontSize: "0.875rem",
                        border: `1px solid ${colors.border}`,
                        borderRadius: borderRadius.md,
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                        outline: "none",
                      }}
                      onFocus={(e) =>
                        (e.target.style.borderColor = colors.primary)
                      }
                      onBlur={(e) =>
                        (e.target.style.borderColor = colors.border)
                      }
                    />
                    {formData.redirect_uris.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({
                            ...formData,
                            redirect_uris: formData.redirect_uris.filter(
                              (_, i) => i !== index
                            ),
                          });
                        }}
                        style={{
                          padding: "0.625rem",
                          border: `1px solid ${colors.border}`,
                          borderRadius: borderRadius.md,
                          backgroundColor: "transparent",
                          color: colors.textSecondary,
                          cursor: "pointer",
                        }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      redirect_uris: [...formData.redirect_uris, ""],
                    })
                  }
                  style={{
                    padding: "0.5rem 0.75rem",
                    fontSize: "0.75rem",
                    border: `1px dashed ${colors.border}`,
                    borderRadius: borderRadius.md,
                    backgroundColor: "transparent",
                    color: colors.textSecondary,
                    cursor: "pointer",
                    width: "100%",
                  }}
                >
                  + Add Another URI
                </button>
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: colors.textPrimary,
                    marginBottom: "0.5rem",
                  }}
                >
                  Allowed Origins (Optional)
                </label>
                <div
                  style={{
                    fontSize: "0.75rem",
                    color: colors.textSecondary,
                    marginBottom: "0.5rem",
                  }}
                >
                  Origins allowed for CORS (protocol + domain only)
                </div>
                {formData.allowed_origins.map((origin, index) => (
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
                        const newOrigins = [...formData.allowed_origins];
                        newOrigins[index] = e.target.value;
                        setFormData({
                          ...formData,
                          allowed_origins: newOrigins,
                        });
                      }}
                      placeholder="https://example.com"
                      style={{
                        flex: 1,
                        padding: "0.625rem 0.75rem",
                        fontSize: "0.875rem",
                        border: `1px solid ${colors.border}`,
                        borderRadius: borderRadius.md,
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                        outline: "none",
                      }}
                      onFocus={(e) =>
                        (e.target.style.borderColor = colors.primary)
                      }
                      onBlur={(e) =>
                        (e.target.style.borderColor = colors.border)
                      }
                    />
                    {formData.allowed_origins.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({
                            ...formData,
                            allowed_origins: formData.allowed_origins.filter(
                              (_, i) => i !== index
                            ),
                          });
                        }}
                        style={{
                          padding: "0.625rem",
                          border: `1px solid ${colors.border}`,
                          borderRadius: borderRadius.md,
                          backgroundColor: "transparent",
                          color: colors.textSecondary,
                          cursor: "pointer",
                        }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      allowed_origins: [...formData.allowed_origins, ""],
                    })
                  }
                  style={{
                    padding: "0.5rem 0.75rem",
                    fontSize: "0.75rem",
                    border: `1px dashed ${colors.border}`,
                    borderRadius: borderRadius.md,
                    backgroundColor: "transparent",
                    color: colors.textSecondary,
                    cursor: "pointer",
                    width: "100%",
                  }}
                >
                  + Add Another Origin
                </button>
              </div>
            </>
          )}

          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              justifyContent: "space-between",
            }}
          >
            <button
              type="button"
              onClick={handleBackdropClick}
              disabled={isSubmitting}
              style={{
                padding: "0.625rem 1.25rem",
                fontSize: "0.875rem",
                fontWeight: 500,
                border: `1px solid ${colors.border}`,
                borderRadius: borderRadius.md,
                backgroundColor: "transparent",
                color: colors.textPrimary,
                cursor: isSubmitting ? "not-allowed" : "pointer",
                opacity: isSubmitting ? 0.5 : 1,
              }}
            >
              Cancel
            </button>

            <div style={{ display: "flex", gap: "0.75rem" }}>
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setStep(step - 1);
                    setError(null);
                  }}
                  disabled={isSubmitting}
                  style={{
                    padding: "0.625rem 1.25rem",
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    border: `1px solid ${colors.border}`,
                    borderRadius: borderRadius.md,
                    backgroundColor: "transparent",
                    color: colors.textPrimary,
                    cursor: isSubmitting ? "not-allowed" : "pointer",
                    opacity: isSubmitting ? 0.5 : 1,
                  }}
                >
                  Back
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (step === 1 && !formData.name.trim()) {
                      setError("Application name is required");
                      return;
                    }
                    setStep(step + 1);
                    setError(null);
                  }}
                  style={{
                    padding: "0.625rem 1.25rem",
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    border: "none",
                    borderRadius: borderRadius.md,
                    backgroundColor: colors.primary,
                    color: "white",
                    cursor: "pointer",
                  }}
                >
                  Next
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting || formData.grant_types.length === 0}
                  style={{
                    padding: "0.625rem 1.25rem",
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    border: "none",
                    borderRadius: borderRadius.md,
                    backgroundColor: colors.primary,
                    color: "white",
                    cursor:
                      isSubmitting || formData.grant_types.length === 0
                        ? "not-allowed"
                        : "pointer",
                    opacity:
                      isSubmitting || formData.grant_types.length === 0
                        ? 0.7
                        : 1,
                  }}
                >
                  {isSubmitting ? "Creating..." : "Create Application"}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
