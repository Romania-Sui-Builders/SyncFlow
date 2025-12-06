/// Models module - Shared data structures and constants
module syncflow::models {
    // Task status constants
    const STATUS_TODO: u8 = 0;
    const STATUS_IN_PROGRESS: u8 = 1;
    const STATUS_REVIEW: u8 = 2;
    const STATUS_DONE: u8 = 3;

    // Getter functions for status constants
    public fun status_todo(): u8 { STATUS_TODO }
    public fun status_in_progress(): u8 { STATUS_IN_PROGRESS }
    public fun status_review(): u8 { STATUS_REVIEW }
    public fun status_done(): u8 { STATUS_DONE }

    // Validate status value
    public fun is_valid_status(status: u8): bool {
        status == STATUS_TODO || 
        status == STATUS_IN_PROGRESS || 
        status == STATUS_REVIEW || 
        status == STATUS_DONE
    }
}
