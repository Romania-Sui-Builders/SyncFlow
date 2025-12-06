#[test_only]
module syncflow::board_tests {
    use std::string::{Self, String};
    use sui::test_scenario::{Self as ts, Scenario};
    use sui::clock::{Self, Clock};
    use syncflow::board::{Self, Board};

    // Test addresses
    const ADMIN: address = @0xA;
    const USER1: address = @0xB;
    const USER2: address = @0xC;
    const USER3: address = @0xD;

    // Helper function to create a test clock
    fun create_test_clock(scenario: &mut Scenario): Clock {
        clock::create_for_testing(ts::ctx(scenario))
    }

    // Helper function to destroy test clock
    fun destroy_test_clock(clock: Clock) {
        clock::destroy_for_testing(clock);
    }

    // Helper to create a board name
    fun test_board_name(): String {
        string::utf8(b"Test Board")
    }

    // Helper to create a board description
    fun test_board_description(): String {
        string::utf8(b"Test Board Description")
    }

    #[test]
    fun test_create_board() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board
        {
            board::create_board(
                test_board_name(),
                test_board_description(),
                &clock,
                ts::ctx(&mut scenario)
            );
        };

        // Verify board was created and shared
        ts::next_tx(&mut scenario, ADMIN);
        {
            let board = ts::take_shared<Board>(&scenario);
            
            // Verify board properties
            assert!(board::get_name(&board) == test_board_name(), 0);
            assert!(board::get_description(&board) == test_board_description(), 1);
            assert!(board::get_owner(&board) == ADMIN, 2);
            assert!(board::is_admin(&board, ADMIN), 3);
            assert!(vector::length(board::get_task_ids(&board)) == 0, 4);

            ts::return_shared(board);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_update_board() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board
        {
            board::create_board(
                test_board_name(),
                test_board_description(),
                &clock,
                ts::ctx(&mut scenario)
            );
        };

        // Update board
        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            let new_name = string::utf8(b"Updated Board");
            let new_desc = string::utf8(b"Updated Description");

            board::update_board(
                &mut board,
                new_name,
                new_desc,
                &clock,
                ts::ctx(&mut scenario)
            );

            assert!(board::get_name(&board) == new_name, 0);
            assert!(board::get_description(&board) == new_desc, 1);

            ts::return_shared(board);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = 201)] // ENotAdmin
    fun test_update_board_unauthorized() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board
        {
            board::create_board(
                test_board_name(),
                test_board_description(),
                &clock,
                ts::ctx(&mut scenario)
            );
        };

        // Try to update board as non-admin
        ts::next_tx(&mut scenario, USER1);
        {
            let mut board = ts::take_shared<Board>(&scenario);

            board::update_board(
                &mut board,
                string::utf8(b"Hacked"),
                string::utf8(b"Hacked"),
                &clock,
                ts::ctx(&mut scenario)
            );

            ts::return_shared(board);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_add_admin() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board
        {
            board::create_board(
                test_board_name(),
                test_board_description(),
                &clock,
                ts::ctx(&mut scenario)
            );
        };

        // Add admin
        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);

            assert!(!board::is_admin(&board, USER1), 0);
            
            board::add_admin(&mut board, USER1, &clock, ts::ctx(&mut scenario));

            assert!(board::is_admin(&board, USER1), 1);

            ts::return_shared(board);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_remove_admin() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board and add admin
        {
            board::create_board(
                test_board_name(),
                test_board_description(),
                &clock,
                ts::ctx(&mut scenario)
            );
        };

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            board::add_admin(&mut board, USER1, &clock, ts::ctx(&mut scenario));
            ts::return_shared(board);
        };

        // Remove admin
        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);

            assert!(board::is_admin(&board, USER1), 0);
            
            board::remove_admin(&mut board, USER1, &clock, ts::ctx(&mut scenario));

            assert!(!board::is_admin(&board, USER1), 1);

            ts::return_shared(board);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = 202)] // ECannotRemoveOwner
    fun test_cannot_remove_owner_as_admin() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board
        {
            board::create_board(
                test_board_name(),
                test_board_description(),
                &clock,
                ts::ctx(&mut scenario)
            );
        };

        // Try to remove owner
        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);

            board::remove_admin(&mut board, ADMIN, &clock, ts::ctx(&mut scenario));

            ts::return_shared(board);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_add_contributor() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board
        {
            board::create_board(
                test_board_name(),
                test_board_description(),
                &clock,
                ts::ctx(&mut scenario)
            );
        };

        // Add contributor
        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);

            assert!(!board::is_contributor(&board, USER1), 0);
            
            board::add_contributor(&mut board, USER1, &clock, ts::ctx(&mut scenario));

            assert!(board::is_contributor(&board, USER1), 1);

            ts::return_shared(board);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_remove_contributor() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board and add contributor
        {
            board::create_board(
                test_board_name(),
                test_board_description(),
                &clock,
                ts::ctx(&mut scenario)
            );
        };

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            board::add_contributor(&mut board, USER1, &clock, ts::ctx(&mut scenario));
            ts::return_shared(board);
        };

        // Remove contributor
        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);

            assert!(board::is_contributor(&board, USER1), 0);
            
            board::remove_contributor(&mut board, USER1, &clock, ts::ctx(&mut scenario));

            assert!(!board::is_contributor(&board, USER1), 1);

            ts::return_shared(board);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = 201)] // ENotAdmin
    fun test_add_contributor_unauthorized() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board
        {
            board::create_board(
                test_board_name(),
                test_board_description(),
                &clock,
                ts::ctx(&mut scenario)
            );
        };

        // Try to add contributor as non-admin
        ts::next_tx(&mut scenario, USER1);
        {
            let mut board = ts::take_shared<Board>(&scenario);

            board::add_contributor(&mut board, USER2, &clock, ts::ctx(&mut scenario));

            ts::return_shared(board);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_multiple_admins_and_contributors() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board
        {
            board::create_board(
                test_board_name(),
                test_board_description(),
                &clock,
                ts::ctx(&mut scenario)
            );
        };

        // Add multiple admins and contributors
        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);

            board::add_admin(&mut board, USER1, &clock, ts::ctx(&mut scenario));
            board::add_admin(&mut board, USER2, &clock, ts::ctx(&mut scenario));
            board::add_contributor(&mut board, USER3, &clock, ts::ctx(&mut scenario));

            assert!(board::is_admin(&board, ADMIN), 0);
            assert!(board::is_admin(&board, USER1), 1);
            assert!(board::is_admin(&board, USER2), 2);
            assert!(board::is_contributor(&board, USER3), 3);
            assert!(!board::is_contributor(&board, USER1), 4);

            ts::return_shared(board);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_admin_can_manage_board() {
        let mut scenario = ts::begin(ADMIN);
        let clock = create_test_clock(&mut scenario);

        // Create board and add another admin
        {
            board::create_board(
                test_board_name(),
                test_board_description(),
                &clock,
                ts::ctx(&mut scenario)
            );
        };

        ts::next_tx(&mut scenario, ADMIN);
        {
            let mut board = ts::take_shared<Board>(&scenario);
            board::add_admin(&mut board, USER1, &clock, ts::ctx(&mut scenario));
            ts::return_shared(board);
        };

        // New admin can update board
        ts::next_tx(&mut scenario, USER1);
        {
            let mut board = ts::take_shared<Board>(&scenario);

            board::update_board(
                &mut board,
                string::utf8(b"Updated by USER1"),
                string::utf8(b"Description by USER1"),
                &clock,
                ts::ctx(&mut scenario)
            );

            assert!(board::get_name(&board) == string::utf8(b"Updated by USER1"), 0);

            ts::return_shared(board);
        };

        destroy_test_clock(clock);
        ts::end(scenario);
    }
}
