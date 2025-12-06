#[test_only]
module syncflow::task_tests {
    use std::string::{Self, String};
    use sui::test_scenario::{Self as ts, Scenario};
    use sui::clock::{Self, Clock};
    use syncflow::board::{Self, Board};
    use syncflow::task::{Self, Task, Subtask};
    use syncflow::models;

    // Test addresses
    const ADMIN: address = @0xA;
    const CONTRIBUTOR: address = @0xB;
    const USER1: address = @0xC;

    // Helper function to create a test clock
    fun create_test_clock(scenario: &mut Scenario): Clock {
        clock::create_for_testing(ts::ctx(scenario))
    }

    // Helper function to destroy test clock
    fun destroy_test_clock(clock: Clock) {
        clock::destroy_for_testing(clock);
    }

    // Helper to create a board
    fun setup_board(scenario: &mut Scenario, clock: &Clock) {
        board::create_board(
            string::utf8(b"Test Board"),
            string::utf8(b"Test Description"),
            clock,
            ts::ctx(scenario)
        );
    }

    // Helper to create task name
    fun test_task_name(): String {
        string::utf8(b"Test Task")
    }

    // Helper to create task description
    fun test_task_description(): String {
        string::utf8(b"Test Task Description")
    }

    #[test]
    fun test_create_task_by_admin() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board
        setup_board(&mut scenario, &clock);

        // Create task as admin
        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);

            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );

            // Verify task was registered
            assert!(vector::length(board::get_task_ids(&board)) == 1, 0);

            ts::return_shared(board);
        };

        // Verify task properties
        ts::next_tx(&mut scenario, ADMIN);
        {
            let task = ts::take_shared<Task>(&scenario);

            assert!(task::get_task_name(&task) == test_task_name(), 0);
            assert!(task::get_task_description(&task) == test_task_description(), 1);
            assert!(task::get_task_status(&task) == models::status_todo(), 2);
            assert!(task::get_task_created_by(&task) == ADMIN, 3);
            assert!(vector::length(task::get_task_participants(&task)) == 0, 4);
            assert!(vector::length(task::get_task_subtasks(&task)) == 0, 5);

            ts::return_shared(task);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_create_task_by_contributor() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board and add contributor
        setup_board(&mut scenario, &clock);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            board::add_contributor(&mut board, CONTRIBUTOR, &clock, ts::ctx(&mut scenario));
            ts::return_shared(board);
        };

        // Create task as contributor
        ts::next_tx(&mut scenario, CONTRIBUTOR);
        {
            let mut board = ts::take_shared<Board>(&scenario);

            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );

            assert!(vector::length(board::get_task_ids(&board)) == 1, 0);

            ts::return_shared(board);
        };

        // Verify task
        ts::next_tx(&mut scenario, CONTRIBUTOR);
        {
            let task = ts::take_shared<Task>(&scenario);
            assert!(task::get_task_created_by(&task) == CONTRIBUTOR, 0);
            ts::return_shared(task);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = 102)] // ENotAuthorized
    fun test_create_task_unauthorized() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board
        setup_board(&mut scenario, &clock);

        // Try to create task as unauthorized user
        ts::next_tx(&mut scenario, USER1);
        {
            let mut board = ts::take_shared<Board>(&scenario);

            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );

            ts::return_shared(board);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_update_task() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board and task
        setup_board(&mut scenario, &clock);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );
            ts::return_shared(board);
        };

        // Update task
        ts::next_tx(&mut scenario, ADMIN);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut task = ts::take_shared<Task>(&scenario);

            let new_name = string::utf8(b"Updated Task");
            let new_desc = string::utf8(b"Updated Description");

            task::update_task(
                &board,
                &mut task,
                new_name,
                new_desc,
                2000000,
                &clock,
                ts::ctx(&mut scenario)
            );

            assert!(task::get_task_name(&task) == new_name, 0);
            assert!(task::get_task_description(&task) == new_desc, 1);
            assert!(task::get_task_due_date(&task) == 2000000, 2);

            ts::return_shared(board);
            ts::return_shared(task);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_update_task_status() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board and task
        setup_board(&mut scenario, &clock);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );
            ts::return_shared(board);
        };

        // Update status
        ts::next_tx(&mut scenario, ADMIN);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut task = ts::take_shared<Task>(&scenario);

            assert!(task::get_task_status(&task) == models::status_todo(), 0);

            task::update_task_status(
                &board,
                &mut task,
                models::status_in_progress(),
                &clock,
                ts::ctx(&mut scenario)
            );

            assert!(task::get_task_status(&task) == models::status_in_progress(), 1);

            ts::return_shared(board);
            ts::return_shared(task);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = 300)] // EInvalidStatus
    fun test_update_task_invalid_status() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board and task
        setup_board(&mut scenario, &clock);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );
            ts::return_shared(board);
        };

        // Try to set invalid status
        ts::next_tx(&mut scenario, ADMIN);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut task = ts::take_shared<Task>(&scenario);

            task::update_task_status(
                &board,
                &mut task,
                99, // Invalid status
                &clock,
                ts::ctx(&mut scenario)
            );

            ts::return_shared(board);
            ts::return_shared(task);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_delete_task_by_admin() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board and task
        setup_board(&mut scenario, &clock);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );
            ts::return_shared(board);
        };

        // Delete task
        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            let task = ts::take_shared<Task>(&scenario);

            assert!(vector::length(board::get_task_ids(&board)) == 1, 0);

            task::delete_task(
                &mut board,
                task,
                &clock,
                ts::ctx(&mut scenario)
            );

            assert!(vector::length(board::get_task_ids(&board)) == 0, 1);

            ts::return_shared(board);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = 100)] // ENotAdmin
    fun test_delete_task_by_contributor_fails() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board, add contributor, and create task
        setup_board(&mut scenario, &clock);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            board::add_contributor(&mut board, CONTRIBUTOR, &clock, ts::ctx(&mut scenario));
            ts::return_shared(board);
        };

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );
            ts::return_shared(board);
        };

        // Try to delete task as contributor
        ts::next_tx(&mut scenario, CONTRIBUTOR);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            let task = ts::take_shared<Task>(&scenario);

            task::delete_task(
                &mut board,
                task,
                &clock,
                ts::ctx(&mut scenario)
            );

            ts::return_shared(board);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_add_participant() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board and task
        setup_board(&mut scenario, &clock);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );
            ts::return_shared(board);
        };

        // Add participant
        ts::next_tx(&mut scenario, ADMIN);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut task = ts::take_shared<Task>(&scenario);

            assert!(vector::length(task::get_task_participants(&task)) == 0, 0);

            task::add_participant(
                &board,
                &mut task,
                USER1,
                &clock,
                ts::ctx(&mut scenario)
            );

            assert!(vector::length(task::get_task_participants(&task)) == 1, 1);
            assert!(*vector::borrow(task::get_task_participants(&task), 0) == USER1, 2);

            ts::return_shared(board);
            ts::return_shared(task);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_remove_participant() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board and task
        setup_board(&mut scenario, &clock);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );
            ts::return_shared(board);
        };

        // Add and remove participant
        ts::next_tx(&mut scenario, ADMIN);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut task = ts::take_shared<Task>(&scenario);

            task::add_participant(&board, &mut task, USER1, &clock, ts::ctx(&mut scenario));
            assert!(vector::length(task::get_task_participants(&task)) == 1, 0);

            task::remove_participant(&board, &mut task, USER1, &clock, ts::ctx(&mut scenario));
            assert!(vector::length(task::get_task_participants(&task)) == 0, 1);

            ts::return_shared(board);
            ts::return_shared(task);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_create_subtask() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board and task
        setup_board(&mut scenario, &clock);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );
            ts::return_shared(board);
        };

        // Create subtask
        ts::next_tx(&mut scenario, ADMIN);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut task = ts::take_shared<Task>(&scenario);

            task::create_subtask(
                &board,
                &mut task,
                string::utf8(b"Test Subtask"),
                string::utf8(b"Test Subtask Description"),
                &clock,
                ts::ctx(&mut scenario)
            );

            assert!(vector::length(task::get_task_subtasks(&task)) == 1, 0);

            ts::return_shared(board);
            ts::return_shared(task);
        };

        // Verify subtask
        ts::next_tx(&mut scenario, ADMIN);
        {
            let subtask = ts::take_shared<Subtask>(&scenario);

            assert!(task::get_subtask_name(&subtask) == string::utf8(b"Test Subtask"), 0);
            assert!(task::get_subtask_completed(&subtask) == false, 1);

            ts::return_shared(subtask);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_update_subtask() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board, task, and subtask
        setup_board(&mut scenario, &clock);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );
            ts::return_shared(board);
        };

        ts::next_tx(&mut scenario, ADMIN);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut task = ts::take_shared<Task>(&scenario);

            task::create_subtask(
                &board,
                &mut task,
                string::utf8(b"Test Subtask"),
                string::utf8(b"Test Subtask Description"),
                &clock,
                ts::ctx(&mut scenario)
            );

            ts::return_shared(board);
            ts::return_shared(task);
        };

        // Update subtask
        ts::next_tx(&mut scenario, ADMIN);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut subtask = ts::take_shared<Subtask>(&scenario);

            let new_name = string::utf8(b"Updated Subtask");
            let new_desc = string::utf8(b"Updated Description");

            task::update_subtask(
                &board,
                &mut subtask,
                new_name,
                new_desc,
                &clock,
                ts::ctx(&mut scenario)
            );

            assert!(task::get_subtask_name(&subtask) == new_name, 0);
            assert!(task::get_subtask_description(&subtask) == new_desc, 1);

            ts::return_shared(board);
            ts::return_shared(subtask);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_toggle_subtask_status() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board, task, and subtask
        setup_board(&mut scenario, &clock);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );
            ts::return_shared(board);
        };

        ts::next_tx(&mut scenario, ADMIN);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut task = ts::take_shared<Task>(&scenario);

            task::create_subtask(
                &board,
                &mut task,
                string::utf8(b"Test Subtask"),
                string::utf8(b"Test Subtask Description"),
                &clock,
                ts::ctx(&mut scenario)
            );

            ts::return_shared(board);
            ts::return_shared(task);
        };

        // Toggle subtask status
        ts::next_tx(&mut scenario, ADMIN);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut subtask = ts::take_shared<Subtask>(&scenario);

            assert!(task::get_subtask_completed(&subtask) == false, 0);

            task::toggle_subtask_status(
                &board,
                &mut subtask,
                &clock,
                ts::ctx(&mut scenario)
            );

            assert!(task::get_subtask_completed(&subtask) == true, 1);

            task::toggle_subtask_status(
                &board,
                &mut subtask,
                &clock,
                ts::ctx(&mut scenario)
            );

            assert!(task::get_subtask_completed(&subtask) == false, 2);

            ts::return_shared(board);
            ts::return_shared(subtask);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_delete_subtask_by_admin() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board, task, and subtask
        setup_board(&mut scenario, &clock);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );
            ts::return_shared(board);
        };

        ts::next_tx(&mut scenario, ADMIN);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut task = ts::take_shared<Task>(&scenario);

            task::create_subtask(
                &board,
                &mut task,
                string::utf8(b"Test Subtask"),
                string::utf8(b"Test Subtask Description"),
                &clock,
                ts::ctx(&mut scenario)
            );

            ts::return_shared(board);
            ts::return_shared(task);
        };

        // Delete subtask
        ts::next_tx(&mut scenario, ADMIN);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut task = ts::take_shared<Task>(&scenario);
            let subtask = ts::take_shared<Subtask>(&scenario);

            assert!(vector::length(task::get_task_subtasks(&task)) == 1, 0);

            task::delete_subtask(
                &board,
                &mut task,
                subtask,
                &clock,
                ts::ctx(&mut scenario)
            );

            assert!(vector::length(task::get_task_subtasks(&task)) == 0, 1);

            ts::return_shared(board);
            ts::return_shared(task);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = 100)] // ENotAdmin
    fun test_delete_subtask_by_contributor_fails() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board and add contributor
        setup_board(&mut scenario, &clock);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            board::add_contributor(&mut board, CONTRIBUTOR, &clock, ts::ctx(&mut scenario));
            ts::return_shared(board);
        };

        // Create task
        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );
            ts::return_shared(board);
        };

        // Create subtask
        ts::next_tx(&mut scenario, ADMIN);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut task = ts::take_shared<Task>(&scenario);

            task::create_subtask(
                &board,
                &mut task,
                string::utf8(b"Test Subtask"),
                string::utf8(b"Test Subtask Description"),
                &clock,
                ts::ctx(&mut scenario)
            );

            ts::return_shared(board);
            ts::return_shared(task);
        };

        // Try to delete subtask as contributor
        ts::next_tx(&mut scenario, CONTRIBUTOR);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut task = ts::take_shared<Task>(&scenario);
            let subtask = ts::take_shared<Subtask>(&scenario);

            task::delete_subtask(
                &board,
                &mut task,
                subtask,
                &clock,
                ts::ctx(&mut scenario)
            );

            ts::return_shared(board);
            ts::return_shared(task);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_contributor_can_create_and_update_subtask() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board and add contributor
        setup_board(&mut scenario, &clock);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            board::add_contributor(&mut board, CONTRIBUTOR, &clock, ts::ctx(&mut scenario));
            ts::return_shared(board);
        };

        // Contributor creates task
        ts::next_tx(&mut scenario, CONTRIBUTOR);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );
            ts::return_shared(board);
        };

        // Contributor creates subtask
        ts::next_tx(&mut scenario, CONTRIBUTOR);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut task = ts::take_shared<Task>(&scenario);

            task::create_subtask(
                &board,
                &mut task,
                string::utf8(b"Contributor Subtask"),
                string::utf8(b"Description"),
                &clock,
                ts::ctx(&mut scenario)
            );

            assert!(vector::length(task::get_task_subtasks(&task)) == 1, 0);

            ts::return_shared(board);
            ts::return_shared(task);
        };

        // Contributor updates subtask
        ts::next_tx(&mut scenario, CONTRIBUTOR);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut subtask = ts::take_shared<Subtask>(&scenario);

            task::update_subtask(
                &board,
                &mut subtask,
                string::utf8(b"Updated by Contributor"),
                string::utf8(b"Updated Description"),
                &clock,
                ts::ctx(&mut scenario)
            );

            assert!(task::get_subtask_name(&subtask) == string::utf8(b"Updated by Contributor"), 0);

            ts::return_shared(board);
            ts::return_shared(subtask);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_task_lifecycle_complete() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board
        setup_board(&mut scenario, &clock);

        // Create task
        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            task::create_task(
                &mut board,
                test_task_name(),
                test_task_description(),
                1000000,
                &clock,
                ts::ctx(&mut scenario)
            );
            ts::return_shared(board);
        };

        // Update through all statuses
        ts::next_tx(&mut scenario, ADMIN);
        {
            let board = ts::take_shared<Board>(&scenario);
            let mut task = ts::take_shared<Task>(&scenario);

            task::update_task_status(&board, &mut task, models::status_in_progress(), &clock, ts::ctx(&mut scenario));
            assert!(task::get_task_status(&task) == models::status_in_progress(), 0);

            task::update_task_status(&board, &mut task, models::status_review(), &clock, ts::ctx(&mut scenario));
            assert!(task::get_task_status(&task) == models::status_review(), 1);

            task::update_task_status(&board, &mut task, models::status_done(), &clock, ts::ctx(&mut scenario));
            assert!(task::get_task_status(&task) == models::status_done(), 2);

            ts::return_shared(board);
            ts::return_shared(task);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }
}
