/**
 * React Hooks for Mutations
 * Transaction builders and mutation helpers with blockchain integration
 */

import { useMutation, UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import { getSyncFlowClient } from "../client/SyncFlowClient";
import { TaskStatus } from "../types/index";

// ============ BOARD MUTATIONS ============

export function useCreateBoardMutation(): UseMutationResult<
  any,
  Error,
  { name: string; description: string }
> {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ name, description }) => {
      const client = getSyncFlowClient();
      const tx = await client.createBoardTx(name, description);
      const result = await signAndExecute({ transaction: tx });
      return result;
    },
    onSuccess: () => {
      console.log("Board created successfully, invalidating cache");
      queryClient.invalidateQueries({ queryKey: ["boards"] });
    },
    onError: (error) => {
      console.error("Board creation failed:", error);
    },
  });
}

export function useUpdateBoardMutation(): UseMutationResult<
  any,
  Error,
  { boardId: string; newName: string; newDescription: string }
> {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ boardId, newName, newDescription }) => {
      const client = getSyncFlowClient();
      const tx = await client.updateBoardTx(boardId, newName, newDescription);
      const result = await signAndExecute({ transaction: tx });
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
    },
  });
}

export function useDeleteBoardMutation(): UseMutationResult<
  any,
  Error,
  { boardId: string }
> {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ boardId }) => {
      const client = getSyncFlowClient();
      const tx = await client.deleteBoardTx(boardId);
      const result = await signAndExecute({ transaction: tx });
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["boards"] });
    },
    onError: (error) => {
      console.error("Board deletion failed:", error);
    },
  });
}

export function useAddAdminMutation(): UseMutationResult<
  any,
  Error,
  { boardId: string; userAddress: string }
> {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ boardId, userAddress }) => {
      const client = getSyncFlowClient();
      const tx = await client.addAdminTx(boardId, userAddress);
      const result = await signAndExecute({ transaction: tx });
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
    },
  });
}

export function useRemoveAdminMutation(): UseMutationResult<
  any,
  Error,
  { boardId: string; userAddress: string }
> {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ boardId, userAddress }) => {
      const client = getSyncFlowClient();
      const tx = await client.removeAdminTx(boardId, userAddress);
      const result = await signAndExecute({ transaction: tx });
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
    },
  });
}

export function useAddContributorMutation(): UseMutationResult<
  any,
  Error,
  { boardId: string; userAddress: string }
> {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ boardId, userAddress }) => {
      const client = getSyncFlowClient();
      const tx = await client.addContributorTx(boardId, userAddress);
      const result = await signAndExecute({ transaction: tx });
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
    },
  });
}

export function useRemoveContributorMutation(): UseMutationResult<
  any,
  Error,
  { boardId: string; userAddress: string }
> {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ boardId, userAddress }) => {
      const client = getSyncFlowClient();
      const tx = await client.removeContributorTx(boardId, userAddress);
      const result = await signAndExecute({ transaction: tx });
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
    },
  });
}

// ============ TASK MUTATIONS ============

export function useCreateTaskMutation(): UseMutationResult<
  any,
  Error,
  {
    boardId: string;
    name: string;
    description: string;
    dueDate?: number;
  }
> {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ boardId, name, description, dueDate }) => {
      const client = getSyncFlowClient();
      const tx = await client.createTaskTx(
        boardId,
        name,
        description,
        dueDate || 0
      );
      const result = await signAndExecute({ transaction: tx });
      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["boardTasks", variables.boardId] });
    },
  });
}

export function useUpdateTaskMutation(): UseMutationResult<
  any,
  Error,
  {
    boardId: string;
    taskId: string;
    newName: string;
    newDescription: string;
    dueDate?: number;
  }
> {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ boardId, taskId, newName, newDescription, dueDate }) => {
      const client = getSyncFlowClient();
      const tx = await client.updateTaskTx(
        boardId,
        taskId,
        newName,
        newDescription,
        dueDate ?? 0
      );
      const result = await signAndExecute({ transaction: tx });
      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["task", variables.taskId] });
      queryClient.invalidateQueries({ queryKey: ["boardTasks", variables.boardId] });
    },
  });
}

export function useUpdateTaskStatusMutation(): UseMutationResult<
  any,
  Error,
  { boardId: string; taskId: string; newStatus: TaskStatus }
> {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ boardId, taskId, newStatus }) => {
      const client = getSyncFlowClient();
      const tx = await client.updateTaskStatusTx(boardId, taskId, newStatus);
      const result = await signAndExecute({ transaction: tx });
      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["task", variables.taskId] });
      queryClient.invalidateQueries({ queryKey: ["boardTasks", variables.boardId] });
    },
  });
}

export function useDeleteTaskMutation(): UseMutationResult<
  any,
  Error,
  { boardId: string; taskId: string }
> {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ boardId, taskId }) => {
      const client = getSyncFlowClient();
      const tx = await client.deleteTaskTx(boardId, taskId);
      const result = await signAndExecute({ transaction: tx });
      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["boardTasks", variables.boardId] });
    },
  });
}

// ============ SUBTASK MUTATIONS ============

export function useCreateSubtaskMutation(): UseMutationResult<
  any,
  Error,
  {
    boardId: string;
    taskId: string;
    name: string;
    description: string;
  }
> {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ boardId, taskId, name, description }) => {
      const client = getSyncFlowClient();
      const tx = await client.createSubtaskTx(boardId, taskId, name, description);
      const result = await signAndExecute({ transaction: tx });
      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["taskSubtasks", variables.taskId] });
    },
  });
}

export function useToggleSubtaskMutation(): UseMutationResult<
  any,
  Error,
  { boardId: string; taskId: string; subtaskId: string }
> {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ boardId, taskId, subtaskId }) => {
      const client = getSyncFlowClient();
      const tx = await client.toggleSubtaskTx(boardId, taskId, subtaskId);
      const result = await signAndExecute({ transaction: tx });
      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["taskSubtasks", variables.taskId] });
    },
  });
}
