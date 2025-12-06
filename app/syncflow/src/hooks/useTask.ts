/**
 * React Hooks for Task Operations
 * Queries for tasks and subtasks from blockchain
 */

import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { Task, Subtask } from "../types/index";
import { getSyncFlowClient } from "../client/SyncFlowClient";

const TASK_QUERY_KEY = "task";
const TASK_SUBTASKS_QUERY_KEY = "taskSubtasks";

export function useTask(
  taskId: string | null | undefined
): UseQueryResult<Task | null, Error> {
  return useQuery<Task | null, Error>({
    queryKey: [TASK_QUERY_KEY, taskId],
    queryFn: async () => {
      if (!taskId) return null;
      try {
        const client = getSyncFlowClient();
        const task = await client.getTask(taskId);
        return task;
      } catch (error) {
        console.error("Failed to fetch task:", error);
        return null;
      }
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
      try {
        const client = getSyncFlowClient();
        const subtasks = await client.getTaskSubtasks(taskId);
        return subtasks || [];
      } catch (error) {
        console.error("Failed to fetch subtasks:", error);
        return [];
      }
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
