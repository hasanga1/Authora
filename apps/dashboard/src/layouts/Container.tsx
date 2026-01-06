import React from "react";
import { colors } from "../styles/theme";

interface ContainerProps {
  children: React.ReactNode;
  maxWidth?: string;
}

export const Container: React.FC<ContainerProps> = ({
  children,
  maxWidth = "1200px",
}) => {
  return (
    <div
      style={{
        maxWidth,
        margin: "0 auto",
        padding: "2rem 1.5rem",
        width: "100%",
      }}
    >
      {children}
    </div>
  );
};

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  actions,
}) => {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: "2rem",
      }}
    >
      <div>
        <h1
          style={{
            margin: 0,
            fontSize: "2rem",
            fontWeight: 700,
            color: colors.textPrimary,
            marginBottom: subtitle ? "0.5rem" : 0,
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            style={{
              margin: 0,
              fontSize: "1rem",
              color: colors.textSecondary,
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div>{actions}</div>}
    </div>
  );
};
