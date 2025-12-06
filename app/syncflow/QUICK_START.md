# 🚀 Quick Start Guide - SyncFlow React dApp

## Get Running in 5 Minutes

### Step 1: Install & Start (2 min)
```bash
cd app/syncflow
npm install
npm run dev
```

Your app is now running at `http://localhost:5173`

### Step 2: Connect Wallet (1 min)
1. Click **"Connect Wallet"** button
2. Select **Sui Testnet** in wallet extension
3. Approve the connection

### Step 3: Explore (2 min)

#### Dashboard Tab
- See 2 sample projects
- Click **"+"** to create a new project
- Fill in name and description

#### Workdesk Tab
- Select a project from dashboard
- Create tasks with due dates
- Update task statuses
- Add subtasks
- Watch progress bar update

#### Chatroom Tab
- Type and send messages
- See conversation history
- Messages appear with timestamps

#### Theme Toggle
- Click sun/moon button (bottom-right)
- Switch between dark and light modes

---

## What's Inside

### 📁 Project Structure
```
app/syncflow/
├── src/components/     # React components
├── src/hooks/          # Data fetching and mutations
├── src/types/          # TypeScript types
├── src/styles/         # All CSS (1200+ lines)
└── README.md           # Full documentation
```

### 🎨 Features
- Project board management
- Task creation and tracking
- Subtask management
- Real-time chat
- Dark/light theme
- Responsive design
- Wallet integration

### 🔌 Current Status
- ✅ UI fully functional
- ✅ Using mock data for development
- ⏳ Ready for blockchain integration

---

## Connect to Blockchain

### Option A: Quick Integration (15 minutes)
```bash
# 1. Install SDK in syncflow
npm install ../../typescript

# 2. Update one hook file with real calls
# Edit src/hooks/useBoard.ts

# 3. Replace mock with SDK
import { SyncFlowClient } from '../../typescript/src/client/SyncFlowClient';

const client = new SyncFlowClient();

export function useBoards() {
  return useQuery({
    queryKey: ['boards'],
    queryFn: () => client.getAllBoards(), // Real call instead of mock
  });
}
```

### Option B: Detailed Integration
Follow the complete guide: [SDK_MIGRATION.md](./SDK_MIGRATION.md)

---

## Key Files to Know

| File | Purpose |
|------|---------|
| `src/App.tsx` | Main app component |
| `src/components/pages/Dashboard.tsx` | Projects view |
| `src/components/pages/Workdesk.tsx` | Tasks view |
| `src/components/pages/Chatroom.tsx` | Chat view |
| `src/hooks/useBoard.ts` | Board queries (INTEGRATE HERE) |
| `src/hooks/useMutations.ts` | Create/update operations (INTEGRATE HERE) |
| `src/styles/index.css` | All styling |

---

## Available Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Check for errors
npm run lint

# Preview production build
npm run preview
```

---

## Common Tasks

### ✏️ Edit Colors
Edit `src/styles/index.css`:
```css
:root {
    --primary-color: #FF8C00;      /* Orange */
    --secondary-color: #1E2A38;    /* Dark Blue */
    --success-color: #4CAF50;      /* Green */
}
```

### 🎨 Change Theme
Current theme is dark by default. Light theme available via toggle button.

### ➕ Add New Page
1. Create component in `src/components/pages/NewPage.tsx`
2. Add tab in `Header.tsx`
3. Import in `App.tsx`
4. Add tab content section

### 🔗 Add Wallet Feature
```tsx
import { useCurrentAccount } from '@mysten/dapp-kit';

const currentAccount = useCurrentAccount();
console.log('Connected address:', currentAccount?.address);
```

---

## Troubleshooting

### "Module not found" Error
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Wallet not connecting
- Check Sui wallet extension is installed
- Ensure you're on **Testnet** network
- Try refreshing the page

### Styles not loading
- Hard refresh browser (Ctrl+Shift+R)
- Check CSS file is in `src/styles/index.css`
- Verify import in `main.tsx`

### Build errors
```bash
npm run build  # Shows all errors
npm run lint   # Check code style
```

---

## Next Steps

1. **Explore the Code**: Check out each component
2. **Read Docs**: See [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)
3. **Connect SDK**: Follow [SDK_MIGRATION.md](./SDK_MIGRATION.md)
4. **Deploy**: Build and deploy to web

---

## Mock Data Info

The app includes sample data for testing:

**Projects:**
- SyncFlow MVP (3 tasks)
- UI Development (2 tasks)

**Tasks:**
- Smart Contract Development ✅ (Done)
- TypeScript SDK ⏳ (In Progress)
- React UI ⏳ (In Progress)

**Subtasks:**
- Task breakdown items with completion status

You can create new projects and tasks in the UI!

---

## Need Help?

1. **Installation Issues**: Check Node.js version (16+)
2. **Wallet Issues**: Review Sui docs
3. **Code Questions**: Check component comments
4. **Integration**: Read SDK_MIGRATION.md

---

## Performance Tips

- Browser DevTools (F12) shows React Query cache
- Check Network tab for API calls (will be empty with mock data)
- Try grid/list view toggle for performance comparison

---

**Ready to build? Start with `npm run dev`! 🎉**

For full documentation, see [README.md](./README.md)
