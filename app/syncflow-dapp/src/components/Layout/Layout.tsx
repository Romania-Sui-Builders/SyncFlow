import { Box, Container } from "@radix-ui/themes";
import { Header } from "./Header";
import { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <Box style={{ minHeight: "100vh", backgroundColor: "var(--gray-1)" }}>
      <Header />
      <Container size="4" style={{ padding: "2rem" }}>
        {children}
      </Container>
    </Box>
  );
}
