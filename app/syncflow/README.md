# SyncFlow - Decentralized Project Management dApp

A beautiful, fully-featured React UI for SyncFlow, a decentralized project management system built on the Sui blockchain.

## Features

✨ **Modern UI** - Beautiful dark/light theme with orange accents  
📊 **Project Management** - Create and manage boards with visual progress tracking  
✅ **Task Management** - Create tasks, update statuses, manage subtasks  
💬 **Real-time Chat** - Collaborate with team members in integrated chatroom  
🎯 **Status Tracking** - Track task progress through To Do → In Progress → In Review → Done  
🏆 **Team Collaboration** - Manage team members and roles  
⛓️ **Blockchain Integration** - Full Sui blockchain integration with wallet support  

## Quick Start

### Prerequisites

- Node.js 16+
- Sui wallet browser extension
- npm or pnpm

### Installation

```bash
cd app/syncflow
npm install
```

### Development

```bash
npm run dev
```

The app will start at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── common/              # Reusable UI components
│   │   ├── Badges.tsx       # Status badges, buttons, loaders
│   │   └── Modal.tsx        # Modal and form components
│   ├── layout/
│   │   └── Header.tsx       # Navigation header
│   └── pages/
│       ├── Dashboard.tsx    # Projects overview
│       ├── Workdesk.tsx     # Task management
│       └── Chatroom.tsx     # Chat interface
├── hooks/
│   ├── useBoard.ts          # Board queries
│   ├── useMutations.ts      # Transaction mutations
│   └── useTask.ts           # Task queries
├── types/
│   └── index.ts             # TypeScript definitions
├── styles/
│   └── index.css            # All styling (1200+ lines)
├── App.tsx                  # Main app component
└── main.tsx                 # App entry point
```

## Architecture

### Technology Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Sui SDK** (@mysten/sui, @mysten/dapp-kit) - Blockchain integration
- **React Query** (@tanstack/react-query) - Server state management
- **Radix UI** (@radix-ui) - UI component library

### State Management

- **React Query** - Server state (boards, tasks, blockchain data)
- **React Hooks** - UI state (active tab, modals, theme)
- **Wallet Context** - Account and transaction signing

## Pages Overview

### 1. Dashboard
- Grid view of all projects
- Create new project button
- Animated progress bars (water level effect)
- Quick project access

### 2. Workdesk  
- Task board for selected project
- Grid/list view toggle
- Task creation and editing
- Status management
- Subtask support
- Progress visualization
- Task statistics

### 3. Chatroom
- Real-time messaging
- Message history
- User identification
- Auto-scroll to latest messages

## Styling

### Colors
- **Primary**: #FF8C00 (Orange)
- **Secondary**: #1E2A38 (Dark Blue)
- **Success**: #4CAF50 (Green)
- **Warning**: #FF9800 (Orange)
- **Danger**: #F44336 (Red)

### Theme Support
- Dark mode (default)
- Light mode
- Toggle button in bottom-right corner

### Responsive
- Desktop: 1400px+
- Tablet: 768px - 1200px
- Mobile: < 768px

## Integration with Blockchain

### Current Status
The app uses **mock data** for development. This allows you to:
- Test UI/UX without blockchain setup
- Develop features independently
- Preview the complete application

### Connecting to Real Blockchain

See [SDK_MIGRATION.md](./SDK_MIGRATION.md) for detailed instructions on connecting the TypeScript SDK.

Quick overview:
1. Install TypeScript SDK as dependency
2. Replace mock queries with SDK calls
3. Connect wallet for transaction signing
4. Deploy transactions

## Available Scripts

```bash
# Development server with hot reload
npm run dev

# Type check and build
npm run build

# Check for lint errors
npm run lint

# Preview production build
npm run preview
```

## Key Components

### Header Component
```tsx
<Header
  activeTab={activeTab}
  onTabChange={setActiveTab}
  onNotificationClick={handleNotifications}
  onChatClick={handleChat}
  notificationCount={3}
/>
```

### Dashboard Component
```tsx
<Dashboard
  boards={boards}
  isLoading={isLoading}
  error={error}
  onSelectBoard={handleSelectBoard}
/>
```

### Workdesk Component
```tsx
<Workdesk
  selectedBoardId={boardId}
  onBackToDashboard={handleBack}
/>
```

### Modal Component
```tsx
<Modal
  isOpen={isOpen}
  title="Create New Task"
  onClose={closeModal}
  footer={<button>Save</button>}
>
  <FormInput label="Task Name" ... />
</Modal>
```

## Customization

### Change Colors
Edit `src/styles/index.css` CSS variables:
```css
:root {
    --primary-color: #YOUR_COLOR;
    --secondary-color: #YOUR_COLOR;
    /* ... */
}
```

### Add New Pages
1. Create component in `src/components/pages/`
2. Add to tab navigation in `App.tsx`
3. Update Header.tsx tabs list

### Extend Functionality
- Add more mutations in `hooks/useMutations.ts`
- Add queries in `hooks/useBoard.ts` or `hooks/useTask.ts`
- Create new components in `src/components/`

## Documentation

- [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) - Complete integration overview
- [SDK_MIGRATION.md](./SDK_MIGRATION.md) - How to connect the TypeScript SDK
- [../../typescript/README.md](../../typescript/README.md) - TypeScript SDK docs

## Wallet Setup

1. Install [Sui Wallet](https://chrome.google.com/webstore) extension
2. Create or import account
3. Switch to **Testnet** network
4. Get testnet SUI from [faucet](https://docs.sui.io/guides/developer/getting-setup/getting-gas-testnet)

## Configuration

Network configuration in `src/networkConfig.ts`:
```typescript
export const networkConfig = {
  testnet: {
    url: 'https://fullnode.testnet.sui.io:443',
  },
  // ... other networks
};
```

## Performance

The application is optimized for:
- Fast page loads (Vite)
- Efficient re-renders (React.memo, useCallback)
- Query caching (React Query)
- CSS animations (GPU accelerated)

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Create a feature branch
2. Make changes
3. Run `npm run build` to check types
4. Run `npm run lint` to check style
5. Submit pull request

## License

Part of the SyncFlow project - Decentralized Project Management on Sui

## Support

For issues or questions:
1. Check [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)
2. Review [SDK_MIGRATION.md](./SDK_MIGRATION.md)
3. Check existing GitHub issues
4. Create a new issue with details

---

**Ready to build decentralized projects?** 🚀


To start your dApp in development mode run

```bash
pnpm dev
```

## Building

To build your app for deployment you can run

```bash
pnpm build
```
