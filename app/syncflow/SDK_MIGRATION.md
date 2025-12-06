# Migration Guide: Connecting Real SDK to UI

This guide explains how to replace the mock data in the UI with real blockchain calls using the TypeScript SDK.

## Step 1: Link TypeScript SDK to React App

### Option A: NPM Workspaces (Recommended)

Update `package.json` in `app/syncflow/`:

```json
{
  "dependencies": {
    "@syncflow/sdk": "workspace:*",
    "@mysten/dapp-kit": "0.19.11",
    "@mysten/sui": "1.45.2",
    "@tanstack/react-query": "^5.87.1",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  }
}
```

Then run from the project root:
```bash
npm install
```

### Option B: Manual Link

```bash
cd app/syncflow
npm link ../../typescript
```

## Step 2: Update Hooks with Real SDK Calls

### Update `hooks/useBoard.ts`

```typescript
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { SyncFlowClient } from "@syncflow/sdk/client/SyncFlowClient";
import { Board, Task } from "../types/index";

const client = new SyncFlowClient();
const BOARD_QUERY_KEY = "board";
const BOARD_TASKS_QUERY_KEY = "boardTasks";
const BOARDS_QUERY_KEY = "boards";

export function useBoards(): UseQueryResult<Board[], Error> {
  return useQuery<Board[], Error>({
    queryKey: [BOARDS_QUERY_KEY],
    queryFn: async () => {
      // TODO: Implement getAllBoards() in SyncFlowClient if not already present
      // For now, you can filter from other queries or implement:
      return []; // SDK should provide this method
    },
    staleTime: 30000,
  });
}

export function useBoard(boardId: string | null | undefined): UseQueryResult<Board | null, Error> {
  return useQuery<Board | null, Error>({
    queryKey: [BOARD_QUERY_KEY, boardId],
    queryFn: async () => {
      if (!boardId) return null;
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
```

### Update `hooks/useMutations.ts`

```typescript
import { useMutation, UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { useSigner } from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";
import { SyncFlowClient } from "@syncflow/sdk/client/SyncFlowClient";
import { TaskStatus } from "../types/index";

const client = new SyncFlowClient();

export function useCreateBoardMutation(): UseMutationResult<
  void,
  Error,
  { name: string; description: string }
> {
  const queryClient = useQueryClient();
  const signer = useSigner();

  return useMutation({
    mutationFn: async ({ name, description }) => {
      const tx = await client.createBoardTx(name, description);
      // Sign and execute transaction
      const result = await signer.signAndExecuteTransaction({ transaction: tx });
      console.log("Board created:", result);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["boards"] });
    },
  });
}

export function useUpdateBoardMutation(): UseMutationResult<
  void,
  Error,
  { boardId: string; newName: string; newDescription: string }
> {
  const queryClient = useQueryClient();
  const signer = useSigner();

  return useMutation({
    mutationFn: async ({ boardId, newName, newDescription }) => {
      const tx = await client.updateBoardTx(boardId, newName, newDescription);
      const result = await signer.signAndExecuteTransaction({ transaction: tx });
      console.log("Board updated:", result);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
    },
  });
}

export function useCreateTaskMutation(): UseMutationResult<
  void,
  Error,
  {
    boardId: string;
    name: string;
    description: string;
    dueDate?: number;
  }
> {
  const queryClient = useQueryClient();
  const signer = useSigner();

  return useMutation({
    mutationFn: async ({ boardId, name, description, dueDate }) => {
      const tx = await client.createTaskTx(
        boardId,
        name,
        description,
        dueDate || 0
      );
      const result = await signer.signAndExecuteTransaction({ transaction: tx });
      console.log("Task created:", result);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["boardTasks"] });
    },
  });
}

export function useUpdateTaskStatusMutation(): UseMutationResult<
  void,
  Error,
  { boardId: string; taskId: string; newStatus: TaskStatus }
> {
  const queryClient = useQueryClient();
  const signer = useSigner();

  return useMutation({
    mutationFn: async ({ boardId, taskId, newStatus }) => {
      const tx = await client.updateTaskStatusTx(boardId, taskId, newStatus);
      const result = await signer.signAndExecuteTransaction({ transaction: tx });
      console.log("Task status updated:", result);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task"] });
    },
  });
}

export function useCreateSubtaskMutation(): UseMutationResult<
  void,
  Error,
  {
    boardId: string;
    taskId: string;
    name: string;
    description: string;
  }
> {
  const queryClient = useQueryClient();
  const signer = useSigner();

  return useMutation({
    mutationFn: async ({ boardId, taskId, name, description }) => {
      const tx = await client.createSubtaskTx(
        boardId,
        taskId,
        name,
        description
      );
      const result = await signer.signAndExecuteTransaction({ transaction: tx });
      console.log("Subtask created:", result);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["taskSubtasks"] });
    },
  });
}

export function useToggleSubtaskMutation(): UseMutationResult<
  void,
  Error,
  { boardId: string; taskId: string; subtaskId: string }
> {
  const queryClient = useQueryClient();
  const signer = useSigner();

  return useMutation({
    mutationFn: async ({ boardId, taskId, subtaskId }) => {
      const tx = await client.toggleSubtaskTx(boardId, taskId, subtaskId);
      const result = await signer.signAndExecuteTransaction({ transaction: tx });
      console.log("Subtask toggled:", result);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["taskSubtasks"] });
    },
  });
}
```

## Step 3: Update TypeScript Types

If your SDK types differ, update `types/index.ts` to match the SDK:

```typescript
// Import from SDK if available
import {
  Board as SDKBoard,
  Task as SDKTask,
  Subtask as SDKSubtask,
} from "@syncflow/sdk/types";

// Re-export or adapt
export type Board = SDKBoard;
export type Task = SDKTask;
export type Subtask = SDKSubtask;
```

## Step 4: Add SDK Configuration

Create `config/sdk.ts`:

```typescript
import { DEFAULT_SYNCFLOW_CONFIG } from "@syncflow/sdk/config";

export const syncFlowConfig = DEFAULT_SYNCFLOW_CONFIG;
```

Update `main.tsx` to provide config:

```typescript
// ... existing imports
import { syncFlowConfig } from "./config/sdk";

// ... existing code

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Theme appearance="dark">
      <QueryClientProvider client={queryClient}>
        <SuiClientProvider networks={networkConfig} defaultNetwork="testnet">
          <WalletProvider autoConnect>
            <App />
          </WalletProvider>
        </SuiClientProvider>
      </QueryClientProvider>
    </Theme>
  </React.StrictMode>,
);
```

## Step 5: Handle Transaction Signing

Update `App.tsx` to properly handle wallet signing:

```typescript
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";

export const App = () => {
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();
  
  // ... rest of component
  
  // The mutations will use this via useSigner hook
};
```

## Step 6: Update Error Handling

Add proper error handling to mutations:

```typescript
export function useCreateBoardMutation(): UseMutationResult<
  void,
  Error,
  { name: string; description: string }
> {
  const queryClient = useQueryClient();
  const signer = useSigner();

  return useMutation({
    mutationFn: async ({ name, description }) => {
      try {
        const tx = await client.createBoardTx(name, description);
        const result = await signer.signAndExecuteTransaction({ transaction: tx });
        return result;
      } catch (error) {
        if (error instanceof Error) {
          throw new Error(`Failed to create board: ${error.message}`);
        }
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["boards"] });
    },
    onError: (error) => {
      console.error("Board creation failed:", error);
      // Show toast notification to user
    },
  });
}
```

## Step 7: Add Event Listeners (Optional)

If your SDK has event listeners, update `services/eventListener.ts`:

```typescript
import { SyncFlowClient } from "@syncflow/sdk/client/SyncFlowClient";

const client = new SyncFlowClient();

export function setupEventListeners() {
  // Subscribe to board events
  client.onBoardCreated((board) => {
    console.log("Board created on-chain:", board);
    // Update local cache
  });

  client.onTaskCreated((task) => {
    console.log("Task created on-chain:", task);
  });

  // ... other event listeners
}
```

## Step 8: Test the Integration

1. **Start dev server:**
```bash
npm run dev
```

2. **Connect wallet** - Use Sui testnet wallet

3. **Test create board:**
- Click "+" on dashboard
- Fill form and submit
- Check wallet popup for signing
- Verify transaction on-chain

4. **Test task operations:**
- Select a board
- Create a task
- Update task status
- Create subtasks

## Troubleshooting

### "SDK not found" Error
```bash
# Verify SDK installation
ls ../../typescript/src

# Re-link if using manual link
npm link ../../typescript

# Or ensure package.json points correctly
```

### Transaction Signing Fails
- Ensure wallet is connected
- Check network is set to testnet
- Verify user has SUI for gas fees

### Types Don't Match
- Run `npm run build` to check errors
- Compare type definitions in both projects
- Use `Pick<T, K>` to adapt types if needed

### State Not Updating
- Check React Query cache keys match
- Verify `onSuccess` invalidateQueries is called
- Check browser DevTools Network tab for API calls

## Next Steps

1. Implement missing methods in SyncFlowClient if needed
2. Add WebSocket support for real-time updates
3. Implement message persistence for chat
4. Add analytics and monitoring
5. Deploy to production network
