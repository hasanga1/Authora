import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../auth-sdk/AuthContext";

export const UserList = () => {
  const { token } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:4000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
    } catch (err) {
      alert("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchUsers();
  }, [token]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    // Optimistic UI update (update screen before server responds)
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, roles: newRole } : u))
    );

    try {
      await axios.put(
        `http://localhost:4000/api/users/${userId}/role`,
        { role: newRole },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      alert("Failed to update role");
      fetchUsers(); // Revert on error
    }
  };

  if (loading) return <div style={{ color: "#333" }}>Loading Users...</div>;

  return (
    <div
      style={{
        padding: "20px",
        background: "white",
        borderRadius: "8px",
        boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
      }}
    >
      <h3 style={{ color: "#333", marginBottom: "10px" }}>User Management</h3>
      <table
        style={{ width: "100%", borderCollapse: "collapse", marginTop: "15px" }}
      >
        <thead>
          <tr style={{ background: "#f4f6f8", textAlign: "left" }}>
            <th style={{ padding: "10px", color: "#333", fontWeight: "bold" }}>
              Email
            </th>
            <th style={{ padding: "10px", color: "#333", fontWeight: "bold" }}>
              Name
            </th>
            <th style={{ padding: "10px", color: "#333", fontWeight: "bold" }}>
              Role
            </th>
            <th style={{ padding: "10px", color: "#333", fontWeight: "bold" }}>
              Joined
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} style={{ borderBottom: "1px solid #eee" }}>
              <td style={{ padding: "10px", color: "#333" }}>{user.email}</td>
              <td style={{ padding: "10px", color: "#333" }}>
                {user.firstName} {user.lastName}
              </td>
              <td style={{ padding: "10px" }}>
                <select
                  value={user.roles} // Matches "customer" or "admin"
                  onChange={(e) => handleRoleChange(user.id, e.target.value)}
                  style={{
                    padding: "5px",
                    borderRadius: "4px",
                    border: "1px solid #ddd",
                  }}
                >
                  <option value="customer">Customer</option>
                  <option value="admin">Admin</option>
                  <option value="owner">Owner</option>
                </select>
              </td>
              <td
                style={{ padding: "10px", color: "#888", fontSize: "0.9rem" }}
              >
                {new Date(user.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
