import { useEffect, useState } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { Board } from "../types";
import { recoverUserBoards } from "../utils/boardRecovery";

export function useLocalBoards() {
  const account = useCurrentAccount();
  const [boards, setBoards] = useState<Board[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load boards from blockchain only (no localStorage)
  useEffect(() => {
    if (!account) {
      setBoards([]);
      setIsLoading(false);
      return;
    }

    const loadBoards = async () => {
      try {
        console.log("Loading boards from blockchain for", account.address);
        const recovered = await recoverUserBoards(account.address);
        
        // Remove duplicates by ID
        const uniqueBoards = Array.from(
          new Map(recovered.map(board => [board.id, board])).values()
        );
        
        console.log(`Loaded ${uniqueBoards.length} unique boards from blockchain`);
        setBoards(uniqueBoards);
      } catch (error) {
        console.error("Failed to load boards:", error);
        setBoards([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadBoards();
  }, [account]);

  // Add a new board (updates local state, will be synced on next page load)
  const addBoard = (board: Board) => {
    setBoards((prev) => {
      // Avoid duplicates
      const exists = prev.some((b) => b.id === board.id);
      if (exists) return prev;
      return [...prev, board];
    });
  };

  return { boards, addBoard, isLoading };
}
