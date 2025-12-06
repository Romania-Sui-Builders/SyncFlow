/**
 * React Hooks for Mutations
 * Transaction builders and mutation helpers
 */

import { useMutation, UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { Transaction } from "@mysten/sui/transactions";
import { SyncFlowClient } from "../client/SyncFlowClient";
import { TaskStatus } from "../types/index";

const client = new SyncFlowClient();

// ============ BOARD MUTATIONS ============

export function useCreateBoardMutation(): UseMutationResult<Transaction, Error, { name: string; description: string }> {
  return useMutation({
    mutationFn: async ({ name, description }) => {
      return client.createBoardTx(name, description);
    },
  });
}

export function useUpdateBoardMutation(): UseMutationResult<
  Transaction,
  Error,
  { boardId: string; newName: string; newDescription: string }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ boardId, newName, newDescription }) => {
      return client.updateBoardTx(boardId, newName, newDescription);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
    },
  });
}

export function useAddAdminMutation(): UseMutationResult<
  Transaction,
  Error,
  { boardId: string; userAddress: string }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ boardId, userAddress }) => {
      return client.addAdminTx(boardId, userAddress);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
    },
  });
}

export function useRemoveAdminMutation(): UseMutationResult<
  Transaction,
  Error,
  { boardId: string; userAddress: string }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ boardId, userAddress }) => {
      return client.removeAdminTx(boardId, userAddress);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
    },
  });
}

export function useAddContributorMutation(): UseMutationResult<
  Transaction,
  Error,
  { boardId: string; userAddress: string }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ boardId, userAddress }) => {
      return client.addContributorTx(boardId, userAddress);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
    },
  });
}

export function useRemoveContributorMutation(): UseMutationResult<
  Transaction,
  Error,
  { boardId: string; userAddress: string }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ boardId, userAddress }) => {
      return client.removeContributorTx(boardId, userAddress);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
    },
  });
}

// ============ TASK MUTATIONS ============

export function useCreateTaskMutation(): UseMutationResult<
  Transaction,
  Error,
  { boardId: string; name: string; description: string; dueDate: number }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ boardId, name, description, dueDate }) => {
      return client.createTaskTx(boardId, name, description, dueDate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["boardTasks"] });
    },
  });
}

export function useUpdateTaskMutation(): UseMutationResult<
  Transaction,
  Error,
  { boardId: string; taskId: string; name: string; description: string; dueDate: number }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ boardId, taskId, name, description, dueDate }) => {
      return client.updateTaskTx(boardId, taskId, name, description, dueDate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task"] });
      queryClient.invalidateQueries({ queryKey: ["boardTasks"] });
    },
  });
}

export function useUpdateTaskStatusMutation(): UseMutationResult<
  Transaction,
  Error,
  { boardId: string; taskId: string; newStatus: TaskStatus }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ boardId, taskId, newStatus }) => {
      return client.updateTaskStatusTx(boardId, taskId, newStatus);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task"] });
      queryClient.invalidateQueries({ queryKey: ["boardTasks"] });
    },
  });
}

export function useAddParticipantMutation(): UseMutationResult<
  Transaction,
  Error,
  { boardId: string; taskId: string; userAddress: string }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ boardId, taskId, userAddress }) => {
      return client.addParticipantTx(boardId, taskId, userAddress);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task"] });
    },
  });
}

export function useRemoveParticipantMutation(): UseMutationResult<
  Transaction,
  Error,
  { boardId: string; taskId: string; userAddress: string }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ boardId, taskId, userAddress }) => {
      return client.removeParticipantTx(boardId, taskId, userAddress);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task"] });
    },
  });
}

export function useDeleteTaskMutation(): UseMutationResult<
  Transaction,
  Error,
  { boardId: string; taskId: string }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ boardId, taskId }) => {
      return client.deleteTaskTx(boardId, taskId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["boardTasks"] });
    },
  });
}

// ============ SUBTASK MUTATIONS ============

export function useCreateSubtaskMutation(): UseMutationResult<
  Transaction,
  Error,
  { boardId: string; taskId: string; name: string; description: string }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ boardId, taskId, name, description }) => {
      return client.createSubtaskTx(boardId, taskId, name, description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["taskSubtasks"] });
    },
  });
}

export function useUpdateSubtaskMutation(): UseMutationResult<
  Transaction,
  Error,
  { boardId: string; subtaskId: string; name: string; description: string }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ boardId, subtaskId, name, description }) => {
      return client.updateSubtaskTx(boardId, subtaskId, name, description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subtask"] });
      queryClient.invalidateQueries({ queryKey: ["taskSubtasks"] });
    },
  });
}

export function useToggleSubtaskStatusMutation(): UseMutationResult<
  Transaction,
  Error,
  { boardId: string; subtaskId: string }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ boardId, subtaskId }) => {
      return client.toggleSubtaskStatusTx(boardId, subtaskId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subtask"] });
      queryClient.invalidateQueries({ queryKey: ["taskSubtasks"] });
    },
  });
}

export function useDeleteSubtaskMutation(): UseMutationResult<
  Transaction,
  Error,
  { boardId: string; taskId: string; subtaskId: string }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ boardId, taskId, subtaskId }) => {
      return client.deleteSubtaskTx(boardId, taskId, subtaskId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["taskSubtasks"] });
    },
  });
}
