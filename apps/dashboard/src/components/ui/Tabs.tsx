import React from "react";
import { colors } from "../../styles/theme";

interface Tab {
  id: string;
  label: string;
  icon?: string;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onTabChange }) => {
  return (
    <div
      style={{
        borderBottom: `1px solid ${colors.border}`,
        marginBottom: "1.5rem",
      }}
    >
      <div style={{ display: "flex", gap: "0.5rem" }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            style={{
              padding: "0.75rem 1.25rem",
              background: "none",
              border: "none",
              borderBottom: `2px solid ${
                activeTab === tab.id ? colors.primary : "transparent"
              }`,
              cursor: "pointer",
              fontWeight: activeTab === tab.id ? 600 : 500,
              color:
                activeTab === tab.id ? colors.primary : colors.textSecondary,
              transition: "all 0.2s",
              fontSize: "0.875rem",
              marginBottom: "-1px",
            }}
          >
            {tab.icon && (
              <span style={{ marginRight: "0.5rem" }}>{tab.icon}</span>
            )}
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};
