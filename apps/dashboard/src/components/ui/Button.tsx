import React from "react";
import { colors, borderRadius, spacing } from "../../styles/theme";

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  style?: React.CSSProperties;
  type?: "button" | "submit" | "reset";
}

export const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  variant = "primary",
  size = "md",
  disabled = false,
  style = {},
  type = "button",
}) => {
  const [isHovered, setIsHovered] = React.useState(false);

  const getVariantStyles = () => {
    switch (variant) {
      case "primary":
        return {
          background: disabled
            ? colors.primary
            : `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryHover} 100%)`,
          color: colors.surface,
          border: "none",
          boxShadow:
            isHovered && !disabled
              ? "0 10px 15px -3px rgba(20, 184, 166, 0.4), 0 4px 6px -4px rgba(20, 184, 166, 0.2)"
              : "0 4px 6px -1px rgba(20, 184, 166, 0.2), 0 2px 4px -2px rgba(20, 184, 166, 0.1)",
          transform: isHovered && !disabled ? "translateY(-1px)" : "none",
        };
      case "secondary":
        return {
          background:
            isHovered && !disabled ? colors.background : colors.surface,
          color: colors.textPrimary,
          border: `1px solid ${colors.border}`,
        };
      case "danger":
        return {
          background: isHovered && !disabled ? "#DC2626" : colors.danger,
          color: colors.surface,
          border: "none",
        };
      case "ghost":
        return {
          background:
            isHovered && !disabled ? colors.background : "transparent",
          color: colors.textSecondary,
          border: "none",
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case "sm":
        return { padding: `${spacing.xs} ${spacing.sm}`, fontSize: "0.875rem" };
      case "md":
        return { padding: `${spacing.sm} ${spacing.md}`, fontSize: "0.875rem" };
      case "lg":
        return { padding: `${spacing.md} ${spacing.lg}`, fontSize: "1rem" };
    }
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        ...getVariantStyles(),
        ...getSizeStyles(),
        borderRadius: borderRadius.md,
        cursor: disabled ? "not-allowed" : "pointer",
        fontWeight: 500,
        transition: "all 0.2s",
        opacity: disabled ? 0.5 : 1,
        ...style,
      }}
    >
      {children}
    </button>
  );
};
