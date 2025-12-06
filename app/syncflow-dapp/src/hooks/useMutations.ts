// Mutation hooks - Connected to SyncFlow SDK
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { SyncFlowClient } from "../../../../typescript/src/client/SyncFlowClient";

export function useCreateBoardMutation() {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const account = useCurrentAccount();
  const client = new SyncFlowClient();
  
  return useMutation({
    mutationFn: async (params: { name: string; description: string }) => {
      if (!account) throw new Error("Wallet not connected");
      
      console.log("Creating board:", params);
      const tx = client.createBoardTx(params.name, params.description);
      console.log("Transaction created, signing...");
      
      const result = await signAndExecute({
        transaction: tx,
      });
      
      console.log("Board created successfully:", result);
      return result;
    },
    onSuccess: () => {
      console.log("Invalidating boards query");
      queryClient.invalidateQueries({ queryKey: ["boards"] });
    },
    onError: (error) => {
      console.error("Failed to create board:", error);
    },
  });
}

export function useCreateTaskMutation() {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const account = useCurrentAccount();
  const client = new SyncFlowClient();
  
  return useMutation({
    mutationFn: async (params: { 
      boardId: string; 
      name: string; 
      description: string; 
      dueDate: number;
    }) => {
      if (!account) throw new Error("Wallet not connected");
      
      console.log("Creating task:", params);
      const tx = client.createTaskTx(
        params.boardId,
        params.name,
        params.description,
        params.dueDate
      );
      console.log("Transaction created, signing...");
      
      const result = await signAndExecute({
        transaction: tx,
      });
      
      console.log("Task created successfully:", result);
      return result;
    },
    onSuccess: () => {
      console.log("Invalidating tasks query");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["boardTasks"] });
    },
    onError: (error) => {
      console.error("Failed to create task:", error);
    },
  });
}

export function useUpdateTaskStatusMutation() {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const account = useCurrentAccount();
  const client = new SyncFlowClient();
  
  return useMutation({
    mutationFn: async (params: { 
      boardId: string; 
      taskId: string; 
      newStatus: number;
    }) => {
      if (!account) throw new Error("Wallet not connected");
      
      console.log("Updating task status:", params);
      const tx = client.updateTaskStatusTx(
        params.boardId,
        params.taskId,
        params.newStatus
      );
      console.log("Transaction created, signing...");
      
      const result = await signAndExecute({
        transaction: tx,
      });
      
      console.log("Task status updated successfully:", result);
      return result;
    },
    onSuccess: () => {
      console.log("Invalidating tasks query");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["boardTasks"] });
    },
    onError: (error) => {
      console.error("Failed to update task status:", error);
    },
  });
}
