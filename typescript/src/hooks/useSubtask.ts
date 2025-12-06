/**
 * React Hooks for Subtask Operations
 * Queries for subtasks
 */

import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { SyncFlowClient } from "../client/SyncFlowClient";
import { Subtask } from "../types/index";

const client = new SyncFlowClient();
const SUBTASK_QUERY_KEY = "subtask";

export function useSubtask(
  subtaskId: string | null | undefined
): UseQueryResult<Subtask | null, Error> {
  return useQuery<Subtask | null, Error>({
    queryKey: [SUBTASK_QUERY_KEY, subtaskId],
    queryFn: async () => {
      if (!subtaskId) return null;
      return client.getSubtask(subtaskId);
    },
    enabled: !!subtaskId,
    staleTime: 30000,
  });
}
