import { Dialog, Button, TextField, TextArea, Flex, Text } from "@radix-ui/themes";
import { useState } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { useCreateTaskMutation } from "../../hooks/useMutations";

interface CreateTaskModalProps {
  boardId: string;
  onSuccess?: () => void;
}

export function CreateTaskModal({ boardId, onSuccess }: CreateTaskModalProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const account = useCurrentAccount();
  const createTask = useCreateTaskMutation();

  const handleSubmit = async () => {
    if (!name.trim() || !dueDate || !account) return;

    try {
      const dueDateTimestamp = new Date(dueDate).getTime();
      
      await createTask.mutateAsync({
        boardId,
        name: name.trim(),
        description: description.trim(),
        dueDate: dueDateTimestamp,
      });
      
      setName("");
      setDescription("");
      setDueDate("");
      setOpen(false);
      onSuccess?.();
    } catch (error) {
      console.error("Failed to create task:", error);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger>
        <Button>Create Task</Button>
      </Dialog.Trigger>

      <Dialog.Content style={{ maxWidth: 450 }}>
        <Dialog.Title>Create New Task</Dialog.Title>
        <Dialog.Description size="2" mb="4">
          Add a new task to this workshop.
        </Dialog.Description>

        <Flex direction="column" gap="3">
          <label>
            <Text as="div" size="2" mb="1" weight="bold">
              Task Name
            </Text>
            <TextField.Root
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Design landing page"
            />
          </label>

          <label>
            <Text as="div" size="2" mb="1" weight="bold">
              Description
            </Text>
            <TextArea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the task..."
              rows={3}
            />
          </label>

          <label>
            <Text as="div" size="2" mb="1" weight="bold">
              Due Date
            </Text>
            <TextField.Root
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </label>
        </Flex>

        <Flex gap="3" mt="4" justify="end">
          <Dialog.Close>
            <Button variant="soft" color="gray">
              Cancel
            </Button>
          </Dialog.Close>
          <Button
            onClick={handleSubmit}
            disabled={!name.trim() || !dueDate || !account || createTask.isPending}
          >
            {createTask.isPending ? "Creating..." : "Create Task"}
          </Button>
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  );
}
