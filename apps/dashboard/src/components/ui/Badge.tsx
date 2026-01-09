import React from "react";
import { colors, borderRadius } from "../../styles/theme";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "success" | "warning" | "danger" | "neutral";
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "neutral",
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case "success":
        return {
          background: "#D1FAE5",
          color: "#065F46",
        };
      case "warning":
        return {
          background: "#FEF3C7",
          color: "#92400E",
        };
      case "danger":
        return {
          background: "#FEE2E2",
          color: "#991B1B",
        };
      case "neutral":
        return {
          background: colors.background,
          color: colors.textSecondary,
        };
    }
  };

  return (
    <span
      style={{
        ...getVariantStyles(),
        padding: "0.25rem 0.75rem",
        borderRadius: "9999px",
        fontSize: "0.75rem",
        fontWeight: 600,
        display: "inline-block",
        boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
      }}
    >
      {children}
    </span>
  );
};
