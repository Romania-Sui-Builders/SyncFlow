import { Card, Flex, Heading, Text, Button, Badge } from "@radix-ui/themes";
import { Board } from "../../types";
import { Link } from "react-router-dom";
import { formatDate } from "../../utils";

interface BoardCardProps {
  board: Board;
}

export function BoardCard({ board }: BoardCardProps) {
  return (
    <Card style={{ padding: "1.5rem" }}>
      <Flex direction="column" gap="3">
        <Flex justify="between" align="start">
          <Heading size="5">{board.name}</Heading>
          <Badge color="blue">{board.taskIds.length} Tasks</Badge>
        </Flex>

        <Text color="gray" size="2">
          {board.description}
        </Text>

        <Flex gap="2" style={{ fontSize: "0.875rem", color: "var(--gray-11)" }}>
          <Text size="1">
            Created: {formatDate(board.createdAt)}
          </Text>
        </Flex>

        <Flex gap="2" mt="2">
          <Link to={`/board/${board.id}`} style={{ flex: 1 }}>
            <Button style={{ width: "100%" }}>Open Workshop</Button>
          </Link>
        </Flex>
      </Flex>
    </Card>
  );
}
