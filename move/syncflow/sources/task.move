/// Task module - Task and subtask management with participant logic
module syncflow::task {
    use std::string::String;
    use sui::clock::{Self, Clock};
    use sui::event;
    use syncflow::board::{Self, Board};
    use syncflow::permissions;
    use syncflow::models;

    // Error codes
    const EInvalidStatus: u64 = 300;
    const EParticipantNotFound: u64 = 302;
    const ESubtaskNotFound: u64 = 303;

    // Task struct
    public struct Task has key {
        id: UID,
        board_id: ID,
        name: String,
        description: String,
        status: u8,
        participants: vector<address>,
        created_by: address,
        due_date: u64,
        created_at: u64,
        updated_at: u64,
        subtasks: vector<ID>,
    }

    // Subtask struct
    public struct Subtask has key {
        id: UID,
        task_id: ID,
        name: String,
        description: String,
        completed: bool,
    }

    // Events
    public struct TaskCreated has copy, drop {
        task_id: ID,
        board_id: ID,
        name: String,
        created_by: address,
        timestamp: u64,
    }

    public struct TaskUpdated has copy, drop {
        task_id: ID,
        name: String,
        description: String,
        timestamp: u64,
    }

    public struct TaskStatusChanged has copy, drop {
        task_id: ID,
        old_status: u8,
        new_status: u8,
        timestamp: u64,
    }

    public struct TaskDeleted has copy, drop {
        task_id: ID,
        board_id: ID,
        timestamp: u64,
    }

    public struct ParticipantAdded has copy, drop {
        task_id: ID,
        participant: address,
        timestamp: u64,
    }

    public struct ParticipantRemoved has copy, drop {
        task_id: ID,
        participant: address,
        timestamp: u64,
    }

    public struct SubtaskCreated has copy, drop {
        subtask_id: ID,
        task_id: ID,
        name: String,
        timestamp: u64,
    }

    public struct SubtaskUpdated has copy, drop {
        subtask_id: ID,
        name: String,
        description: String,
        timestamp: u64,
    }

    public struct SubtaskStatusToggled has copy, drop {
        subtask_id: ID,
        completed: bool,
        timestamp: u64,
    }

    public struct SubtaskDeleted has copy, drop {
        subtask_id: ID,
        task_id: ID,
        timestamp: u64,
    }

    // Create a new task (admin or contributor)
    public entry fun create_task(
        board: &mut Board,
        name: String,
        description: String,
        due_date: u64,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        permissions::assert_admin_or_contributor(board, sender);

        let timestamp = clock::timestamp_ms(clock);
        let board_id = board::get_board_id(board);

        let task = Task {
            id: object::new(ctx),
            board_id,
            name,
            description,
            status: models::status_todo(),
            participants: vector::empty(),
            created_by: sender,
            due_date,
            created_at: timestamp,
            updated_at: timestamp,
            subtasks: vector::empty(),
        };

        let task_id = object::id(&task);

        // Register task with board
        board::register_task(board, task_id, clock);

        // Emit event
        event::emit(TaskCreated {
            task_id,
            board_id,
            name: task.name,
            created_by: sender,
            timestamp,
        });

        // Share the task object
        transfer::share_object(task);
    }

    // Update task details (admin or contributor)
    public entry fun update_task(
        board: &Board,
        task: &mut Task,
        name: String,
        description: String,
        due_date: u64,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        permissions::assert_admin_or_contributor(board, sender);

        task.name = name;
        task.description = description;
        task.due_date = due_date;
        task.updated_at = clock::timestamp_ms(clock);

        event::emit(TaskUpdated {
            task_id: object::id(task),
            name: task.name,
            description: task.description,
            timestamp: task.updated_at,
        });
    }

    // Update task status (admin or contributor)
    public entry fun update_task_status(
        board: &Board,
        task: &mut Task,
        new_status: u8,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        permissions::assert_admin_or_contributor(board, sender);
        assert!(models::is_valid_status(new_status), EInvalidStatus);

        let old_status = task.status;
        task.status = new_status;
        task.updated_at = clock::timestamp_ms(clock);

        event::emit(TaskStatusChanged {
            task_id: object::id(task),
            old_status,
            new_status,
            timestamp: task.updated_at,
        });
    }

    // Delete task (admin only)
    public entry fun delete_task(
        board: &mut Board,
        task: Task,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        permissions::assert_admin(board, sender);

        let task_id = object::id(&task);
        let board_id = task.board_id;

        // Remove task from board
        board::remove_task(board, task_id, clock);

        // Emit event
        event::emit(TaskDeleted {
            task_id,
            board_id,
            timestamp: clock::timestamp_ms(clock),
        });

        // Destroy the task
        let Task {
            id,
            board_id: _,
            name: _,
            description: _,
            status: _,
            participants: _,
            created_by: _,
            due_date: _,
            created_at: _,
            updated_at: _,
            subtasks: _,
        } = task;

        object::delete(id);
    }

    // Add participant to task (admin or contributor)
    public entry fun add_participant(
        board: &Board,
        task: &mut Task,
        user: address,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        permissions::assert_admin_or_contributor(board, sender);

        // Check if participant already exists
        let mut i = 0;
        let len = vector::length(&task.participants);
        let mut exists = false;

        while (i < len) {
            if (*vector::borrow(&task.participants, i) == user) {
                exists = true;
                break
            };
            i = i + 1;
        };

        if (!exists) {
            vector::push_back(&mut task.participants, user);
            task.updated_at = clock::timestamp_ms(clock);

            event::emit(ParticipantAdded {
                task_id: object::id(task),
                participant: user,
                timestamp: task.updated_at,
            });
        };
    }

    // Remove participant from task (admin or contributor)
    public entry fun remove_participant(
        board: &Board,
        task: &mut Task,
        user: address,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        permissions::assert_admin_or_contributor(board, sender);

        let mut i = 0;
        let len = vector::length(&task.participants);
        let mut found = false;

        while (i < len) {
            if (*vector::borrow(&task.participants, i) == user) {
                vector::remove(&mut task.participants, i);
                found = true;
                break
            };
            i = i + 1;
        };

        assert!(found, EParticipantNotFound);
        task.updated_at = clock::timestamp_ms(clock);

        event::emit(ParticipantRemoved {
            task_id: object::id(task),
            participant: user,
            timestamp: task.updated_at,
        });
    }

    // Create subtask (admin or contributor)
    public entry fun create_subtask(
        board: &Board,
        task: &mut Task,
        name: String,
        description: String,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        permissions::assert_admin_or_contributor(board, sender);

        let timestamp = clock::timestamp_ms(clock);
        let task_id = object::id(task);

        let subtask = Subtask {
            id: object::new(ctx),
            task_id,
            name,
            description,
            completed: false,
        };

        let subtask_id = object::id(&subtask);

        // Register subtask with task
        vector::push_back(&mut task.subtasks, subtask_id);
        task.updated_at = timestamp;

        // Emit event
        event::emit(SubtaskCreated {
            subtask_id,
            task_id,
            name: subtask.name,
            timestamp,
        });

        // Share the subtask object
        transfer::share_object(subtask);
    }

    // Update subtask (admin or contributor)
    public entry fun update_subtask(
        board: &Board,
        subtask: &mut Subtask,
        name: String,
        description: String,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        permissions::assert_admin_or_contributor(board, sender);

        subtask.name = name;
        subtask.description = description;

        event::emit(SubtaskUpdated {
            subtask_id: object::id(subtask),
            name: subtask.name,
            description: subtask.description,
            timestamp: clock::timestamp_ms(clock),
        });
    }

    // Toggle subtask completion status (admin or contributor)
    public entry fun toggle_subtask_status(
        board: &Board,
        subtask: &mut Subtask,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        permissions::assert_admin_or_contributor(board, sender);

        subtask.completed = !subtask.completed;

        event::emit(SubtaskStatusToggled {
            subtask_id: object::id(subtask),
            completed: subtask.completed,
            timestamp: clock::timestamp_ms(clock),
        });
    }

    // Delete subtask (admin only)
    public entry fun delete_subtask(
        board: &Board,
        task: &mut Task,
        subtask: Subtask,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        permissions::assert_admin(board, sender);

        let subtask_id = object::id(&subtask);
        let task_id = subtask.task_id;

        // Remove subtask from task
        let mut i = 0;
        let len = vector::length(&task.subtasks);
        let mut found = false;

        while (i < len) {
            if (*vector::borrow(&task.subtasks, i) == subtask_id) {
                vector::remove(&mut task.subtasks, i);
                found = true;
                break
            };
            i = i + 1;
        };

        assert!(found, ESubtaskNotFound);
        task.updated_at = clock::timestamp_ms(clock);

        // Emit event
        event::emit(SubtaskDeleted {
            subtask_id,
            task_id,
            timestamp: task.updated_at,
        });

        // Destroy the subtask
        let Subtask {
            id,
            task_id: _,
            name: _,
            description: _,
            completed: _,
        } = subtask;

        object::delete(id);
    }

    // Getter functions
    public fun get_task_name(task: &Task): String {
        task.name
    }

    public fun get_task_description(task: &Task): String {
        task.description
    }

    public fun get_task_status(task: &Task): u8 {
        task.status
    }

    public fun get_task_board_id(task: &Task): ID {
        task.board_id
    }

    public fun get_task_participants(task: &Task): &vector<address> {
        &task.participants
    }

    public fun get_task_created_by(task: &Task): address {
        task.created_by
    }

    public fun get_task_due_date(task: &Task): u64 {
        task.due_date
    }

    public fun get_task_created_at(task: &Task): u64 {
        task.created_at
    }

    public fun get_task_updated_at(task: &Task): u64 {
        task.updated_at
    }

    public fun get_task_subtasks(task: &Task): &vector<ID> {
        &task.subtasks
    }

    public fun get_subtask_name(subtask: &Subtask): String {
        subtask.name
    }

    public fun get_subtask_description(subtask: &Subtask): String {
        subtask.description
    }

    public fun get_subtask_completed(subtask: &Subtask): bool {
        subtask.completed
    }

    public fun get_subtask_task_id(subtask: &Subtask): ID {
        subtask.task_id
    }
}
