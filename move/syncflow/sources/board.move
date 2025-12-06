/// Board module - Board storage, roles, and metadata management
module syncflow::board {
    use std::string::String;
    use sui::table::{Self, Table};
    use sui::clock::{Self, Clock};
    use sui::event;

    // Error codes
    const ENotAdmin: u64 = 201;
    const ECannotRemoveOwner: u64 = 202;
    const ETaskNotFound: u64 = 203;

    // Board struct
    public struct Board has key {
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

    // Events
    public struct BoardCreated has copy, drop {
        board_id: ID,
        owner: address,
        name: String,
        timestamp: u64,
    }

    public struct BoardUpdated has copy, drop {
        board_id: ID,
        name: String,
        description: String,
        timestamp: u64,
    }

    public struct AdminAdded has copy, drop {
        board_id: ID,
        admin: address,
        added_by: address,
        timestamp: u64,
    }

    public struct AdminRemoved has copy, drop {
        board_id: ID,
        admin: address,
        removed_by: address,
        timestamp: u64,
    }

    public struct ContributorAdded has copy, drop {
        board_id: ID,
        contributor: address,
        added_by: address,
        timestamp: u64,
    }

    public struct ContributorRemoved has copy, drop {
        board_id: ID,
        contributor: address,
        removed_by: address,
        timestamp: u64,
    }

    public struct TaskRegistered has copy, drop {
        board_id: ID,
        task_id: ID,
        timestamp: u64,
    }

    public struct TaskRemoved has copy, drop {
        board_id: ID,
        task_id: ID,
        timestamp: u64,
    }

    public struct BoardDeleted has copy, drop {
        board_id: ID,
        owner: address,
        timestamp: u64,
    }

    // Create a new board
    public entry fun create_board(
        name: String,
        description: String,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        let timestamp = clock::timestamp_ms(clock);
        let mut board = Board {
            id: object::new(ctx),
            name,
            description,
            owner: sender,
            admins: table::new(ctx),
            contributors: table::new(ctx),
            task_ids: vector::empty(),
            created_at: timestamp,
            updated_at: timestamp,
        };

        let board_id = object::id(&board);

        // Add owner as admin
        table::add(&mut board.admins, sender, true);

        // Emit event
        event::emit(BoardCreated {
            board_id,
            owner: sender,
            name: board.name,
            timestamp,
        });

        // Share the board object
        transfer::share_object(board);
    }

    // Update board metadata (admin only)
    public entry fun update_board(
        board: &mut Board,
        new_name: String,
        new_description: String,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        assert!(is_admin(board, sender), ENotAdmin);

        board.name = new_name;
        board.description = new_description;
        board.updated_at = clock::timestamp_ms(clock);

        event::emit(BoardUpdated {
            board_id: object::id(board),
            name: board.name,
            description: board.description,
            timestamp: board.updated_at,
        });
    }

    // Add admin (admin only)
    public entry fun add_admin(
        board: &mut Board,
        user: address,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        assert!(is_admin(board, sender), ENotAdmin);

        if (!table::contains(&board.admins, user)) {
            table::add(&mut board.admins, user, true);
        };

        board.updated_at = clock::timestamp_ms(clock);

        event::emit(AdminAdded {
            board_id: object::id(board),
            admin: user,
            added_by: sender,
            timestamp: board.updated_at,
        });
    }

    // Remove admin (admin only, cannot remove owner)
    public entry fun remove_admin(
        board: &mut Board,
        user: address,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        assert!(is_admin(board, sender), ENotAdmin);
        assert!(user != board.owner, ECannotRemoveOwner);

        if (table::contains(&board.admins, user)) {
            table::remove(&mut board.admins, user);
        };

        board.updated_at = clock::timestamp_ms(clock);

        event::emit(AdminRemoved {
            board_id: object::id(board),
            admin: user,
            removed_by: sender,
            timestamp: board.updated_at,
        });
    }

    // Add contributor (admin only)
    public entry fun add_contributor(
        board: &mut Board,
        user: address,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        assert!(is_admin(board, sender), ENotAdmin);

        if (!table::contains(&board.contributors, user)) {
            table::add(&mut board.contributors, user, true);
        };

        board.updated_at = clock::timestamp_ms(clock);

        event::emit(ContributorAdded {
            board_id: object::id(board),
            contributor: user,
            added_by: sender,
            timestamp: board.updated_at,
        });
    }

    // Remove contributor (admin only)
    public entry fun remove_contributor(
        board: &mut Board,
        user: address,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        assert!(is_admin(board, sender), ENotAdmin);

        if (table::contains(&board.contributors, user)) {
            table::remove(&mut board.contributors, user);
        };

        board.updated_at = clock::timestamp_ms(clock);

        event::emit(ContributorRemoved {
            board_id: object::id(board),
            contributor: user,
            removed_by: sender,
            timestamp: board.updated_at,
        });
    }

    // Register a task ID (called by task module)
    public(package) fun register_task(
        board: &mut Board,
        task_id: ID,
        clock: &Clock,
    ) {
        vector::push_back(&mut board.task_ids, task_id);
        board.updated_at = clock::timestamp_ms(clock);

        event::emit(TaskRegistered {
            board_id: object::id(board),
            task_id,
            timestamp: board.updated_at,
        });
    }

    // Remove a task ID (called by task module)
    public(package) fun remove_task(
        board: &mut Board,
        task_id: ID,
        clock: &Clock,
    ) {
        let mut i = 0;
        let len = vector::length(&board.task_ids);
        let mut found = false;

        while (i < len) {
            if (*vector::borrow(&board.task_ids, i) == task_id) {
                vector::remove(&mut board.task_ids, i);
                found = true;
                break
            };
            i = i + 1;
        };

        assert!(found, ETaskNotFound);
        board.updated_at = clock::timestamp_ms(clock);

        event::emit(TaskRemoved {
            board_id: object::id(board),
            task_id,
            timestamp: board.updated_at,
        });
    }

    // Delete board (owner only)
    public entry fun delete_board(
        board: Board,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        assert!(board.owner == sender, ENotAdmin);

        let board_id = object::id(&board);

        event::emit(BoardDeleted {
            board_id,
            owner: board.owner,
            timestamp: clock::timestamp_ms(clock),
        });

        // Destroy the board
        let Board {
            id,
            name: _,
            description: _,
            owner: _,
            admins,
            contributors,
            task_ids: _,
            created_at: _,
            updated_at: _,
        } = board;

        object::delete(id);
        // Destroy empty tables
        sui::table::drop(admins);
        sui::table::drop(contributors);
    }

    // Check if user is an admin
    public fun is_admin(board: &Board, user: address): bool {
        table::contains(&board.admins, user)
    }

    // Check if user is a contributor
    public fun is_contributor(board: &Board, user: address): bool {
        table::contains(&board.contributors, user)
    }

    // Getter functions
    public fun get_name(board: &Board): String {
        board.name
    }

    public fun get_description(board: &Board): String {
        board.description
    }

    public fun get_owner(board: &Board): address {
        board.owner
    }

    public fun get_task_ids(board: &Board): &vector<ID> {
        &board.task_ids
    }

    public fun get_created_at(board: &Board): u64 {
        board.created_at
    }

    public fun get_updated_at(board: &Board): u64 {
        board.updated_at
    }

    public fun get_board_id(board: &Board): ID {
        object::id(board)
    }
}
