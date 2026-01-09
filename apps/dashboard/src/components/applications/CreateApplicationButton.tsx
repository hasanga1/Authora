import React, { useState } from "react";
import { colors } from "../../styles/theme";
import { CreateAppModal } from "./CreateAppModal";

interface CreateApplicationButtonProps {
  organizationId?: string;
  onSuccess?: () => void;
  size?: "sm" | "md";
  fullWidth?: boolean;
}

export const CreateApplicationButton: React.FC<
  CreateApplicationButtonProps
> = ({ organizationId, onSuccess, size = "md", fullWidth = false }) => {
  const [showModal, setShowModal] = useState(false);

  const handleClick = () => {
    if (!organizationId) {
      alert("Please select an organization first");
      return;
    }
    setShowModal(true);
  };

  const handleSuccess = () => {
    if (onSuccess) {
      onSuccess();
    }
  };

  const padding = size === "sm" ? "8px 16px" : "10px 24px";

  return (
    <>
      <button
        onClick={handleClick}
        style={{
          padding,
          backgroundColor: colors.primary,
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "14px",
          fontWeight: "500",
          width: fullWidth ? "100%" : "auto",
        }}
      >
        + Create Application
      </button>

      {showModal && organizationId && (
        <CreateAppModal
          organizationId={organizationId}
          onClose={() => setShowModal(false)}
          onSuccess={handleSuccess}
        />
      )}
    </>
  );
};
