import { Card, Flex, Heading, Text, Button, Box, Select } from "@radix-ui/themes";
import { Task, TaskStatus } from "../../types";
import { TaskStatusBadge } from "./TaskStatusBadge";
import { formatDate, shortenAddress } from "../../utils";
import { useUpdateTaskStatusMutation } from "../../hooks/useMutations";

interface TaskCardProps {
  task: Task;
  boardId: string;
  onSubtasksClick?: () => void;
}

export function TaskCard({ task, boardId, onSubtasksClick }: TaskCardProps) {
  const updateStatus = useUpdateTaskStatusMutation();

  const handleStatusChange = async (newStatus: string) => {
    await updateStatus.mutateAsync({
      boardId,
      taskId: task.id,
      newStatus: parseInt(newStatus) as TaskStatus,
    });
  };

  return (
    <Card style={{ padding: "1.5rem" }}>
      <Flex direction="column" gap="3">
        <Flex justify="between" align="start">
          <Box>
            <Heading size="4">{task.name}</Heading>
            <Text size="1" color="gray">
              Created by: {shortenAddress(task.createdBy)}
            </Text>
          </Box>
          <TaskStatusBadge status={task.status} />
        </Flex>

        <Text color="gray" size="2">
          {task.description}
        </Text>

        <Flex gap="3" align="center">
          <Text size="1" color="gray">
            Due: {formatDate(task.dueDate)}
          </Text>
          {task.subtasks.length > 0 && (
            <Text size="1" color="blue">
              {task.subtasks.length} subtask(s)
            </Text>
          )}
        </Flex>

        <Flex gap="2" align="center">
          <Select.Root value={task.status.toString()} onValueChange={handleStatusChange}>
            <Select.Trigger style={{ flex: 1 }} />
            <Select.Content>
              <Select.Item value={TaskStatus.TODO.toString()}>To Do</Select.Item>
              <Select.Item value={TaskStatus.IN_PROGRESS.toString()}>In Progress</Select.Item>
              <Select.Item value={TaskStatus.REVIEW.toString()}>Review</Select.Item>
              <Select.Item value={TaskStatus.DONE.toString()}>Done</Select.Item>
            </Select.Content>
          </Select.Root>

          {task.subtasks.length > 0 && (
            <Button variant="soft" onClick={onSubtasksClick}>
              View Subtasks
            </Button>
          )}
        </Flex>

        {task.participants.length > 0 && (
          <Box>
            <Text size="1" weight="bold" color="gray">
              Participants:
            </Text>
            <Flex gap="1" wrap="wrap" mt="1">
              {task.participants.map((p: string) => (
                <Text key={p} size="1" style={{ 
                  padding: "0.25rem 0.5rem", 
                  backgroundColor: "var(--gray-3)", 
                  borderRadius: "4px" 
                }}>
                  {shortenAddress(p)}
                </Text>
              ))}
            </Flex>
          </Box>
        )}
      </Flex>
    </Card>
  );
}
