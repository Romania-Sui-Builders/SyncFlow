/**
 * Main Entry Point
 * Exports all public APIs
 */

// Types
export type {
  Board,
  Task,
  Subtask,
  BoardFields,
  TaskFields,
  SubtaskFields,
  BoardCreatedEvent,
  TaskCreatedEvent,
  TaskStatusChangedEvent,
  ParticipantAddedEvent,
  SubtaskCreatedEvent,
  SubtaskStatusToggledEvent,
  SyncFlowEvent,
} from "./types/index";

export { TaskStatus, TaskStatusLabels, TaskStatusColors } from "./types/index";

// Config
export {
  DEFAULT_SYNCFLOW_CONFIG,
  MODULES,
  BOARD_FUNCTIONS,
  TASK_FUNCTIONS,
  SPECIAL_ADDRESSES,
  ERROR_CODES,
  getNetworkConfig,
  getModuleAddress,
  getFunctionAddress,
} from "./config/index";

export type { SyncFlowConfig, Network } from "./config/index";

// Client
export { SyncFlowClient } from "./client/SyncFlowClient";

// Hooks
export { useBoard, useBoardTasks, useBoardWithTasks } from "./hooks/useBoard";
export { useTask, useTaskSubtasks, useTaskWithSubtasks } from "./hooks/useTask";
export { useSubtask } from "./hooks/useSubtask";
export {
  useCreateBoardMutation,
  useUpdateBoardMutation,
  useAddAdminMutation,
  useRemoveAdminMutation,
  useAddContributorMutation,
  useRemoveContributorMutation,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
  useAddParticipantMutation,
  useRemoveParticipantMutation,
  useDeleteTaskMutation,
  useCreateSubtaskMutation,
  useUpdateSubtaskMutation,
  useToggleSubtaskStatusMutation,
  useDeleteSubtaskMutation,
} from "./hooks/useMutations";

// Utilities
export {
  formatDate,
  formatDateTime,
  formatTime,
  timeAgo,
  shortenAddress,
  isValidSuiAddress,
  getTaskStatusLabel,
  getTaskStatusColor,
  getNextTaskStatus,
  getPreviousTaskStatus,
  isValidBoardName,
  isValidDescription,
  isValidTaskName,
  isFutureDueDate,
  sortByCreatedAt,
  sortByUpdatedAt,
  sortByName,
  filterByStatus,
  filterByParticipant,
  searchByName,
  calculateTaskStats,
  calculateSubtaskStats,
} from "./utils/transactions";

export type { TaskStats, SubtaskStats } from "./utils/transactions";

// Context
export { SyncFlowProvider, useSyncFlowContext, useSyncFlowClient, useSyncFlowPackageId } from "./contexts/SyncFlowContext";

export type { SyncFlowProviderProps } from "./contexts/SyncFlowContext";

// Services
export { EventListenerService } from "./services/eventListener";

export type { EventCallback } from "./services/eventListener";
