import React, { useState } from "react";
import { useBoardWithTasks } from "../../hooks/useBoard";
import {
  useCreateTaskMutation,
  useUpdateTaskStatusMutation,
  useDeleteTaskMutation,
  useAddAdminMutation,
  useAddContributorMutation,
} from "../../hooks/useMutations";
import { Modal, FormInput, FormTextArea } from "../common/Modal";
import { InviteModal } from "../common/InviteModal";
import { LoadingSpinner, ErrorMessage, EmptyState, Button, TaskStatusBadge } from "../common/Badges";
import { Task, TaskStatus, TaskStatusLabels } from "../../types/index";

interface WorkdeskProps {
  selectedBoardId: string | null;
  onBackToDashboard: () => void;
}

export const Workdesk: React.FC<WorkdeskProps> = ({
  selectedBoardId,
  onBackToDashboard,
}) => {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [showTaskDetail, setShowTaskDetail] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showFilterOptions, setShowFilterOptions] = useState(false);
  const [showReminders, setShowReminders] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskFormData, setTaskFormData] = useState({ name: "", description: "", dueDate: "" });
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");

  const { board, tasks, isLoading, error } = useBoardWithTasks(selectedBoardId);
  const createTaskMutation = useCreateTaskMutation();
  const updateStatusMutation = useUpdateTaskStatusMutation();
  const addAdminMutation = useAddAdminMutation();
  const addContributorMutation = useAddContributorMutation();

  if (!selectedBoardId || !board) {
    return <EmptyState icon="fas fa-folder-open" message="Select a project to view tasks" />;
  }

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={`Error loading tasks: ${error.message}`} />;

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskFormData.name.trim() || !selectedBoardId) return;

    try {
      await createTaskMutation.mutateAsync({
        boardId: selectedBoardId,
        name: taskFormData.name,
        description: taskFormData.description,
        dueDate: taskFormData.dueDate ? new Date(taskFormData.dueDate).getTime() : undefined,
      });
      setTaskFormData({ name: "", description: "", dueDate: "" });
      setShowCreateTaskModal(false);
    } catch (error) {
      console.error("Failed to create task:", error);
    }
  };


  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    if (!selectedBoardId) return;
    try {
      await updateStatusMutation.mutateAsync({
        boardId: selectedBoardId,
        taskId,
        newStatus,
      });
    } catch (error) {
      console.error("Failed to update task status:", error);
    }
  };

  const handleViewTaskDetail = (task: Task) => {
    setSelectedTask(task);
    setShowTaskDetail(true);
  };

  const handleInvite = async (address: string, role: "contributor" | "admin") => {
    if (!selectedBoardId) return;
    try {
      if (role === "admin") {
        await addAdminMutation.mutateAsync({ boardId: selectedBoardId, userAddress: address });
      } else {
        await addContributorMutation.mutateAsync({ boardId: selectedBoardId, userAddress: address });
      }
      setShowInviteModal(false);
    } catch (error) {
      console.error("Failed to invite user:", error);
    }
  };

  const completedCount = tasks.filter((t) => t.status === 3).length;
  const completionPercentage = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  // Filter tasks based on status
  const filteredTasks = statusFilter === "all" 
    ? tasks 
    : tasks.filter((task) => task.status === statusFilter);

  // Get tasks with upcoming deadlines (within 7 days)
  const upcomingTasks = tasks.filter((task) => {
    if (!task.dueDate || task.dueDate === 0) return false;
    const now = Date.now();
    const sevenDaysFromNow = now + (7 * 24 * 60 * 60 * 1000);
    return task.dueDate > now && task.dueDate <= sevenDaysFromNow && task.status !== 3;
  }).sort((a, b) => (a.dueDate || 0) - (b.dueDate || 0));

  return (
    <div>
      {/* Project Header */}
      <div className="project-header">
        <h1 className="project-name">{board.name}</h1>
        <button className="back-to-dashboard" onClick={onBackToDashboard}>
          <i className="fas fa-arrow-left"></i> Back to Dashboard
        </button>
      </div>

      {/* Project Controls */}
      <div className="project-controls">
        <div className="controls-grid">
          {/* Tasks Summary */}
          <div className="control-section">
            <div className="section-title">
              <i className="fas fa-tasks"></i> Tasks Summary
            </div>
            <ul className="tasks-list">
              <li className="task-item">
                <span className="task-name">Total Tasks</span>
                <span className="task-status status-new">{tasks.length}</span>
              </li>
              <li className="task-item">
                <span className="task-name">Completed</span>
                <span className="task-status status-complete">{completedCount}</span>
              </li>
              <li className="task-item">
                <span className="task-name">In Progress</span>
                <span className="task-status status-in-progress">
                  {tasks.filter((t) => t.status === 1).length}
                </span>
              </li>
              <li className="task-item">
                <span className="task-name">In Review</span>
                <span className="task-status status-review">
                  {tasks.filter((t) => t.status === 2).length}
                </span>
              </li>
            </ul>
          </div>

          {/* Completion Progress */}
          <div className="control-section">
            <div className="section-title">
              <i className="fas fa-chart-bar"></i> Completion
            </div>
            <div className="water-tank">
              <div className="tank-container">
                <div className="tank-fill" style={{ height: `${completionPercentage}%` }}></div>
              </div>
              <div className="tank-percentage">{Math.round(completionPercentage)}%</div>
            </div>
          </div>

          {/* Status Distribution */}
          <div className="control-section">
            <div className="section-title">
              <i className="fas fa-info-circle"></i> Status Overview
            </div>
            <ul className="tasks-list">
              <li className="task-item">
                <span className="task-name">To Do</span>
                <span>{tasks.filter((t) => t.status === 0).length}</span>
              </li>
              <li className="task-item">
                <span className="task-name">In Progress</span>
                <span>{tasks.filter((t) => t.status === 1).length}</span>
              </li>
              <li className="task-item">
                <span className="task-name">In Review</span>
                <span>{tasks.filter((t) => t.status === 2).length}</span>
              </li>
              <li className="task-item">
                <span className="task-name">Done</span>
                <span>{tasks.filter((t) => t.status === 3).length}</span>
              </li>
            </ul>
          </div>

          {/* Quick Actions */}
          <div className="control-section">
            <div className="section-title">
              <i className="fas fa-bolt"></i> Quick Actions
            </div>
            <div className="project-buttons">
              <button
                className="project-btn"
                onClick={() => setShowCreateTaskModal(true)}
              >
                <i className="fas fa-plus"></i> New Task
              </button>
              <button
                className="project-btn secondary"
                onClick={() => setShowInviteModal(true)}
              >
                <i className="fas fa-user-plus"></i> Add Member
              </button>
              <button className="project-btn secondary">
                <i className="fas fa-cog"></i> Settings
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Task Board */}
      <div className="task-board">
        <div className="task-board-header">
          <h2 className="board-title">Tasks</h2>
          <div className="board-controls">
            <button
              className={`view-toggle ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setViewMode("grid")}
            >
              <i className="fas fa-th"></i> Grid
            </button>
            <button
              className={`view-toggle ${viewMode === "list" ? "active" : ""}`}
              onClick={() => setViewMode("list")}
            >
              <i className="fas fa-list"></i> List
            </button>
            <button 
              className={`filter-btn ${showFilterOptions ? "active" : ""}`}
              onClick={() => {
                setShowFilterOptions(!showFilterOptions);
                if (showFilterOptions) {
                  // Reset filter when closing
                  setStatusFilter("all");
                }
              }}
            >
              <i className="fas fa-filter"></i> Filter
            </button>
            <button 
              className={`deadline-reminder ${showReminders ? "active" : ""}`}
              onClick={() => setShowReminders(!showReminders)}
            >
              <i className="fas fa-bell"></i> Reminders
            </button>
          </div>
        </div>

        {/* Filter Dropdown */}
        {showFilterOptions && (
          <div className="filter-dropdown">
            <button 
              className={statusFilter === "all" ? "active" : ""}
              onClick={() => setStatusFilter("all")}
            >
              All Tasks
            </button>
            <button 
              className={statusFilter === 0 ? "active" : ""}
              onClick={() => setStatusFilter(0)}
            >
              To Do
            </button>
            <button 
              className={statusFilter === 1 ? "active" : ""}
              onClick={() => setStatusFilter(1)}
            >
              In Progress
            </button>
            <button 
              className={statusFilter === 2 ? "active" : ""}
              onClick={() => setStatusFilter(2)}
            >
              In Review
            </button>
            <button 
              className={statusFilter === 3 ? "active" : ""}
              onClick={() => setStatusFilter(3)}
            >
              Done
            </button>
          </div>
        )}

        {/* Reminders Panel */}
        {showReminders && (
          <div className="reminders-panel">
            <h3 style={{ marginBottom: "16px", fontSize: "1.2rem" }}>
              <i className="fas fa-bell"></i> Upcoming Deadlines
            </h3>
            {upcomingTasks.length === 0 ? (
              <p style={{ color: "var(--text-secondary)" }}>No upcoming deadlines in the next 7 days</p>
            ) : (
              <div className="reminders-list">
                {upcomingTasks.map((task) => (
                  <div key={task.id} className="reminder-item" onClick={() => handleViewTaskDetail(task)}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{task.name}</div>
                      <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                        <i className="fas fa-clock"></i> Due: {new Date(task.dueDate || 0).toLocaleDateString()}
                      </div>
                    </div>
                    <i className="fas fa-chevron-right"></i>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="tasks-container">
          {filteredTasks.length === 0 ? (
            <EmptyState icon="fas fa-tasks" message="No tasks match the current filter" />
          ) : viewMode === "grid" ? (
            <div className="tasks-grid-view">
              {filteredTasks.map((task) => (
                <TaskGridCard
                  key={task.id}
                  task={task}
                  boardId={selectedBoardId}
                  onStatusChange={(newStatus) => handleStatusChange(task.id, newStatus)}
                  onViewDetail={() => {
                    setSelectedTask(task);
                    setShowTaskDetail(true);
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="tasks-list-view">
              {filteredTasks.map((task) => (
                <TaskListRow
                  key={task.id}
                  task={task}
                  boardId={selectedBoardId}
                  onStatusChange={(newStatus) => handleStatusChange(task.id, newStatus)}
                  onViewDetail={() => {
                    setSelectedTask(task);
                    setShowTaskDetail(true);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Task Modal */}
      <Modal
        isOpen={showCreateTaskModal}
        title="Create New Task"
        onClose={() => setShowCreateTaskModal(false)}
        footer={
          <div style={{ display: "flex", gap: "12px" }}>
            <Button
              variant="outline"
              onClick={() => setShowCreateTaskModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateTask}
              disabled={!taskFormData.name.trim() || createTaskMutation.isPending}
            >
              {createTaskMutation.isPending ? "Creating..." : "Create"}
            </Button>
          </div>
        }
      >
        <form onSubmit={handleCreateTask}>
          <FormInput
            label="Task Name"
            placeholder="Enter task name"
            value={taskFormData.name}
            onChange={(e) => setTaskFormData({ ...taskFormData, name: e.target.value })}
            required
          />
          <FormTextArea
            label="Description"
            placeholder="Enter task description"
            value={taskFormData.description}
            onChange={(e) => setTaskFormData({ ...taskFormData, description: e.target.value })}
          />
          <FormInput
            type="datetime-local"
            label="Due Date"
            value={taskFormData.dueDate}
            onChange={(e) => setTaskFormData({ ...taskFormData, dueDate: e.target.value })}
          />
        </form>
      </Modal>

      {/* Task Detail Modal */}
      <Modal
        isOpen={showTaskDetail && !!selectedTask}
        title={selectedTask?.name || "Task Details"}
        onClose={() => {
          setShowTaskDetail(false);
          setSelectedTask(null);
        }}
        footer={
          <div style={{ display: "flex", gap: "12px" }}>
            <Button
              variant="outline"
              onClick={() => {
                setShowTaskDetail(false);
                setSelectedTask(null);
              }}
            >
              Close
            </Button>
          </div>
        }
      >
        {selectedTask && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div>
              <label style={{ fontWeight: "600", display: "block", marginBottom: "8px" }}>Status</label>
              <select
                value={selectedTask.status}
                onChange={(e) => {
                  const newStatus = parseInt(e.target.value, 10) as TaskStatus;
                  handleStatusChange(selectedTask.id, newStatus);
                }}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  borderRadius: "4px",
                  background: "var(--bg-color)",
                  border: "1px solid var(--border-color)",
                  color: "var(--text-color)",
                  cursor: "pointer",
                }}
              >
                {Object.entries(TaskStatusLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontWeight: "600", display: "block", marginBottom: "8px" }}>Description</label>
              <p style={{ margin: "0", lineHeight: "1.5", color: "var(--text-secondary)" }}>
                {selectedTask.description || "No description provided"}
              </p>
            </div>
            <div>
              <label style={{ fontWeight: "600", display: "block", marginBottom: "8px" }}>Due Date</label>
              <p style={{ margin: "0", color: "var(--text-secondary)" }}>
                <i className="fas fa-calendar"></i> {new Date(selectedTask.dueDate).toLocaleDateString()}
              </p>
            </div>
            <div>
              <label style={{ fontWeight: "600", display: "block", marginBottom: "8px" }}>Participants</label>
              <p style={{ margin: "0", color: "var(--text-secondary)" }}>
                {selectedTask.participants.length} participant{selectedTask.participants.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Invite Member Modal */}
      <InviteModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        onInvite={handleInvite}
        isLoading={addAdminMutation.isPending || addContributorMutation.isPending}
      />
    </div>
  );
};

interface TaskGridCardProps {
  task: Task;
  boardId: string;
  onStatusChange: (status: TaskStatus) => void;
  onViewDetail: () => void;
}

const TaskGridCard: React.FC<TaskGridCardProps> = ({ task, boardId, onStatusChange, onViewDetail }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const deleteTaskMutation = useDeleteTaskMutation();

  const handleDelete = async () => {
    try {
      await deleteTaskMutation.mutateAsync({ boardId, taskId: task.id });
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error("Failed to delete task:", error);
    }
  };

  return (
    <>
      <div className="tasks-grid-view" style={{ display: "block" }}>
        <div className="task-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ flex: 1 }}>
              <div className="task-title">{task.name}</div>
              <select
                className="task-status"
                value={task.status}
                onChange={(e) => onStatusChange(parseInt(e.target.value, 10) as TaskStatus)}
                onClick={(e) => e.stopPropagation()}
              >
                {Object.entries(TaskStatusLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowDeleteConfirm(true);
              }}
              style={{
                background: "none",
                border: "none",
                color: "var(--dark-text-secondary)",
                cursor: "pointer",
                fontSize: "1rem",
                padding: "4px 8px",
              }}
              title="Delete task"
            >
              <i className="fas fa-trash"></i>
            </button>
          </div>
          <div>
            <div className="task-due" style={{ fontSize: "0.9rem", marginBottom: "12px" }}>
              <i className="fas fa-clock"></i> Due: {new Date(task.dueDate).toLocaleDateString()}
            </div>
            <button
              onClick={onViewDetail}
              style={{
                padding: "6px 12px",
                fontSize: "0.85rem",
                borderRadius: "4px",
                background: "rgba(255, 140, 0, 0.1)",
                border: "1px solid var(--primary-color)",
                color: "var(--primary-color)",
                cursor: "pointer",
              }}
            >
              <i className="fas fa-expand"></i> View Details
            </button>
          </div>
        </div>
      </div>

      <Modal
        isOpen={showDeleteConfirm}
        title="Delete Task"
        onClose={() => setShowDeleteConfirm(false)}
        footer={
          <div style={{ display: "flex", gap: "12px" }}>
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleDelete}
              disabled={deleteTaskMutation.isPending}
              style={{ background: "#e74c3c" }}
            >
              {deleteTaskMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        }
      >
        <p>Are you sure you want to delete "{task.name}"? This action cannot be undone.</p>
      </Modal>
    </>
  );
};

interface TaskListRowProps {
  task: Task;
  boardId: string;
  onStatusChange: (status: TaskStatus) => void;
  onViewDetail: () => void;
}

const TaskListRow: React.FC<TaskListRowProps> = ({ task, boardId, onStatusChange, onViewDetail }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const deleteTaskMutation = useDeleteTaskMutation();

  const handleDelete = async () => {
    try {
      await deleteTaskMutation.mutateAsync({ boardId, taskId: task.id });
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error("Failed to delete task:", error);
    }
  };

  return (
    <>
      <div className="task-row">
        <div className="task-info">
          <div className="task-title">{task.name}</div>
          <div className="task-details">
            <span>
              <i className="fas fa-user"></i> {task.participants.length} participant
              {task.participants.length !== 1 ? "s" : ""}
            </span>
            <span>
              <i className="fas fa-calendar"></i>{" "}
              {new Date(task.dueDate).toLocaleDateString()}
            </span>
          </div>
        </div>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <TaskStatusBadge status={task.status} />
          <select
            value={task.status}
            onChange={(e) => onStatusChange(parseInt(e.target.value, 10) as TaskStatus)}
            onClick={(e) => e.stopPropagation()}
            style={{
              padding: "6px 12px",
              borderRadius: "4px",
              background: "var(--bg-color)",
              border: "1px solid var(--border-color)",
              color: "var(--text-color)",
              cursor: "pointer",
            }}
          >
            {Object.entries(TaskStatusLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <button
            onClick={onViewDetail}
            style={{
              padding: "6px 12px",
              borderRadius: "4px",
              background: "transparent",
              border: "none",
              color: "var(--text-secondary)",
              cursor: "pointer",
            }}
            title="View task details"
          >
            <i className="fas fa-expand"></i>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowDeleteConfirm(true);
            }}
            style={{
              background: "none",
              border: "none",
              color: "var(--dark-text-secondary)",
              cursor: "pointer",
              fontSize: "1rem",
              padding: "4px 8px",
            }}
            title="Delete task"
          >
            <i className="fas fa-trash"></i>
          </button>
        </div>
      </div>

      <Modal
        isOpen={showDeleteConfirm}
        title="Delete Task"
        onClose={() => setShowDeleteConfirm(false)}
        footer={
          <div style={{ display: "flex", gap: "12px" }}>
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleDelete}
              disabled={deleteTaskMutation.isPending}
              style={{ background: "#e74c3c" }}
            >
              {deleteTaskMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        }
      >
        <p>Are you sure you want to delete "{task.name}"? This action cannot be undone.</p>
      </Modal>
    </>
  );
};
