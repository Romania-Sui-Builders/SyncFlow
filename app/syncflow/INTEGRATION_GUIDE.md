# SyncFlow dApp - Integration Guide

## Overview

This is a fully functional React UI for the SyncFlow decentralized project management system. The UI is built with React, TypeScript, and integrates with the Sui blockchain through the TypeScript SDK.

## Architecture

### Project Structure

```
src/
├── components/
│   ├── common/          # Reusable components
│   │   ├── Badges.tsx   # Status badges, buttons, loading states
│   │   └── Modal.tsx    # Modal and form components
│   ├── layout/
│   │   └── Header.tsx   # Header and navigation
│   └── pages/
│       ├── Dashboard.tsx # Projects overview
│       ├── Workdesk.tsx  # Task management
│       └── Chatroom.tsx  # Chat interface
├── hooks/
│   ├── useBoard.ts      # Board queries
│   ├── useMutations.ts  # Transaction mutations
│   └── useTask.ts       # Task queries
├── types/
│   └── index.ts         # TypeScript type definitions
├── styles/
│   └── index.css        # All styling
└── App.tsx              # Main application component
```

## Features

### 1. Dashboard Tab
- View all projects/boards
- Create new boards
- See project progress with animated water level indicator
- Quick project selection

### 2. Workdesk Tab
- Task management system
- Grid and list view options
- Create tasks with due dates
- Update task status (To Do → In Progress → In Review → Done)
- Create and manage subtasks
- Visual progress tracking
- Task summary statistics

### 3. Chatroom Tab
- Real-time chat interface
- Message history
- Sender identification
- Timestamps for all messages

## Integration with TypeScript SDK

The UI is designed to work with the TypeScript SDK located in `../../typescript/src/`. 

### Current Mock Implementation

For development and testing, the application uses mock data in:
- `hooks/useBoard.ts` - Board and task queries
- `hooks/useMutations.ts` - Transaction builders
- `hooks/useTask.ts` - Task and subtask queries

### How to Integrate with Real SDK

1. **Import the SDK:**
```typescript
// Update this in each hook file
import { SyncFlowClient } from '../../../typescript/src/client/SyncFlowClient';
import { useBoard as sdkUseBoard } from '../../../typescript/src/hooks/useBoard';
```

2. **Replace Mock Queries:**
Replace the mock data in `useBoard.ts`:
```typescript
export function useBoards(): UseQueryResult<Board[], Error> {
  return useQuery<Board[], Error>({
    queryKey: [BOARDS_QUERY_KEY],
    queryFn: async () => {
      const client = new SyncFlowClient();
      return client.getAllBoards(); // Use actual SDK method
    },
    staleTime: 30000,
  });
}
```

3. **Replace Mutations:**
Update `useMutations.ts` to use actual SDK transaction builders:
```typescript
const client = new SyncFlowClient();

export function useCreateBoardMutation() {
  return useMutation({
    mutationFn: async ({ name, description }) => {
      return client.createBoardTx(name, description);
    },
  });
}
```

4. **Connect Wallet Transactions:**
In `App.tsx`, sign and execute transactions:
```typescript
import { useSigner } from '@mysten/dapp-kit';

const { mutateAsync: executeTx } = createBoardMutation;
const signer = useSigner();

const handleSignAndExecute = async () => {
  const tx = await executeTx({ name: "Project", description: "..." });
  // Sign and execute the transaction
  const result = await signer.signAndExecuteTransaction({ transaction: tx });
};
```

## Styling

### Color Scheme

The application uses a customizable color palette defined in `styles/index.css`:

- **Primary**: Orange (#FF8C00)
- **Secondary**: Dark Blue (#1E2A38)
- **Success**: Green (#4CAF50)
- **Warning**: Orange (#FF9800)
- **Danger**: Red (#F44336)
- **Info**: Blue (#2196F3)

### Dark Mode

The application supports both dark and light modes:
- Dark mode is enabled by default
- Click the theme toggle button (bottom right) to switch themes
- Styles update automatically with CSS variables

### Responsive Design

The UI is responsive and works on:
- Desktop (1400px+)
- Tablet (768px - 1200px)
- Mobile (< 768px)

## Running the Application

1. **Install Dependencies:**
```bash
cd app/syncflow
npm install
```

2. **Start Development Server:**
```bash
npm run dev
```

3. **Build for Production:**
```bash
npm run build
```

4. **Preview Build:**
```bash
npm run preview
```

## Key Components

### Header Component (`Header.tsx`)
- Displays SyncFlow logo
- Tab navigation (Dashboard, Workdesk, Chatroom)
- Notification bell with count
- Chat icon
- User account section with wallet address

### Dashboard Component (`Dashboard.tsx`)
- Grid of project cards
- Create new project button (plus icon)
- Animated water level showing completion percentage
- Project selection leads to Workdesk

### Workdesk Component (`Workdesk.tsx`)
- Project header with back button
- Statistics panel with:
  - Tasks summary
  - Completion progress (water tank visualization)
  - Status breakdown
  - Quick action buttons
- Task board with grid/list view toggle
- Task creation modal
- Subtask management

### Chatroom Component (`Chatroom.tsx`)
- Message history display
- Sent vs received message styling
- Message input area
- Auto-scroll to latest messages
- User identification

### Modal Component (`Modal.tsx`)
Reusable modal with:
- Header with close button
- Body for content
- Footer for actions
- Form input components with validation support

## State Management

The application uses:
- **React Query** for server state (boards, tasks, messages)
- **React Hooks** (useState) for UI state (active tab, modals, view mode)
- **Wallet Context** from @mysten/dapp-kit for account connection

## Type Definitions

Key types are defined in `types/index.ts`:

```typescript
export interface Board {
  id: string;
  name: string;
  description: string;
  owner: string;
  taskIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Task {
  id: string;
  boardId: string;
  name: string;
  description: string;
  status: TaskStatus;
  participants: string[];
  createdBy: string;
  dueDate: number;
  subtasks: string[];
}

export enum TaskStatus {
  Todo = 0,
  InProgress = 1,
  Review = 2,
  Done = 3,
}
```

## Future Enhancements

1. **Real-time Updates**: Integrate WebSocket for live message and task updates
2. **File Uploads**: Add file attachment capability
3. **Advanced Filtering**: Task filtering by assignee, due date, priority
4. **User Management**: Add member roles and permissions UI
5. **Notifications**: Toast notifications for events
6. **Search**: Global search across projects and tasks
7. **Analytics**: Dashboard with project metrics
8. **Mobile App**: React Native version

## Troubleshooting

### Components Not Showing
- Ensure all CSS imports are loaded in `main.tsx`
- Check that FontAwesome CDN is accessible
- Verify wallet is connected

### Type Errors
- Run `npm run build` to check TypeScript errors
- Ensure all SDK types are properly imported
- Check that hook return types match expectations

### Styling Issues
- Clear browser cache (Ctrl+Shift+Del)
- Check CSS variable definitions in `styles/index.css`
- Verify dark-mode class is applied to body element

## License

This project is part of SyncFlow, a decentralized project management system on Sui.
