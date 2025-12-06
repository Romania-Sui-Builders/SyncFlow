# SyncFlow TypeScript SDK

Complete TypeScript SDK for integrating SyncFlow smart contracts into your frontend dapp.

## 📦 Installation

```bash
npm install
```

## 🏗️ Project Structure

```
src/
├── types/              # TypeScript type definitions
├── config/             # Configuration and constants
├── client/             # SyncFlowClient - main query/transaction builder
├── hooks/              # React Query hooks
│   ├── useBoard.ts     # Board queries
│   ├── useTask.ts      # Task queries
│   ├── useSubtask.ts   # Subtask queries
│   └── useMutations.ts # Transaction mutations
├── utils/              # Utility functions and helpers
├── contexts/           # React context provider
├── services/           # Event listeners and services
└── index.ts            # Main entry point
```

## 🚀 Quick Start

### 1. Setup Environment Variables

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Update with your deployed contract details:

```env
REACT_APP_NETWORK=testnet
REACT_APP_PACKAGE_ID=0x1234...
```

### 2. Wrap Your App with Provider

```typescript
import { SyncFlowProvider } from "@/index";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/config";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SyncFlowProvider packageId="0x1234...">
        <YourComponents />
      </SyncFlowProvider>
    </QueryClientProvider>
  );
}
```

### 3. Use Hooks in Components

```typescript
import { useBoard, useBoardTasks, useUpdateTaskStatusMutation } from "@/index";
import { TaskStatus } from "@/types";

function BoardComponent({ boardId }: { boardId: string }) {
  const { data: board, isLoading } = useBoard(boardId);
  const { data: tasks } = useBoardTasks(boardId);
  const updateTaskStatus = useUpdateTaskStatusMutation();

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <h1>{board?.name}</h1>
      
      {tasks?.map((task) => (
        <div key={task.id}>
          <h3>{task.name}</h3>
          <button
            onClick={() =>
              updateTaskStatus.mutate({
                boardId,
                taskId: task.id,
                newStatus: TaskStatus.InProgress,
              })
            }
          >
            Start Task
          </button>
        </div>
      ))}
    </div>
  );
}
```

## 📚 API Reference

### Types

All types are fully typed and exported from the SDK:

```typescript
import {
  Board,
  Task,
  Subtask,
  TaskStatus,
  TaskStatusLabels,
  // ... and more
} from "@/index";
```

### Queries (React Hooks)

#### Board Queries

```typescript
const { data: board, isLoading, error } = useBoard(boardId);
const { data: tasks, isLoading } = useBoardTasks(boardId);
const { board, tasks, isLoading } = useBoardWithTasks(boardId);
```

#### Task Queries

```typescript
const { data: task } = useTask(taskId);
const { data: subtasks } = useTaskSubtasks(taskId);
const { task, subtasks, isLoading } = useTaskWithSubtasks(taskId);
```

#### Subtask Queries

```typescript
const { data: subtask } = useSubtask(subtaskId);
```

### Mutations (Write Operations)

All mutations return a `Transaction` object ready to be signed:

#### Board Operations

```typescript
const createBoard = useCreateBoardMutation();
const updateBoard = useUpdateBoardMutation();
const addAdmin = useAddAdminMutation();
const removeAdmin = useRemoveAdminMutation();
const addContributor = useAddContributorMutation();
const removeContributor = useRemoveContributorMutation();
```

#### Task Operations

```typescript
const createTask = useCreateTaskMutation();
const updateTask = useUpdateTaskMutation();
const updateTaskStatus = useUpdateTaskStatusMutation();
const addParticipant = useAddParticipantMutation();
const removeParticipant = useRemoveParticipantMutation();
const deleteTask = useDeleteTaskMutation();
```

#### Subtask Operations

```typescript
const createSubtask = useCreateSubtaskMutation();
const updateSubtask = useUpdateSubtaskMutation();
const toggleSubtaskStatus = useToggleSubtaskStatusMutation();
const deleteSubtask = useDeleteSubtaskMutation();
```

### Utilities

#### Formatters

```typescript
import {
  formatDate,
  formatDateTime,
  timeAgo,
  shortenAddress,
  getTaskStatusLabel,
} from "@/index";

const formatted = formatDate(Date.now()); // "Dec 6, 2025"
const relative = timeAgo(Date.now() - 3600000); // "1h ago"
const short = shortenAddress("0x1234567890..."); // "0x1234...7890"
const label = getTaskStatusLabel(TaskStatus.InProgress); // "In Progress"
```

#### Statistics

```typescript
import { calculateTaskStats, calculateSubtaskStats } from "@/index";

const stats = calculateTaskStats(tasks);
// { total: 10, todo: 3, inProgress: 2, review: 1, done: 4, completedPercentage: 40 }
```

#### Sorting & Filtering

```typescript
import { sortByName, filterByStatus, searchByName } from "@/index";

const sorted = sortByName(tasks);
const filtered = filterByStatus(tasks, TaskStatus.Done);
const searched = searchByName(tasks, "bug fix");
```

### Client

For advanced usage, you can use the client directly:

```typescript
import { SyncFlowClient } from "@/client/SyncFlowClient";

const client = new SyncFlowClient();

// Query
const board = await client.getBoard(boardId);
const tasks = await client.getBoardTasks(boardId);

// Build transactions
const tx = client.createBoardTx("My Board", "Description");
const tx = client.updateTaskStatusTx(boardId, taskId, TaskStatus.Done);
```

## 🔗 Transaction Flow

1. **Build Transaction** - Use mutation hook or client directly
2. **Sign Transaction** - Sign with wallet (wallet adapter)
3. **Execute Transaction** - Send to Sui network

Example:

```typescript
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";

function CreateBoard() {
  const createBoard = useCreateBoardMutation();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const handleCreate = async (name: string, description: string) => {
    // Step 1: Build transaction
    const tx = createBoard.data;
    
    // Step 2 & 3: Sign and execute
    signAndExecute(
      {
        transaction: tx,
      },
      {
        onSuccess: (result) => {
          console.log("Board created:", result.digest);
        },
      }
    );
  };

  return <button onClick={() => handleCreate("Board", "Desc")}>Create</button>;
}
```

## 📡 Event Listening

Listen to contract events:

```typescript
import { EventListenerService } from "@/services/eventListener";
import { useSyncFlowClient } from "@/index";

function useContractEvents() {
  const client = useSyncFlowClient();
  const suiClient = client.getSuiClient();

  const listenerService = new EventListenerService(suiClient);

  const unsubscribe = listenerService.subscribe("TaskStatusChanged", (event) => {
    console.log("Task status changed:", event);
  });

  return unsubscribe;
}
```

## 🧪 Testing

Run tests:

```bash
npm test
```

Build:

```bash
npm run build
```

Watch mode:

```bash
npm run dev
```

## 🛡️ Error Handling

```typescript
try {
  const board = await useBoard(boardId);
  if (board.isError) {
    console.error("Failed to load board:", board.error);
  }
} catch (error) {
  console.error("Error:", error);
}
```

## 📝 Configuration

### Network Support

- `devnet` - Development network
- `testnet` - Test network
- `mainnet` - Production network

Set in `.env`:

```env
REACT_APP_NETWORK=testnet
```

### Contract Package ID

After deploying your contracts:

```env
REACT_APP_PACKAGE_ID=0x1234...
```

## 🤝 Contributing

Contributions welcome! Make sure code is well-typed and follows the existing patterns.

## 📄 License

Part of the SyncFlow project.
