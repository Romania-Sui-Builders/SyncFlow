# SyncFlow - Decentralized Board & Task Coordination System

A comprehensive Sui Move smart-contract system for on-chain board and task management with role-based access control.

## 🎯 Overview

SyncFlow is a decentralized project management system built on the Sui blockchain. It provides a complete solution for managing boards, tasks, and subtasks with sophisticated permission controls.

## 🏗️ Architecture

### Modules

- **`board.move`** - Board storage, roles, and metadata management
- **`task.move`** - Tasks, subtasks, and participant logic
- **`models.move`** - Shared data structures and constants
- **`permissions.move`** - Permission verification helpers

### Key Features

✅ Role-based access control (Admin & Contributor roles)  
✅ Board creation and management  
✅ Task lifecycle management (ToDo → InProgress → Review → Done)  
✅ Subtask support  
✅ Participant management  
✅ Event emission for all major actions  
✅ Comprehensive test suite  

## 🔐 Roles & Permissions

### Admin Role
- Board creator is automatically an admin
- Can add/remove other admins
- Can add/remove contributors
- Can create, edit, and **delete** tasks
- Can create, edit, and **delete** subtasks
- Can update board metadata
- Can manage participants

### Contributor Role
- Can create tasks
- Can edit tasks
- Can update task status
- Can create and edit subtasks
- Can manage participants
- **Cannot** delete tasks or subtasks
- **Cannot** manage board members
- **Cannot** change board metadata

## 📦 Data Structures

### Board
```move
struct Board has key {
    id: UID,
    name: String,
    description: String,
    owner: address,
    admins: Table<address, bool>,
    contributors: Table<address, bool>,
    task_ids: vector<ID>,
    created_at: u64,
    updated_at: u64,
}
```

### Task
```move
struct Task has key {
    id: UID,
    board_id: ID,
    name: String,
    description: String,
    status: u8,               // 0=ToDo, 1=InProgress, 2=Review, 3=Done
    participants: vector<address>,
    created_by: address,
    due_date: u64,
    created_at: u64,
    updated_at: u64,
    subtasks: vector<ID>,
}
```

### Subtask
```move
struct Subtask has key {
    id: UID,
    task_id: ID,
    name: String,
    description: String,
    completed: bool,
}
```

## 🚀 Usage

### Building the Project
```bash
cd move/syncflow
sui move build
```

### Running Tests
```bash
sui move test
```

### Board Operations

#### Create Board
```move
board::create_board(name, description, clock, ctx)
```

#### Update Board (Admin only)
```move
board::update_board(board, new_name, new_description, clock, ctx)
```

#### Manage Admins (Admin only)
```move
board::add_admin(board, user_address, clock, ctx)
board::remove_admin(board, user_address, clock, ctx)
```

#### Manage Contributors (Admin only)
```move
board::add_contributor(board, user_address, clock, ctx)
board::remove_contributor(board, user_address, clock, ctx)
```

### Task Operations

#### Create Task (Admin or Contributor)
```move
task::create_task(board, name, description, due_date, clock, ctx)
```

#### Update Task (Admin or Contributor)
```move
task::update_task(board, task, name, description, due_date, clock, ctx)
task::update_task_status(board, task, new_status, clock, ctx)
```

#### Delete Task (Admin only)
```move
task::delete_task(board, task, clock, ctx)
```

#### Manage Participants (Admin or Contributor)
```move
task::add_participant(board, task, user_address, clock, ctx)
task::remove_participant(board, task, user_address, clock, ctx)
```

### Subtask Operations

#### Create Subtask (Admin or Contributor)
```move
task::create_subtask(board, task, name, description, clock, ctx)
```

#### Update Subtask (Admin or Contributor)
```move
task::update_subtask(board, subtask, name, description, clock, ctx)
task::toggle_subtask_status(board, subtask, clock, ctx)
```

#### Delete Subtask (Admin only)
```move
task::delete_subtask(board, task, subtask, clock, ctx)
```

## 📊 Task Status Values

- `0` - ToDo
- `1` - InProgress
- `2` - Review
- `3` - Done

## 🧪 Test Coverage

### Board Tests (`board_tests.move`)
- ✅ Board creation
- ✅ Board updates
- ✅ Admin management
- ✅ Contributor management
- ✅ Permission enforcement
- ✅ Owner protection (owner cannot be removed as admin)
- ✅ Multiple admins and contributors

### Task Tests (`task_tests.move`)
- ✅ Task creation by admin
- ✅ Task creation by contributor
- ✅ Task updates
- ✅ Status transitions
- ✅ Task deletion (admin only)
- ✅ Participant management
- ✅ Subtask lifecycle
- ✅ Subtask status toggling
- ✅ Subtask deletion (admin only)
- ✅ Permission enforcement
- ✅ Complete task lifecycle (ToDo → InProgress → Review → Done)

## 🔥 Events

The system emits events for all major operations:

### Board Events
- `BoardCreated`
- `BoardUpdated`
- `AdminAdded` / `AdminRemoved`
- `ContributorAdded` / `ContributorRemoved`
- `TaskRegistered` / `TaskRemoved`

### Task Events
- `TaskCreated`
- `TaskUpdated`
- `TaskStatusChanged`
- `TaskDeleted`
- `ParticipantAdded` / `ParticipantRemoved`

### Subtask Events
- `SubtaskCreated`
- `SubtaskUpdated`
- `SubtaskStatusToggled`
- `SubtaskDeleted`

## 🛡️ Error Codes

### Board Module
- `201` - ENotAdmin: User is not an admin
- `202` - ECannotRemoveOwner: Cannot remove board owner as admin
- `203` - ETaskNotFound: Task ID not found in board

### Task Module
- `300` - EInvalidStatus: Invalid task status value
- `302` - EParticipantNotFound: Participant not found in task
- `303` - ESubtaskNotFound: Subtask not found in task

### Permissions Module
- `100` - ENotAdmin: User is not an admin
- `101` - ENotContributor: User is not a contributor
- `102` - ENotAuthorized: User is neither admin nor contributor

## 📝 Best Practices

1. **Always use Clock**: Pass the Clock object to ensure accurate timestamps
2. **Check Permissions**: The system automatically enforces permissions through helper functions
3. **Event Listening**: Monitor events for real-time updates
4. **Gas Optimization**: Batch operations when possible
5. **Testing**: Run the full test suite before deployment

## 🚢 Deployment

1. Update `Move.toml` with your deployment addresses
2. Build the project: `sui move build`
3. Run tests: `sui move test`
4. Deploy: `sui client publish --gas-budget 100000000`

## 📄 License

This project is provided as-is for educational and development purposes.

## 🤝 Contributing

Contributions are welcome! Please ensure all tests pass before submitting pull requests.

---

Built with ❤️ on Sui


