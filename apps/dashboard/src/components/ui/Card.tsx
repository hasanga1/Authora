import React from "react";
import { colors, borderRadius, shadows } from "../../styles/theme";

interface CardProps {
  children: React.ReactNode;
  onClick?: () => void;
  hoverable?: boolean;
  style?: React.CSSProperties;
}

export const Card: React.FC<CardProps> = ({
  children,
  onClick,
  hoverable = false,
  style = {},
}) => {
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        background: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: borderRadius.lg,
        padding: "1.5rem",
        cursor: onClick || hoverable ? "pointer" : "default",
        transition: "all 0.2s",
        boxShadow:
          isHovered && (onClick || hoverable) ? shadows.md : shadows.sm,
        transform:
          isHovered && (onClick || hoverable) ? "translateY(-2px)" : "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
