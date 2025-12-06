/**
 * SyncFlow Client Singleton
 * Wrapper around the TypeScript SDK SyncFlowClient
 */

import { SuiClient } from "@mysten/sui/client";
import { Transaction } from "@mysten/sui/transactions";
import { Board, Task, Subtask, TaskStatus } from "../types/index";

// This will work once the SDK is properly installed
// For now, we create a minimal implementation that can be extended

export interface BoardFields {
  id: {
    id: string;
  };
  name: string;
  description: string;
  owner: string;
  admins: {
    id: string;
    size: string;
  };
  contributors: {
    id: string;
    size: string;
  };
  task_ids: string[];
  created_at: string;
  updated_at: string;
}

export interface TaskFields {
  id: {
    id: string;
  };
  board_id: string;
  name: string;
  description: string;
  status: number;
  participants: string[];
  created_by: string;
  due_date: string;
  created_at: string;
  updated_at: string;
  subtasks: string[];
}

export class SyncFlowClient {
  private suiClient: SuiClient;
  private packageId: string;
  private network: "localnet" | "devnet" | "testnet" | "mainnet" = "testnet";

  constructor(packageId?: string, network?: "localnet" | "devnet" | "testnet" | "mainnet") {
    this.packageId = packageId || "0xa8432da223503968a2c93317ca027aa49c222eeca2ea5cd56fb37a4139fe1452";
    this.network = network || "testnet";

    const rpcUrls: Record<string, string> = {
      localnet: "http://127.0.0.1:9000",
      devnet: "https://fullnode.devnet.sui.io:443",
      testnet: "https://fullnode.testnet.sui.io:443",
      mainnet: "https://fullnode.mainnet.sui.io:443",
    };

    this.suiClient = new SuiClient({
      url: rpcUrls[this.network],
    });
  }

  // ========== BOARD QUERIES ==========

  async getBoard(boardId: string): Promise<Board | null> {
    try {
      const response = await this.suiClient.getObject({
        id: boardId,
        options: { showContent: true },
      });

      if (!response.data?.content || response.data.content.dataType !== "moveObject") {
        return null;
      }

      const fields = (response.data.content as any).fields as unknown as BoardFields;
      return this.transformBoard(boardId, fields);
    } catch (error) {
      console.error("Error fetching board:", error);
      return null;
    }
  }

  async getBoardsByOwner(ownerAddress: string): Promise<Board[]> {
    try {
      // Query for BoardCreated events to find boards owned by the user
      // Board objects are shared, so we query events instead of getOwnedObjects
      const response = await this.suiClient.queryEvents({
        query: {
          MoveEventType: `${this.packageId}::board::BoardCreated`,
        },
      });

      const boardIds: string[] = [];
      const boards: Board[] = [];

      // Extract board IDs from BoardCreated events
      for (const event of response.data) {
        const boardId = (event.parsedJson as any)?.board_id;
        const owner = (event.parsedJson as any)?.owner;
        
        // Only include boards created by this user
        if (boardId && owner === ownerAddress) {
          boardIds.push(boardId);
        }
      }

      // Fetch full board data for each ID
      for (const boardId of boardIds) {
        const board = await this.getBoard(boardId);
        if (board) {
          boards.push(board);
        }
      }

      console.log("Fetched boards for user:", ownerAddress, boards);
      return boards;
    } catch (error) {
      console.error("Error fetching boards by owner:", error);
      return [];
    }
  }

  async getBoardTasks(boardId: string): Promise<Task[]> {
    try {
      const board = await this.getBoard(boardId);
      if (!board) return [];

      const tasks = await Promise.all(
        board.taskIds.map((taskId) => this.getTask(taskId))
      );

      return tasks.filter((task): task is Task => task !== null);
    } catch (error) {
      console.error("Error fetching board tasks:", error);
      return [];
    }
  }

  // ========== TASK QUERIES ==========

  async getTask(taskId: string): Promise<Task | null> {
    try {
      const response = await this.suiClient.getObject({
        id: taskId,
        options: { showContent: true },
      });

      if (!response.data?.content || response.data.content.dataType !== "moveObject") {
        return null;
      }

      const fields = (response.data.content as any).fields as unknown as TaskFields;
      return this.transformTask(taskId, fields);
    } catch (error) {
      console.error("Error fetching task:", error);
      return null;
    }
  }

  async getTaskSubtasks(taskId: string): Promise<Subtask[]> {
    try {
      const task = await this.getTask(taskId);
      if (!task) return [];

      const subtasks = await Promise.all(
        task.subtasks.map((subtaskId) => this.getSubtask(subtaskId))
      );

      return subtasks.filter((subtask): subtask is Subtask => subtask !== null);
    } catch (error) {
      console.error("Error fetching subtasks:", error);
      return [];
    }
  }

  async getSubtask(subtaskId: string): Promise<Subtask | null> {
    try {
      const response = await this.suiClient.getObject({
        id: subtaskId,
        options: { showContent: true },
      });

      if (!response.data?.content || response.data.content.dataType !== "moveObject") {
        return null;
      }

      const fields = (response.data.content as any).fields as any;
      return {
        id: subtaskId,
        taskId: fields.task_id,
        name: fields.name,
        description: fields.description,
        completed: fields.completed || false,
      };
    } catch (error) {
      console.error("Error fetching subtask:", error);
      return null;
    }
  }

  // ========== TRANSACTION BUILDERS ==========

  async createBoardTx(name: string, description: string): Promise<Transaction> {
    const tx = new Transaction();
    
    // Build the transaction for creating a board
    // This will call the board::create_board function on chain
    tx.moveCall({
      target: `${this.packageId}::board::create_board`,
      arguments: [
        tx.pure.string(name),
        tx.pure.string(description),
        tx.object("0x6"), // Clock object
      ],
    });

    return tx;
  }

  async updateBoardTx(
    boardId: string,
    newName: string,
    newDescription: string
  ): Promise<Transaction> {
    const tx = new Transaction();

    tx.moveCall({
      target: `${this.packageId}::board::update_board`,
      arguments: [
        tx.object(boardId),
        tx.pure.string(newName),
        tx.pure.string(newDescription),
        tx.object("0x6"), // Clock object
      ],
    });

    return tx;
  }

  async deleteBoardTx(boardId: string): Promise<Transaction> {
    const tx = new Transaction();

    tx.moveCall({
      target: `${this.packageId}::board::delete_board`,
      arguments: [tx.object(boardId), tx.object("0x6")],
    });

    return tx;
  }

  async addAdminTx(boardId: string, userAddress: string): Promise<Transaction> {
    const tx = new Transaction();

    tx.moveCall({
      target: `${this.packageId}::board::add_admin`,
      arguments: [tx.object(boardId), tx.pure.address(userAddress), tx.object("0x6")],
    });

    return tx;
  }

  async removeAdminTx(boardId: string, userAddress: string): Promise<Transaction> {
    const tx = new Transaction();

    tx.moveCall({
      target: `${this.packageId}::board::remove_admin`,
      arguments: [tx.object(boardId), tx.pure.address(userAddress), tx.object("0x6")],
    });

    return tx;
  }

  async addContributorTx(boardId: string, userAddress: string): Promise<Transaction> {
    const tx = new Transaction();

    tx.moveCall({
      target: `${this.packageId}::board::add_contributor`,
      arguments: [tx.object(boardId), tx.pure.address(userAddress), tx.object("0x6")],
    });

    return tx;
  }

  async removeContributorTx(boardId: string, userAddress: string): Promise<Transaction> {
    const tx = new Transaction();

    tx.moveCall({
      target: `${this.packageId}::board::remove_contributor`,
      arguments: [tx.object(boardId), tx.pure.address(userAddress), tx.object("0x6")],
    });

    return tx;
  }

  async createTaskTx(
    boardId: string,
    name: string,
    description: string,
    dueDate: number
  ): Promise<Transaction> {
    const tx = new Transaction();

    tx.moveCall({
      target: `${this.packageId}::task::create_task`,
      arguments: [
        tx.object(boardId),
        tx.pure.string(name),
        tx.pure.string(description),
        tx.pure.u64(dueDate),
        tx.object("0x6"),
      ],
    });

    return tx;
  }

  async updateTaskTx(
    boardId: string,
    taskId: string,
    newName: string,
    newDescription: string,
    dueDate: number
  ): Promise<Transaction> {
    const tx = new Transaction();

    tx.moveCall({
      target: `${this.packageId}::task::update_task`,
      arguments: [
        tx.object(boardId),
        tx.object(taskId),
        tx.pure.string(newName),
        tx.pure.string(newDescription),
        tx.pure.u64(dueDate),
        tx.object("0x6"),
      ],
    });

    return tx;
  }

  async updateTaskStatusTx(
    boardId: string,
    taskId: string,
    newStatus: TaskStatus
  ): Promise<Transaction> {
    const tx = new Transaction();

    tx.moveCall({
      target: `${this.packageId}::task::update_task_status`,
      arguments: [
        tx.object(boardId),
        tx.object(taskId),
        tx.pure.u8(newStatus),
        tx.object("0x6"),
      ],
    });

    return tx;
  }

  async deleteTaskTx(boardId: string, taskId: string): Promise<Transaction> {
    const tx = new Transaction();

    tx.moveCall({
      target: `${this.packageId}::task::delete_task`,
      arguments: [tx.object(boardId), tx.object(taskId), tx.object("0x6")],
    });

    return tx;
  }

  async createSubtaskTx(
    boardId: string,
    taskId: string,
    name: string,
    description: string
  ): Promise<Transaction> {
    const tx = new Transaction();

    tx.moveCall({
      target: `${this.packageId}::task::create_subtask`,
      arguments: [
        tx.object(boardId),
        tx.object(taskId),
        tx.pure.string(name),
        tx.pure.string(description),
        tx.object("0x6"),
      ],
    });

    return tx;
  }

  async toggleSubtaskTx(
    boardId: string,
    taskId: string,
    subtaskId: string
  ): Promise<Transaction> {
    const tx = new Transaction();

    tx.moveCall({
      target: `${this.packageId}::task::toggle_subtask_status`,
      arguments: [tx.object(boardId), tx.object(taskId), tx.object(subtaskId), tx.object("0x6")],
    });

    return tx;
  }

  // ========== HELPERS ==========

  private transformBoard(boardId: string, fields: BoardFields): Board {
    return {
      id: boardId,
      name: fields.name,
      description: fields.description,
      owner: fields.owner,
      taskIds: fields.task_ids || [],
      createdAt: parseInt(fields.created_at) || 0,
      updatedAt: parseInt(fields.updated_at) || 0,
    };
  }

  private transformTask(taskId: string, fields: TaskFields): Task {
    return {
      id: taskId,
      boardId: fields.board_id,
      name: fields.name,
      description: fields.description,
      status: (fields.status as TaskStatus) || 0,
      participants: fields.participants || [],
      createdBy: fields.created_by,
      dueDate: parseInt(fields.due_date) || 0,
      createdAt: parseInt(fields.created_at) || 0,
      updatedAt: parseInt(fields.updated_at) || 0,
      subtasks: fields.subtasks || [],
    };
  }
}

// Singleton instance
let clientInstance: SyncFlowClient | null = null;

export function getSyncFlowClient(
  packageId?: string,
  network?: "localnet" | "devnet" | "testnet" | "mainnet"
): SyncFlowClient {
  if (!clientInstance) {
    clientInstance = new SyncFlowClient(packageId, network);
  }
  return clientInstance;
}
