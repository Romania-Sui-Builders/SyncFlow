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

    // Get recent transactions from this address
    const txs = await suiClient.queryTransactionBlocks({
      filter: { 
        FromAddress: userAddress
      },
      options: { 
        showEffects: true,
        showObjectChanges: true,
        showInput: true
      },
      limit: 100,
    });

    const boards: Board[] = [];
    const seenIds = new Set<string>();

    console.log(`Found ${txs.data.length} transactions for user ${userAddress}`);

    // Look for transactions that created objects
    for (const txBlock of txs.data) {
      if (!txBlock.effects?.created) {
        console.log("No created objects in this tx");
        continue;
      }

      console.log("Transaction has created objects:", txBlock.effects.created.length);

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
            console.log(`Object ${objectId.slice(0, 10)}...: not a moveObject`);
            continue;
          }

          const content = obj.data.content as any;
          const type = obj.data.type || "";
          
          console.log(`Object ${objectId.slice(0, 10)}...: type=${type}`);
          console.log(`  Fields:`, Object.keys(content.fields || {}));
          
          // Check if this is a Board object - should have owner, name, description, task_ids
          if (
            content.fields?.name && 
            content.fields?.description && 
            content.fields?.owner &&
            content.fields?.task_ids !== undefined
          ) {
            console.log("✓ Found Board object!");
            
            const board: Board = {
              id: objectId,
              name: content.fields.name || "Untitled",
              description: content.fields.description || "",
              owner: content.fields.owner,
              taskIds: content.fields.task_ids || [],
              createdAt: content.fields.created_at || Date.now(),
              updatedAt: content.fields.updated_at || Date.now(),
            };
            
            console.log("Recovered board:", board);
            boards.push(board);
          }
        } catch (error) {
          console.error("Error fetching created object:", objectId, error);
        }
      }
    }

    console.log(`Recovered ${boards.length} boards from blockchain`);
    return boards;
  } catch (error) {
    console.error("Failed to recover user boards:", error);
    return [];
  }
}
