import React, { useState } from "react";
import { type Application } from "../types";
import { Container, PageHeader } from "../layouts/Container";
import { Tabs } from "../components/ui/Tabs";
import { Button } from "../components/ui/Button";
import { UsersList } from "../components/applications/UsersList";
import { LoginSettings } from "../components/applications/LoginSettings";
import { DeleteAppModal } from "../components/applications/DeleteAppModal";

interface ApplicationDetailPageProps {
  app: Application;
  onBack: () => void;
  onUpdate: () => void;
  onDelete: () => void;
}

export const ApplicationDetailPage: React.FC<ApplicationDetailPageProps> = ({
  app,
  onBack,
  onUpdate,
  onDelete,
}) => {
  const [activeTab, setActiveTab] = useState<"users" | "settings">("users");
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const tabs = [
    { id: "users", label: "Users", icon: "👥" },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ];

  const handleDeleteSuccess = () => {
    onDelete();
    onBack();
  };

  return (
    <Container>
      {showDeleteModal && (
        <DeleteAppModal
          appName={app.name}
          clientId={app.clientId}
          onClose={() => setShowDeleteModal(false)}
          onSuccess={handleDeleteSuccess}
        />
      )}

      <div style={{ marginBottom: "1.5rem" }}>
        <Button variant="ghost" onClick={onBack} size="sm">
          ← Back to Applications
        </Button>
      </div>

      <PageHeader
        title={app.name}
        subtitle={`Manage users and authentication settings for ${app.name}`}
        actions={
          <Button
            variant="ghost"
            size="md"
            onClick={() => setShowDeleteModal(true)}
            style={{
              color: "#DC2626",
              border: "1px solid #FCA5A5",
              backgroundColor: "#FEE2E2",
            }}
          >
            🗑️ Delete Application
          </Button>
        }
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
