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
        background: colors.surfaceGlass,
        backdropFilter: "blur(12px)",
        border: `1px solid ${colors.surfaceGlassBorder}`,
        borderRadius: "1rem", // Using larger radius for modern look
        padding: "1.5rem",
        cursor: onClick || hoverable ? "pointer" : "default",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow:
          isHovered && (onClick || hoverable)
            ? `${shadows.lg}, 0 0 0 1px rgba(20, 184, 166, 0.22)`
            : shadows.sm,
        transform:
          isHovered && (onClick || hoverable) ? "translateY(-4px)" : "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
