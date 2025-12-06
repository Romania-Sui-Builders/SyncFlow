/**
 * SyncFlow Type Definitions
 * Matches Move smart contract structures
 */

// ============ MOVE FIELD TYPES ============

export interface BoardFields {
  id: {
    id: string;
  };
  name: string;
  description: string;
  owner: string;
  admins: {
    id: string;
    size: string;
  };
  contributors: {
    id: string;
    size: string;
  };
  task_ids: string[];
  created_at: string;
  updated_at: string;
}

export interface TaskFields {
  id: {
    id: string;
  };
  board_id: string;
  name: string;
  description: string;
  status: number;
  participants: string[];
  created_by: string;
  due_date: string;
  created_at: string;
  updated_at: string;
  subtasks: string[];
}

export interface SubtaskFields {
  id: {
    id: string;
  };
  task_id: string;
  name: string;
  description: string;
  completed: boolean;
}

// ============ TRANSFORMED TYPES ============

export interface Board {
  id: string;
  name: string;
  description: string;
  owner: string;
  taskIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Task {
  id: string;
  boardId: string;
  name: string;
  description: string;
  status: TaskStatus;
  participants: string[];
  createdBy: string;
  dueDate: number;
  createdAt: number;
  updatedAt: number;
  subtasks: string[];
}

export interface Subtask {
  id: string;
  taskId: string;
  name: string;
  description: string;
  completed: boolean;
}

// ============ ENUMS & CONSTANTS ============

export enum TaskStatus {
  Todo = 0,
  InProgress = 1,
  Review = 2,
  Done = 3,
}

export const TaskStatusLabels: Record<TaskStatus, string> = {
  [TaskStatus.Todo]: "To Do",
  [TaskStatus.InProgress]: "In Progress",
  [TaskStatus.Review]: "In Review",
  [TaskStatus.Done]: "Done",
};

export const TaskStatusColors: Record<TaskStatus, string> = {
  [TaskStatus.Todo]: "#gray",
  [TaskStatus.InProgress]: "#blue",
  [TaskStatus.Review]: "#yellow",
  [TaskStatus.Done]: "#green",
};

// ============ EVENT TYPES ============

export interface BoardCreatedEvent {
  board_id: string;
  owner: string;
  name: string;
  timestamp: string;
}

export interface BoardUpdatedEvent {
  board_id: string;
  name: string;
  description: string;
  timestamp: string;
}

export interface AdminAddedEvent {
  board_id: string;
  admin: string;
  added_by: string;
  timestamp: string;
}

export interface AdminRemovedEvent {
  board_id: string;
  admin: string;
  removed_by: string;
  timestamp: string;
}

export interface ContributorAddedEvent {
  board_id: string;
  contributor: string;
  added_by: string;
  timestamp: string;
}

export interface ContributorRemovedEvent {
  board_id: string;
  contributor: string;
  removed_by: string;
  timestamp: string;
}

export interface TaskCreatedEvent {
  task_id: string;
  board_id: string;
  name: string;
  created_by: string;
  timestamp: string;
}

export interface TaskStatusChangedEvent {
  task_id: string;
  old_status: number;
  new_status: number;
  timestamp: string;
}

export interface ParticipantAddedEvent {
  task_id: string;
  participant: string;
  timestamp: string;
}

export interface ParticipantRemovedEvent {
  task_id: string;
  participant: string;
  timestamp: string;
}

export interface SubtaskCreatedEvent {
  subtask_id: string;
  task_id: string;
  name: string;
  timestamp: string;
}

export interface SubtaskStatusToggledEvent {
  subtask_id: string;
  completed: boolean;
  timestamp: string;
}

export type SyncFlowEvent =
  | BoardCreatedEvent
  | TaskCreatedEvent
  | TaskStatusChangedEvent
  | ParticipantAddedEvent
  | SubtaskCreatedEvent
  | SubtaskStatusToggledEvent;
