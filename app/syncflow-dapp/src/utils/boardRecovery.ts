import { SuiClient } from "@mysten/sui/client";
import { getNetworkConfig, DEFAULT_SYNCFLOW_CONFIG } from "../../../../typescript/src/config/index";
import { Board } from "../types";

/**
 * Recover boards created by the current user from on-chain events
 * Query recent transactions and extract board creation events
 */
export async function recoverUserBoards(userAddress: string): Promise<Board[]> {
  try {
    const config = getNetworkConfig(DEFAULT_SYNCFLOW_CONFIG.network);
    const suiClient = new SuiClient({ url: config.rpcUrl });

    const boards: Board[] = [];
    const seenIds = new Set<string>();
    let hasMore = true;
    let cursor: string | undefined;
    let totalTxsChecked = 0;

    console.log(`Starting board recovery for user ${userAddress}`);

    // Query transactions in batches until we've checked enough
    while (hasMore && totalTxsChecked < 500) {
      try {
        const txs = await suiClient.queryTransactionBlocks({
          filter: { 
            FromAddress: userAddress
          },
          options: { 
            showEffects: true,
            showObjectChanges: true,
          },
          limit: 50,
          cursor: cursor,
        });

        totalTxsChecked += txs.data.length;
        console.log(`Checked ${txs.data.length} more transactions (total: ${totalTxsChecked})`);

        // Look for transactions that created objects
        for (const txBlock of txs.data) {
          if (!txBlock.effects?.created || txBlock.effects.created.length === 0) {
            continue;
          }

          // Extract board objects from created objects
          for (const created of txBlock.effects.created) {
            const objectId = created.reference.objectId;
            
            // Avoid duplicates
            if (seenIds.has(objectId)) continue;
            seenIds.add(objectId);

            try {
              const obj = await suiClient.getObject({
                id: objectId,
                options: { showContent: true },
              });

              if (!obj.data?.content || obj.data.content.dataType !== "moveObject") {
                continue;
              }

              const content = obj.data.content as any;
              const type = obj.data.type || "";
              
              // Check if this is a Board object - should have owner, name, description, task_ids
              if (
                type.includes("Board") ||
                (content.fields?.name && 
                 content.fields?.description && 
                 content.fields?.owner &&
                 content.fields?.task_ids !== undefined)
              ) {
                const board: Board = {
                  id: objectId,
                  name: content.fields.name || "Untitled",
                  description: content.fields.description || "",
                  owner: content.fields.owner,
                  taskIds: content.fields.task_ids || [],
                  createdAt: content.fields.created_at || Date.now(),
                  updatedAt: content.fields.updated_at || Date.now(),
                };
                
                console.log(`✓ Found board: ${board.name} (${objectId.slice(0, 10)}...)`);
                boards.push(board);
              }
            } catch (error) {
              console.debug("Error fetching object:", objectId);
            }
          }
        }

        // Check if there are more results
        hasMore = txs.hasNextPage;
        cursor = txs.nextCursor ?? undefined;
        
        if (!hasMore) {
          console.log(`✓ Finished: Found ${boards.length} boards after checking ${totalTxsChecked} transactions`);
        }
      } catch (error) {
        console.error("Error querying transactions:", error);
        hasMore = false;
      }
    }

    return boards;
  } catch (error) {
    console.error("Failed to recover user boards:", error);
    return [];
  }
}
