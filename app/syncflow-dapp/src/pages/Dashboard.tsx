import { Flex, Heading, Text, Grid, Box, Callout } from "@radix-ui/themes";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { BoardCard } from "../components/Board/BoardCard";
import { CreateBoardModal } from "../components/Board/CreateBoardModal";
import { useLocalBoards } from "../hooks/useLocalBoards";
import { InfoCircledIcon } from "@radix-ui/react-icons";

export function Dashboard() {
  const account = useCurrentAccount();
  const { boards, isLoading } = useLocalBoards();

  if (!account) {
    return (
      <Flex direction="column" align="center" justify="center" style={{ minHeight: "60vh" }}>
        <Heading size="6" mb="2">Welcome to SyncFlow</Heading>
        <Text color="gray" size="3">
          Connect your wallet to get started
        </Text>
      </Flex>
    );
  }

  if (isLoading) {
    return (
      <Flex direction="column" align="center" justify="center" style={{ minHeight: "60vh" }}>
        <Heading size="6" mb="2">Loading your workshops...</Heading>
        <Text color="gray" size="3">
          Recovering boards from the blockchain
        </Text>
      </Flex>
    );
  }

  return (
    <Flex direction="column" gap="4">
      <Flex justify="between" align="center">
        <Box>
          <Heading size="8">Dashboard</Heading>
          <Text color="gray" size="3">
            Manage your workshops and tasks
          </Text>
        </Box>
        <CreateBoardModal />
      </Flex>

      <Callout.Root color="blue">
        <Callout.Icon>
          <InfoCircledIcon />
        </Callout.Icon>
        <Callout.Text>
          <strong>Ready to go!</strong> Contracts are deployed on testnet. Click "Create Workshop" to get started.
        </Callout.Text>
      </Callout.Root>

      {boards.length === 0 ? (
        <Flex
          direction="column"
          align="center"
          justify="center"
          style={{
            padding: "4rem",
            border: "2px dashed var(--gray-6)",
            borderRadius: "8px",
          }}
        >
          <Heading size="4" mb="2">No Workshops Yet</Heading>
          <Text color="gray" mb="4">
            Create your first workshop to get started
          </Text>
          <CreateBoardModal />
        </Flex>
      ) : (
        <Grid columns={{ initial: "1", md: "2", lg: "3" }} gap="4">
          {boards.map((board) => (
            <BoardCard key={board.id} board={board} />
          ))}
        </Grid>
      )}
    </Flex>
  );
}
