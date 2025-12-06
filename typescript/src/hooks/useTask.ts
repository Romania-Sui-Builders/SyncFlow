/**
 * React Hooks for Task Operations
 * Queries for tasks and subtasks
 */

import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { SyncFlowClient } from "../client/SyncFlowClient";
import { Task, Subtask } from "../types/index";

const client = new SyncFlowClient();
const TASK_QUERY_KEY = "task";
const TASK_SUBTASKS_QUERY_KEY = "taskSubtasks";

export function useTask(taskId: string | null | undefined): UseQueryResult<Task | null, Error> {
  return useQuery<Task | null, Error>({
    queryKey: [TASK_QUERY_KEY, taskId],
    queryFn: async () => {
      if (!taskId) return null;
      return client.getTask(taskId);
    },
    enabled: !!taskId,
    staleTime: 30000,
  });
}

export function useTaskSubtasks(
  taskId: string | null | undefined
): UseQueryResult<Subtask[], Error> {
  return useQuery<Subtask[], Error>({
    queryKey: [TASK_SUBTASKS_QUERY_KEY, taskId],
    queryFn: async () => {
      if (!taskId) return [];
      return client.getTaskSubtasks(taskId);
    },
    enabled: !!taskId,
    staleTime: 30000,
  });
}

export function useTaskWithSubtasks(
  taskId: string | null | undefined
): {
  task: Task | null | undefined;
  subtasks: Subtask[];
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
} {
  const taskQuery = useTask(taskId);
  const subtasksQuery = useTaskSubtasks(taskId);

  return {
    task: taskQuery.data,
    subtasks: subtasksQuery.data || [],
    isLoading: taskQuery.isLoading || subtasksQuery.isLoading,
    isError: taskQuery.isError || subtasksQuery.isError,
    error: taskQuery.error || subtasksQuery.error,
  };
}
