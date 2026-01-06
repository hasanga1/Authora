import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../auth-sdk/AuthContext";
import { type User } from "../../types";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { colors } from "../../styles/theme";

interface UsersListProps {
  clientId: string;
}

export const UsersList: React.FC<UsersListProps> = ({ clientId }) => {
  const { token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        // Fetch users for this specific app using clientId
        const res = await axios.get(
          `http://localhost:4000/api/apps/${clientId}/users`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setUsers(res.data);
      } catch (err: any) {
        console.error("Failed to fetch users", err);
        setError(err.response?.data?.message || "Failed to load users");
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };

    if (clientId && token) {
      fetchUsers();
    }
  }, [clientId, token]);

  if (loading) {
    return <div style={{ color: colors.textSecondary }}>Loading users...</div>;
  }

  if (users.length === 0) {
    return (
      <Card>
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>👥</div>
          <h3
            style={{
              margin: "0 0 0.5rem 0",
              fontSize: "1.125rem",
              color: colors.textPrimary,
            }}
          >
            No users yet
          </h3>
          <p style={{ margin: 0, color: colors.textSecondary }}>
            Users who authenticate with this application will appear here
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      {users.map((user) => (
        <Card key={user.id}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  marginBottom: "0.5rem",
                }}
              >
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    background: colors.primary,
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 600,
                    fontSize: "1rem",
                  }}
                >
                  {user.firstName?.charAt(0).toUpperCase() ||
                    user.email.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div
                    style={{
                      fontWeight: 600,
                      color: colors.textPrimary,
                      marginBottom: "0.25rem",
                    }}
                  >
                    {user.firstName && user.lastName
                      ? `${user.firstName} ${user.lastName}`
                      : user.email}
                  </div>
                  <div
                    style={{
                      fontSize: "0.875rem",
                      color: colors.textSecondary,
                    }}
                  >
                    {user.email}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  marginBottom: "0.5rem",
                  display: "flex",
                  gap: "0.5rem",
                  flexWrap: "wrap",
                  justifyContent: "flex-end",
                }}
              >
                <Badge variant={user.isVerified ? "success" : "warning"}>
                  {user.isVerified ? "Verified" : "Unverified"}
                </Badge>
                {user.roles && user.roles.length > 0 && (
                  <Badge variant="neutral">{user.roles[0]}</Badge>
                )}
              </div>
              {user.createdAt && (
                <div
                  style={{ fontSize: "0.75rem", color: colors.textTertiary }}
                >
                  Joined {new Date(user.createdAt).toLocaleDateString()}
                </div>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};
