import { useParams, useNavigate } from "react-router-dom";
import { Flex, Heading, Text, Button, Grid, Box, Tabs, Callout } from "@radix-ui/themes";
import { ArrowLeftIcon, InfoCircledIcon } from "@radix-ui/react-icons";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { TaskCard } from "../components/Task/TaskCard";
import { CreateTaskModal } from "../components/Task/CreateTaskModal";
import { useLocalBoards } from "../hooks/useLocalBoards";
import { useBoardTasks } from "../hooks/useQueries";
import { TaskStatus } from "../types";

export function WorkshopPage() {
  const { boardId } = useParams<{ boardId: string }>();
  const navigate = useNavigate();
  const account = useCurrentAccount();
  const { boards, isLoading: isBoardsLoading } = useLocalBoards();
  const { data: tasks = [] } = useBoardTasks(boardId);

  // Find the board from local state
  const board = boards.find((b) => b.id === boardId) || null;

  if (!account) {
    return (
      <Flex direction="column" align="center" justify="center" style={{ minHeight: "60vh" }}>
        <Heading size="6" mb="2">Authentication Required</Heading>
        <Text color="gray" size="3">
          Connect your wallet to view this workshop
        </Text>
      </Flex>
    );
  }

  if (isBoardsLoading) {
    return (
      <Flex direction="column" align="center" justify="center" style={{ minHeight: "60vh" }}>
        <Heading size="6" mb="2">Loading workshop...</Heading>
        <Text color="gray" size="3">
          Recovering board from blockchain
        </Text>
      </Flex>
    );
  }

  if (!board) {
    return (
      <Flex direction="column" align="center" justify="center" style={{ minHeight: "60vh" }}>
        <Heading size="6" mb="2">Workshop Not Found</Heading>
        <Text color="gray" size="3" mb="4">
          This workshop doesn't exist or you don't have access to it
        </Text>
        <Button onClick={() => navigate("/")}>Back to Dashboard</Button>
      </Flex>
    );
  }

  const todoTasks = tasks.filter((t: any) => t.status === TaskStatus.TODO);
  const inProgressTasks = tasks.filter((t: any) => t.status === TaskStatus.IN_PROGRESS);
  const reviewTasks = tasks.filter((t: any) => t.status === TaskStatus.REVIEW);
  const doneTasks = tasks.filter((t: any) => t.status === TaskStatus.DONE);

  return (
    <Flex direction="column" gap="4">
      <Flex justify="between" align="center">
        <Flex align="center" gap="3">
          <Button variant="ghost" onClick={() => navigate("/")}>
            <ArrowLeftIcon />
          </Button>
          <Box>
            <Heading size="8">{board.name}</Heading>
            <Text color="gray" size="3">
              {board.description}
            </Text>
          </Box>
        </Flex>
        <CreateTaskModal boardId={boardId!} />
      </Flex>

      <Callout.Root color="green">
        <Callout.Icon>
          <InfoCircledIcon />
        </Callout.Icon>
        <Callout.Text>
          <strong>Ready!</strong> This board is loaded from the blockchain.
        </Callout.Text>
      </Callout.Root>

      <Tabs.Root defaultValue="all">
        <Tabs.List>
          <Tabs.Trigger value="all">All ({tasks.length})</Tabs.Trigger>
          <Tabs.Trigger value="todo">To Do ({todoTasks.length})</Tabs.Trigger>
          <Tabs.Trigger value="progress">In Progress ({inProgressTasks.length})</Tabs.Trigger>
          <Tabs.Trigger value="review">Review ({reviewTasks.length})</Tabs.Trigger>
          <Tabs.Trigger value="done">Done ({doneTasks.length})</Tabs.Trigger>
        </Tabs.List>

        <Box pt="4">
          <Tabs.Content value="all">
            {tasks.length === 0 ? (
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
                <Heading size="4" mb="2">No Tasks Yet</Heading>
                <Text color="gray" mb="4">
                  Create your first task to get started
                </Text>
                <CreateTaskModal boardId={boardId!} />
              </Flex>
            ) : (
              <Grid columns={{ initial: "1", md: "2" }} gap="4">
                {tasks.map((task: any) => (
                  <TaskCard key={task.id} task={task} boardId={boardId!} />
                ))}
              </Grid>
            )}
          </Tabs.Content>

          <Tabs.Content value="todo">
            <Grid columns={{ initial: "1", md: "2" }} gap="4">
              {todoTasks.map((task: any) => (
                <TaskCard key={task.id} task={task} boardId={boardId!} />
              ))}
            </Grid>
          </Tabs.Content>

          <Tabs.Content value="progress">
            <Grid columns={{ initial: "1", md: "2" }} gap="4">
              {inProgressTasks.map((task: any) => (
                <TaskCard key={task.id} task={task} boardId={boardId!} />
              ))}
            </Grid>
          </Tabs.Content>

          <Tabs.Content value="review">
            <Grid columns={{ initial: "1", md: "2" }} gap="4">
              {reviewTasks.map((task: any) => (
                <TaskCard key={task.id} task={task} boardId={boardId!} />
              ))}
            </Grid>
          </Tabs.Content>

          <Tabs.Content value="done">
            <Grid columns={{ initial: "1", md: "2" }} gap="4">
              {doneTasks.map((task: any) => (
                <TaskCard key={task.id} task={task} boardId={boardId!} />
              ))}
            </Grid>
          </Tabs.Content>
        </Box>
      </Tabs.Root>
    </Flex>
  );
}
