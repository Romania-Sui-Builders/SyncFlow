import React, { useState } from "react";
import { useBoardTasks } from "../../hooks/useBoard";
import { useCreateBoardMutation, useDeleteBoardMutation, useAddAdminMutation, useAddContributorMutation } from "../../hooks/useMutations.ts";
import { Modal, FormInput, FormTextArea } from "../common/Modal";
import { LoadingSpinner, ErrorMessage, EmptyState, Button } from "../common/Badges";
import { InviteModal } from "../common/InviteModal";
import { Board } from "../../types/index";

interface DashboardProps {
  boards: Board[];
  isLoading: boolean;
  error: Error | null;
  onSelectBoard: (boardId: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  boards,
  isLoading,
  error,
  onSelectBoard,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({ name: "", description: "" });
  const createBoardMutation = useCreateBoardMutation();

  const handleCreateBoard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      const tx = await createBoardMutation.mutateAsync({
        name: formData.name,
        description: formData.description,
      });
      // Transaction would be signed and sent by the wallet
      console.log("Board creation transaction:", tx);
      setFormData({ name: "", description: "" });
      setShowCreateModal(false);
    } catch (error) {
      console.error("Failed to create board:", error);
    }
  };

  const handleBoardClick = (boardId: string) => {
    onSelectBoard(boardId);
  };

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={`Error loading boards: ${error.message}`} />;

  return (
    <>
      <h1 className="dashboard-title">Project Dashboard</h1>
      <div className="projects-grid">
        {/* Create Project Card */}
        <div className="project-card create-project" onClick={() => setShowCreateModal(true)}>
          <i className="fas fa-plus add-icon"></i>
        </div>

        {/* Project Cards */}
        {boards.length === 0 ? (
          <EmptyState icon="fas fa-project-diagram" message="No projects yet. Create one to get started!" />
        ) : (
          boards.map((board) => (
            <ProjectCard
              key={board.id}
              board={board}
              onClick={() => handleBoardClick(board.id)}
            />
          ))
        )}
      </div>

      {/* Create Board Modal */}
      <Modal
        isOpen={showCreateModal}
        title="Create New Project"
        onClose={() => setShowCreateModal(false)}
        footer={
          <div style={{ display: "flex", gap: "12px" }}>
            <Button
              variant="outline"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateBoard}
              disabled={!formData.name.trim() || createBoardMutation.isPending}
            >
              {createBoardMutation.isPending ? "Creating..." : "Create"}
            </Button>
          </div>
        }
      >
        <form onSubmit={handleCreateBoard}>
          <FormInput
            label="Project Name"
            placeholder="Enter project name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <FormTextArea
            label="Description"
            placeholder="Enter project description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </form>
      </Modal>
    </>
  );
};

interface ProjectCardProps {
  board: Board;
  onClick: () => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ board, onClick }) => {
  const { data: tasks } = useBoardTasks(board.id);
  const deleteBoardMutation = useDeleteBoardMutation();
  const addAdminMutation = useAddAdminMutation();
  const addContributorMutation = useAddContributorMutation();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteBoardMutation.mutateAsync({ boardId: board.id });
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error("Failed to delete board:", error);
    }
  };

  const handleInvite = async (address: string, role: "contributor" | "admin") => {
    try {
      if (role === "admin") {
        await addAdminMutation.mutateAsync({ boardId: board.id, userAddress: address });
      } else {
        await addContributorMutation.mutateAsync({ boardId: board.id, userAddress: address });
      }
      setShowInviteModal(false);
    } catch (error) {
      console.error("Failed to invite user:", error);
    }
  };

  const taskCount = tasks?.length || 0;
  const completedCount = tasks?.filter((t) => t.status === 3).length || 0;
  const progress = taskCount > 0 ? (completedCount / taskCount) * 100 : 0;

  return (
    <>
      <div className="project-card" onClick={onClick} role="button" tabIndex={0}>
        <div className="project-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div className="project-title">{board.name}</div>
            <div className="project-description">{board.description}</div>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              className="project-invite-btn"
              onClick={(e) => {
                e.stopPropagation();
                setShowInviteModal(true);
              }}
              title="Invite user"
              style={{
                background: "none",
                border: "none",
                color: "var(--dark-text-secondary)",
                cursor: "pointer",
                fontSize: "1.2rem",
                padding: "4px 8px",
              }}
            >
              <i className="fas fa-user-plus"></i>
            </button>
            <button
              className="project-delete-btn"
              onClick={(e) => {
                e.stopPropagation();
                setShowDeleteConfirm(true);
              }}
              title="Delete project"
              style={{
                background: "none",
                border: "none",
                color: "var(--dark-text-secondary)",
                cursor: "pointer",
                fontSize: "1.2rem",
                padding: "4px 8px",
              }}
            >
              <i className="fas fa-trash"></i>
            </button>
          </div>
        </div>
        <div className="project-members">
          <i className="fas fa-tasks"></i>
          {taskCount} tasks • {completedCount} completed
        </div>
        <div className="water-level-container">
          <div className="water-level" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteConfirm}
        title="Delete Project"
        onClose={() => setShowDeleteConfirm(false)}
        footer={
          <div style={{ display: "flex", gap: "12px" }}>
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleDelete}
              disabled={deleteBoardMutation.isPending}
              style={{ background: "#e74c3c" }}
            >
              {deleteBoardMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        }
      >
        <p>Are you sure you want to delete "{board.name}"? This action cannot be undone.</p>
      </Modal>

      {/* Invite Modal */}
      <InviteModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        onInvite={handleInvite}
        isLoading={addAdminMutation.isPending || addContributorMutation.isPending}
      />
    </>
  );
};
