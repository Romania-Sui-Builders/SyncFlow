// Query hooks - Fetch data from SyncFlow
import { useQuery } from "@tanstack/react-query";
import { SyncFlowClient } from "../../../../typescript/src/client/SyncFlowClient";

const client = new SyncFlowClient();

export function useBoard(boardId: string | undefined) {
  return useQuery({
    queryKey: ["board", boardId],
    queryFn: async () => {
      if (!boardId) return null;
      return await client.getBoard(boardId);
    },
    enabled: !!boardId,
    staleTime: 30000, // 30 seconds
  });
}

export function useBoardTasks(boardId: string | undefined) {
  return useQuery({
    queryKey: ["boardTasks", boardId],
    queryFn: async () => {
      if (!boardId) return [];
      return await client.getBoardTasks(boardId);
    },
    enabled: !!boardId,
    staleTime: 30000,
  });
}

export function useTask(taskId: string | undefined) {
  return useQuery({
    queryKey: ["task", taskId],
    queryFn: async () => {
      if (!taskId) return null;
      return await client.getTask(taskId);
    },
    enabled: !!taskId,
    staleTime: 30000,
  });
}

export function useTaskSubtasks(taskId: string | undefined) {
  return useQuery({
    queryKey: ["taskSubtasks", taskId],
    queryFn: async () => {
      if (!taskId) return [];
      return await client.getTaskSubtasks(taskId);
    },
    enabled: !!taskId,
    staleTime: 30000,
  });
}

export function useSubtask(subtaskId: string | undefined) {
  return useQuery({
    queryKey: ["subtask", subtaskId],
    queryFn: async () => {
      if (!subtaskId) return null;
      return await client.getSubtask(subtaskId);
    },
    enabled: !!subtaskId,
    staleTime: 30000,
  });
}
