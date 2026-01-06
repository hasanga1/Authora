import React, { useState } from "react";
import { type Application } from "../types";
import { Container, PageHeader } from "../layouts/Container";
import { Tabs } from "../components/ui/Tabs";
import { Button } from "../components/ui/Button";
import { UsersList } from "../components/applications/UsersList";
import { LoginSettings } from "../components/applications/LoginSettings";

interface ApplicationDetailPageProps {
  app: Application;
  onBack: () => void;
  onUpdate: () => void;
}

export const ApplicationDetailPage: React.FC<ApplicationDetailPageProps> = ({
  app,
  onBack,
  onUpdate,
}) => {
  const [activeTab, setActiveTab] = useState<"users" | "settings">("users");

  const tabs = [
    { id: "users", label: "Users", icon: "👥" },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ];

  return (
    <Container>
      <div style={{ marginBottom: "1.5rem" }}>
        <Button variant="ghost" onClick={onBack} size="sm">
          ← Back to Applications
        </Button>
      </div>

      <PageHeader
        title={app.name}
        subtitle={`Manage users and authentication settings for ${app.name}`}
      />

      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={(tabId) => setActiveTab(tabId as "users" | "settings")}
      />

      {activeTab === "users" ? (
        <UsersList clientId={app.clientId} />
      ) : (
        <LoginSettings app={app} onUpdate={onUpdate} />
      )}
    </Container>
  );
};
