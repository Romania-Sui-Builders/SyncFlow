import React, { useState } from "react";
import { Modal, FormInput, FormSelect } from "./Modal";
import { Button } from "./Badges";

export interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInvite: (address: string, role: "admin" | "contributor") => void;
  isLoading?: boolean;
}

export const InviteModal: React.FC<InviteModalProps> = ({
  isOpen,
  onClose,
  onInvite,
  isLoading = false,
}) => {
  const [address, setAddress] = useState("");
  const [role, setRole] = useState<"admin" | "contributor">("contributor");
  const [error, setError] = useState("");

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Basic Sui address validation (0x followed by 40 hex characters)
    if (!address.match(/^0x[a-fA-F0-9]{40}$/)) {
      setError("Invalid Sui address format. Must be 0x followed by 40 hex characters.");
      return;
    }

    try {
      onInvite(address, role);
      setAddress("");
      setRole("contributor");
      onClose();
    } catch (err) {
      setError("Failed to invite user");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Invite User"
      onClose={onClose}
      footer={
        <div style={{ display: "flex", gap: "12px" }}>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleInvite}
            disabled={!address.trim() || isLoading}
          >
            {isLoading ? "Inviting..." : "Invite"}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleInvite}>
        <FormInput
          label="Sui Address"
          placeholder="0x... (40 hex characters)"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
        />
        <FormSelect
          label="Role"
          value={role}
          onChange={(e) => setRole(e.target.value as "admin" | "contributor")}
          options={[
            { value: "contributor", label: "Contributor" },
            { value: "admin", label: "Admin" },
          ]}
        />
        {error && (
          <div
            style={{
              color: "#F44336",
              fontSize: "0.9rem",
              marginTop: "12px",
              padding: "8px 12px",
              backgroundColor: "rgba(244, 67, 54, 0.1)",
              borderRadius: "4px",
            }}
          >
            {error}
          </div>
        )}
      </form>
    </Modal>
  );
};
