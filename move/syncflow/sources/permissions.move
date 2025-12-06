/// Permissions module - Authorization and access control helpers
module syncflow::permissions {
    use syncflow::board::Board;

    // Error codes
    const ENotAdmin: u64 = 100;
    const ENotContributor: u64 = 101;
    const ENotAuthorized: u64 = 102;

    // Check if user is an admin
    public fun is_admin(board: &Board, user: address): bool {
        syncflow::board::is_admin(board, user)
    }

    // Check if user is a contributor
    public fun is_contributor(board: &Board, user: address): bool {
        syncflow::board::is_contributor(board, user)
    }

    // Assert user is an admin (aborts if not)
    public fun assert_admin(board: &Board, user: address) {
        assert!(is_admin(board, user), ENotAdmin);
    }

    // Assert user is a contributor (aborts if not)
    public fun assert_contributor(board: &Board, user: address) {
        assert!(is_contributor(board, user), ENotContributor);
    }

    // Assert user is either admin or contributor
    public fun assert_admin_or_contributor(board: &Board, user: address) {
        assert!(
            is_admin(board, user) || is_contributor(board, user),
            ENotAuthorized
        );
    }

    // Getter functions for error codes
    public fun e_not_admin(): u64 { ENotAdmin }
    public fun e_not_contributor(): u64 { ENotContributor }
    public fun e_not_authorized(): u64 { ENotAuthorized }
}
