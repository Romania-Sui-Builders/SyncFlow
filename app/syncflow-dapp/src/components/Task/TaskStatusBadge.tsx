import { Badge } from "@radix-ui/themes";
import { TaskStatus } from "../../types";

interface TaskStatusBadgeProps {
  status: TaskStatus;
}

const statusConfig = {
  [TaskStatus.TODO]: { color: "gray" as const, label: "To Do" },
  [TaskStatus.IN_PROGRESS]: { color: "blue" as const, label: "In Progress" },
  [TaskStatus.REVIEW]: { color: "orange" as const, label: "Review" },
  [TaskStatus.DONE]: { color: "green" as const, label: "Done" },
};

export function TaskStatusBadge({ status }: TaskStatusBadgeProps) {
  const config = statusConfig[status];
  return <Badge color={config.color}>{config.label}</Badge>;
}
