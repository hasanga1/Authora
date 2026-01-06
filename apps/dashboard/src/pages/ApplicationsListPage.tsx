import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../auth-sdk/AuthContext";
import { type Application } from "../types";
import { Container, PageHeader } from "../layouts/Container";
import { ApplicationCard } from "../components/applications/ApplicationCard";
import { Button } from "../components/ui/Button";
import { CreateAppModal } from "../components/applications/CreateAppModal";
import { colors } from "../styles/theme";

interface ApplicationsListPageProps {
  onSelectApp: (app: Application) => void;
}

export const ApplicationsListPage: React.FC<ApplicationsListPageProps> = ({
  onSelectApp,
}) => {
  const { token } = useAuth();
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchApps = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get("http://localhost:4000/api/apps", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApps(res.data);
    } catch (err) {
      console.error("Failed to fetch apps", err);
      setError(
        (err as any).response?.data?.message || "Failed to load applications"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchApps();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (loading) {
    return (
      <Container>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "400px",
            color: colors.textSecondary,
          }}
        >
          Loading applications...
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <div
          style={{
            padding: "2rem",
            background: "#FEE2E2",
            color: "#991B1B",
            borderRadius: "0.5rem",
            textAlign: "center",
          }}
        >
          {error}
        </div>
      </Container>
    );
  }

  return (
    <Container>
      {showCreateModal && (
        <CreateAppModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={fetchApps}
        />
      )}

      <PageHeader
        title="Applications"
        subtitle="Manage your OAuth applications and authentication settings"
        actions={
          <Button
            variant="primary"
            size="md"
            onClick={() => setShowCreateModal(true)}
          >
            + Create Application
          </Button>
        }
      />

      {apps.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "4rem 2rem",
            background: colors.surface,
            borderRadius: "0.75rem",
            border: `1px solid ${colors.border}`,
          }}
        >
          <div
            style={{
              fontSize: "3rem",
              marginBottom: "1rem",
            }}
          >
            📱
          </div>
          <h3
            style={{
              margin: "0 0 0.5rem 0",
              fontSize: "1.25rem",
              color: colors.textPrimary,
            }}
          >
            No applications yet
          </h3>
          <p
            style={{
              margin: "0 0 1.5rem 0",
              color: colors.textSecondary,
            }}
          >
            Create your first application to get started with OAuth
            authentication
          </p>
          <Button variant="primary" onClick={() => setShowCreateModal(true)}>
            + Create Application
          </Button>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {apps.map((app) => (
            <ApplicationCard
              key={app.id}
              app={app}
              onViewDetails={onSelectApp}
            />
          ))}
        </div>
      )}
    </Container>
  );
};
