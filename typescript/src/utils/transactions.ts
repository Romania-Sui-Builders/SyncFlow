/**
 * Utility Functions and Constants
 * Data formatters, transformers, and helpers
 */

import { TaskStatus, TaskStatusLabels, TaskStatusColors } from "../types/index";

// ============ DATE FORMATTERS ============

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function timeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return `${seconds}s ago`;
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

// ============ ADDRESS FORMATTERS ============

export function shortenAddress(address: string, chars: number = 6): string {
  if (address.length <= chars * 2) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function isValidSuiAddress(address: string): boolean {
  // Sui addresses are 42 characters (0x + 40 hex chars)
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

// ============ TASK STATUS HELPERS ============

export function getTaskStatusLabel(status: TaskStatus): string {
  return TaskStatusLabels[status] || "Unknown";
}

export function getTaskStatusColor(status: TaskStatus): string {
  return TaskStatusColors[status] || "#gray";
}

export function getNextTaskStatus(currentStatus: TaskStatus): TaskStatus | null {
  const nextStatuses: Record<TaskStatus, TaskStatus | null> = {
    [TaskStatus.Todo]: TaskStatus.InProgress,
    [TaskStatus.InProgress]: TaskStatus.Review,
    [TaskStatus.Review]: TaskStatus.Done,
    [TaskStatus.Done]: null,
  };
  return nextStatuses[currentStatus];
}

export function getPreviousTaskStatus(currentStatus: TaskStatus): TaskStatus | null {
  const previousStatuses: Record<TaskStatus, TaskStatus | null> = {
    [TaskStatus.Todo]: null,
    [TaskStatus.InProgress]: TaskStatus.Todo,
    [TaskStatus.Review]: TaskStatus.InProgress,
    [TaskStatus.Done]: TaskStatus.Review,
  };
  return previousStatuses[currentStatus];
}

// ============ VALIDATION HELPERS ============

export function isValidBoardName(name: string): boolean {
  return name.length > 0 && name.length <= 100;
}

export function isValidDescription(description: string): boolean {
  return description.length <= 1000;
}

export function isValidTaskName(name: string): boolean {
  return name.length > 0 && name.length <= 200;
}

export function isFutureDueDate(dueDate: number): boolean {
  return dueDate > Date.now();
}

// ============ SORTING HELPERS ============

export function sortByCreatedAt<T extends { createdAt: number }>(items: T[], ascending = false): T[] {
  return [...items].sort((a, b) =>
    ascending ? a.createdAt - b.createdAt : b.createdAt - a.createdAt
  );
}

export function sortByUpdatedAt<T extends { updatedAt: number }>(items: T[], ascending = false): T[] {
  return [...items].sort((a, b) =>
    ascending ? a.updatedAt - b.updatedAt : b.updatedAt - a.updatedAt
  );
}

export function sortByName<T extends { name: string }>(items: T[], ascending = true): T[] {
  return [...items].sort((a, b) =>
    ascending ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
  );
}

// ============ FILTERING HELPERS ============

export function filterByStatus<T extends { status: TaskStatus }>(
  items: T[],
  status: TaskStatus
): T[] {
  return items.filter((item) => item.status === status);
}

export function filterByParticipant<T extends { participants: string[] }>(
  items: T[],
  participantAddress: string
): T[] {
  return items.filter((item) => item.participants.includes(participantAddress));
}

export function searchByName<T extends { name: string }>(items: T[], query: string): T[] {
  const lowerQuery = query.toLowerCase();
  return items.filter((item) => item.name.toLowerCase().includes(lowerQuery));
}

// ============ STATISTICS HELPERS ============

export interface TaskStats {
  total: number;
  todo: number;
  inProgress: number;
  review: number;
  done: number;
  completedPercentage: number;
}

export function calculateTaskStats(tasks: Array<{ status: TaskStatus }>): TaskStats {
  const stats: TaskStats = {
    total: tasks.length,
    todo: 0,
    inProgress: 0,
    review: 0,
    done: 0,
    completedPercentage: 0,
  };

  tasks.forEach((task) => {
    switch (task.status) {
      case TaskStatus.Todo:
        stats.todo++;
        break;
      case TaskStatus.InProgress:
        stats.inProgress++;
        break;
      case TaskStatus.Review:
        stats.review++;
        break;
      case TaskStatus.Done:
        stats.done++;
        break;
    }
  });

  if (stats.total > 0) {
    stats.completedPercentage = Math.round((stats.done / stats.total) * 100);
  }

  return stats;
}

export interface SubtaskStats {
  total: number;
  completed: number;
  completedPercentage: number;
}

export function calculateSubtaskStats(subtasks: Array<{ completed: boolean }>): SubtaskStats {
  const total = subtasks.length;
  const completed = subtasks.filter((st) => st.completed).length;

  return {
    total,
    completed,
    completedPercentage: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
}
