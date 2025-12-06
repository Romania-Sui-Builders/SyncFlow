import { Flex, Heading, Button, Box } from "@radix-ui/themes";
import { ConnectButton } from "@mysten/dapp-kit";
import { Link } from "react-router-dom";

export function Header() {
  return (
    <Box
      style={{
        borderBottom: "1px solid var(--gray-5)",
        padding: "1rem 2rem",
        backgroundColor: "var(--color-background)",
      }}
    >
      <Flex justify="between" align="center">
        <Link to="/" style={{ textDecoration: "none" }}>
          <Heading size="6" style={{ color: "var(--accent-9)" }}>
            SyncFlow
          </Heading>
        </Link>

        <Flex gap="4" align="center">
          <Link to="/">
            <Button variant="ghost">Dashboard</Button>
          </Link>
          <ConnectButton />
        </Flex>
      </Flex>
    </Box>
  );
}
