// TypeScript SDK Types - will be replaced after deployment
export enum TaskStatus {
  TODO = 0,
  IN_PROGRESS = 1,
  REVIEW = 2,
  DONE = 3,
}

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
  subtasks: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Subtask {
  id: string;
  taskId: string;
  name: string;
  description: string;
  completed: boolean;
}
