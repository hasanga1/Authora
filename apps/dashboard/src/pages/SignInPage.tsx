import React, { useEffect } from "react";
import { useAuth } from "../auth-sdk/AuthContext";
import { colors } from "../styles/theme";

/**
 * SignIn Page Component
 * Production-level authentication page for Authora Console
 * Uses OAuth 2.0 Authorization Code Flow
 */
export const SignInPage: React.FC = () => {
  const { login, isAuthenticated, isLoading, error } = useAuth();

  console.log("SignInPage render:", { isAuthenticated, isLoading, error });

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const returnTo = sessionStorage.getItem("auth_return_to");
      sessionStorage.removeItem("auth_return_to");
      window.location.href = returnTo || "/";
    }
  }, [isAuthenticated]);

  const handleSignIn = () => {
    login();
  };

  if (isLoading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingCard}>
          <div style={styles.spinner} />
          <p style={styles.loadingText}>Initializing...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Logo/Icon */}
        <div style={styles.logoContainer}>
          <div style={styles.logo}>
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 2L3 7V11C3 16.55 6.84 21.74 12 23C17.16 21.74 21 16.55 21 11V7L12 2Z"
                fill="white"
                opacity="0.9"
              />
              <path
                d="M10 11L8 13L11 16L16 11L14 9L11 12L10 11Z"
                fill={colors.primary}
              />
            </svg>
          </div>
        </div>

        {/* Title */}
        <h1 style={styles.title}>Authora Console</h1>
        <p style={styles.subtitle}>Identity and Access Management Platform</p>

        {/* Error Message */}
        {error && (
          <div style={styles.errorBox}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              style={{ flexShrink: 0 }}
            >
              <circle cx="12" cy="12" r="10" stroke="#DC2626" strokeWidth="2" />
              <path
                d="M12 8V12M12 16H12.01"
                stroke="#DC2626"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span style={styles.errorText}>{error}</span>
          </div>
        )}

        {/* Sign In Button */}
        <button
          onClick={handleSignIn}
          style={styles.signInButton}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = colors.primaryHover;
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow =
              "0 8px 16px -4px rgba(14, 165, 233, 0.4)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = colors.primary;
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow =
              "0 4px 12px -2px rgba(14, 165, 233, 0.3)";
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            style={{ marginRight: "0.75rem" }}
          >
            <path
              d="M15 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H15M10 17L15 12L10 7M15 12H3"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Sign in with Authora
        </button>

        {/* Divider */}
        <div style={styles.divider}>
          <div style={styles.dividerLine} />
          <span style={styles.dividerText}>Secure OAuth 2.0 Flow</span>
          <div style={styles.dividerLine} />
        </div>

        {/* Features */}
        <div style={styles.features}>
          <div style={styles.feature}>
            <div style={styles.featureIcon}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 15V17M6 21H18C18.5304 21 19.0391 20.7893 19.4142 20.4142C19.7893 20.0391 20 19.5304 20 19V13C20 12.4696 19.7893 11.9609 19.4142 11.5858C19.0391 11.2107 18.5304 11 18 11H6C5.46957 11 4.96086 11.2107 4.58579 11.5858C4.21071 11.9609 4 12.4696 4 13V19C4 19.5304 4.21071 20.0391 4.58579 20.4142C4.96086 20.7893 5.46957 21 6 21ZM16 11V7C16 5.93913 15.5786 4.92172 14.8284 4.17157C14.0783 3.42143 13.0609 3 12 3C10.9391 3 9.92172 3.42143 9.17157 4.17157C8.42143 4.92172 8 5.93913 8 7V11H16Z"
                  stroke={colors.primary}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span style={styles.featureText}>End-to-end encryption</span>
          </div>

          <div style={styles.feature}>
            <div style={styles.featureIcon}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M9 12L11 14L15 10M21 12C21 13.1819 20.7672 14.3522 20.3149 15.4442C19.8626 16.5361 19.1997 17.5282 18.364 18.364C17.5282 19.1997 16.5361 19.8626 15.4442 20.3149C14.3522 20.7672 13.1819 21 12 21C10.8181 21 9.64778 20.7672 8.55585 20.3149C7.46392 19.8626 6.47177 19.1997 5.63604 18.364C4.80031 17.5282 4.13738 16.5361 3.68508 15.4442C3.23279 14.3522 3 13.1819 3 12C3 9.61305 3.94821 7.32387 5.63604 5.63604C7.32387 3.94821 9.61305 3 12 3C14.3869 3 16.6761 3.94821 18.364 5.63604C20.0518 7.32387 21 9.61305 21 12Z"
                  stroke={colors.primary}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span style={styles.featureText}>Industry standards</span>
          </div>

          <div style={styles.feature}>
            <div style={styles.featureIcon}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z"
                  stroke={colors.primary}
                  strokeWidth="2"
                />
                <path
                  d="M12 3V5M12 19V21M5.64 5.64L7.05 7.05M16.95 16.95L18.36 18.36M3 12H5M19 12H21M5.64 18.36L7.05 16.95M16.95 7.05L18.36 5.64"
                  stroke={colors.primary}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span style={styles.featureText}>Session management</span>
          </div>
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <p style={styles.footerText}>
            By signing in, you agree to our{" "}
            <a href="#" style={styles.link}>
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" style={styles.link}>
              Privacy Policy
            </a>
          </p>
        </div>
      </div>

      {/* Background decoration */}
      <div style={styles.backgroundDecoration} />
    </div>
  );
};

// Styles
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: `linear-gradient(135deg, ${colors.background} 0%, #f0f9ff 100%)`,
    padding: "2rem",
    position: "relative",
    overflow: "hidden",
  },
  backgroundDecoration: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: `radial-gradient(circle at 25% 25%, rgba(14, 165, 233, 0.05) 0%, transparent 50%),
                      radial-gradient(circle at 75% 75%, rgba(6, 182, 212, 0.05) 0%, transparent 50%)`,
    pointerEvents: "none",
  },
  card: {
    position: "relative",
    zIndex: 1,
    width: "100%",
    maxWidth: "440px",
    background: colors.surface,
    borderRadius: "1.5rem",
    padding: "3rem 2.5rem",
    boxShadow:
      "0 20px 60px -15px rgba(0, 0, 0, 0.1), 0 10px 20px -10px rgba(0, 0, 0, 0.04)",
    border: `1px solid ${colors.borderLight}`,
  },
  loadingCard: {
    position: "relative",
    zIndex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "1.5rem",
    background: colors.surface,
    borderRadius: "1.5rem",
    padding: "3rem 2.5rem",
    boxShadow: "0 20px 60px -15px rgba(0, 0, 0, 0.1)",
    border: `1px solid ${colors.borderLight}`,
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: `4px solid ${colors.borderLight}`,
    borderTop: `4px solid ${colors.primary}`,
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  loadingText: {
    margin: 0,
    fontSize: "1rem",
    color: colors.textSecondary,
  },
  logoContainer: {
    display: "flex",
    justifyContent: "center",
    marginBottom: "1.5rem",
  },
  logo: {
    width: "72px",
    height: "72px",
    borderRadius: "1.25rem",
    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryHover} 100%)`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 8px 24px -8px rgba(14, 165, 233, 0.4)",
  },
  title: {
    margin: "0 0 0.5rem 0",
    fontSize: "2rem",
    fontWeight: 700,
    color: colors.textPrimary,
    letterSpacing: "-0.02em",
    textAlign: "center",
  },
  subtitle: {
    margin: "0 0 2.5rem 0",
    fontSize: "1rem",
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 1.5,
  },
  errorBox: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "1rem",
    marginBottom: "1.5rem",
    background: "#FEE2E2",
    border: "1px solid #FECACA",
    borderRadius: "0.75rem",
  },
  errorText: {
    fontSize: "0.875rem",
    color: "#991B1B",
    lineHeight: 1.5,
  },
  signInButton: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "1rem 1.5rem",
    background: colors.primary,
    color: "white",
    border: "none",
    borderRadius: "0.75rem",
    fontSize: "1rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
    boxShadow: "0 4px 12px -2px rgba(14, 165, 233, 0.3)",
  },
  divider: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    margin: "2rem 0 1.5rem 0",
  },
  dividerLine: {
    flex: 1,
    height: "1px",
    background: colors.borderLight,
  },
  dividerText: {
    fontSize: "0.75rem",
    color: colors.textSecondary,
    fontWeight: 500,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  features: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
    marginBottom: "2rem",
  },
  feature: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
  },
  featureIcon: {
    width: "32px",
    height: "32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: `${colors.primary}10`,
    borderRadius: "0.5rem",
  },
  featureText: {
    fontSize: "0.875rem",
    color: colors.textSecondary,
  },
  footer: {
    paddingTop: "1.5rem",
    borderTop: `1px solid ${colors.borderLight}`,
  },
  footerText: {
    margin: 0,
    fontSize: "0.75rem",
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 1.6,
  },
  link: {
    color: colors.primary,
    textDecoration: "none",
    fontWeight: 500,
  },
};

// Add CSS animation for spinner
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);
