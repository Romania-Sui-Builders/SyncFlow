/**
 * React Hooks for Board Operations
 * Queries and mutations for boards
 */

import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { getSyncFlowClient } from "../client/SyncFlowClient";
import { Board, Task } from "../types/index";

const BOARD_QUERY_KEY = "board";
const BOARD_TASKS_QUERY_KEY = "boardTasks";
const BOARDS_QUERY_KEY = "boards";

export function useBoards(): UseQueryResult<Board[], Error> {
  const currentAccount = useCurrentAccount();

  return useQuery<Board[], Error>({
    queryKey: [BOARDS_QUERY_KEY, currentAccount?.address],
    queryFn: async () => {
      if (!currentAccount?.address) {
        console.log("No current account, returning empty boards");
        return [];
      }

      console.log("Fetching boards for account:", currentAccount.address);
      const client = getSyncFlowClient();
      const boards = await client.getBoardsByOwner(currentAccount.address);
      console.log("Boards fetched:", boards);
      return boards;
    },
    enabled: !!currentAccount?.address,
    staleTime: 30000,
  });
}

export function useBoard(boardId: string | null | undefined): UseQueryResult<Board | null, Error> {
  return useQuery<Board | null, Error>({
    queryKey: [BOARD_QUERY_KEY, boardId],
    queryFn: async () => {
      if (!boardId) return null;
      const client = getSyncFlowClient();
      return client.getBoard(boardId);
    },
    enabled: !!boardId,
    staleTime: 30000,
  });
}

export function useBoardTasks(
  boardId: string | null | undefined
): UseQueryResult<Task[], Error> {
  return useQuery<Task[], Error>({
    queryKey: [BOARD_TASKS_QUERY_KEY, boardId],
    queryFn: async () => {
      if (!boardId) return [];
      const client = getSyncFlowClient();
      return client.getBoardTasks(boardId);
    },
    enabled: !!boardId,
    staleTime: 30000,
  });
}

export function useBoardWithTasks(
  boardId: string | null | undefined
): {
  board: Board | null | undefined;
  tasks: Task[];
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
} {
  const boardQuery = useBoard(boardId);
  const tasksQuery = useBoardTasks(boardId);

  return {
    board: boardQuery.data,
    tasks: tasksQuery.data || [],
    isLoading: boardQuery.isLoading || tasksQuery.isLoading,
    isError: boardQuery.isError || tasksQuery.isError,
    error: boardQuery.error || tasksQuery.error,
  };
}
