import { Dialog, Button, TextField, TextArea, Flex, Text, Callout } from "@radix-ui/themes";
import { useState } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { useCreateBoardMutation } from "../../hooks/useMutations";
import { ExclamationTriangleIcon, CheckCircledIcon } from "@radix-ui/react-icons";

interface CreateBoardModalProps {
  onSuccess?: () => void;
}

export function CreateBoardModal({ onSuccess }: CreateBoardModalProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const account = useCurrentAccount();
  const createBoard = useCreateBoardMutation();

  const handleSubmit = async () => {
    if (!name.trim() || !account) return;

    try {
      await createBoard.mutateAsync({
        name: name.trim(),
        description: description.trim(),
      });
      
      console.log("✓ Board created on-chain!");
      
      setName("");
      setDescription("");
      setOpen(false);
      onSuccess?.();
      
      // Wait a bit for the blockchain to confirm, then navigate to the board
      setTimeout(() => {
        // Reload to get the board from blockchain, then navigate
        window.location.href = "/";
        // After reload, user can click on their new board
      }, 2000);
    } catch (error) {
      console.error("Failed to create board:", error);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger>
        <Button size="3">Create Workshop</Button>
      </Dialog.Trigger>

      <Dialog.Content style={{ maxWidth: 450 }}>
        <Dialog.Title>Create New Workshop</Dialog.Title>
        <Dialog.Description size="2" mb="4">
          Create a new workshop to organize your tasks.
        </Dialog.Description>

        {createBoard.isError && (
          <Callout.Root color="red" mb="4">
            <Callout.Icon>
              <ExclamationTriangleIcon />
            </Callout.Icon>
            <Callout.Text>
              {createBoard.error instanceof Error 
                ? createBoard.error.message 
                : "Failed to create workshop"}
            </Callout.Text>
          </Callout.Root>
        )}

        {createBoard.isSuccess && (
          <Callout.Root color="green" mb="4">
            <Callout.Icon>
              <CheckCircledIcon />
            </Callout.Icon>
            <Callout.Text>
              Workshop created successfully!
            </Callout.Text>
          </Callout.Root>
        )}

        <Flex direction="column" gap="3">
          <label>
            <Text as="div" size="2" mb="1" weight="bold">
              Workshop Name
            </Text>
            <TextField.Root
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Q1 Product Launch"
            />
          </label>

          <label>
            <Text as="div" size="2" mb="1" weight="bold">
              Description
            </Text>
            <TextArea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your workshop..."
              rows={4}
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
            disabled={!name.trim() || !account || createBoard.isPending}
          >
            {createBoard.isPending ? "Creating..." : "Create Workshop"}
          </Button>
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  );
}
