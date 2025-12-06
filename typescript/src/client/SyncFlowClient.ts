/**
 * SyncFlow Client
 * Core client for querying and building transactions
 */

import { SuiClient } from "@mysten/sui/client";
import { Transaction } from "@mysten/sui/transactions";
import {
  getNetworkConfig,
  getFunctionAddress,
  MODULES,
  BOARD_FUNCTIONS,
  TASK_FUNCTIONS,
  SPECIAL_ADDRESSES,
  DEFAULT_SYNCFLOW_CONFIG,
} from "../config/index";
import {
  Board,
  Task,
  Subtask,
  BoardFields,
  TaskFields,
  SubtaskFields,
  TaskStatus,
} from "../types/index";

export class SyncFlowClient {
  private suiClient: SuiClient;
  private packageId: string;

  constructor(packageId?: string) {
    this.packageId = packageId || DEFAULT_SYNCFLOW_CONFIG.packageId;
    const network = DEFAULT_SYNCFLOW_CONFIG.network;
    const config = getNetworkConfig(network);

    this.suiClient = new SuiClient({
      url: config.rpcUrl,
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

      const fields = response.data.content.fields as unknown as BoardFields;
      return this.transformBoard(boardId, fields);
    } catch (error) {
      console.error("Error fetching board:", error);
      return null;
    }
  }

  async getBoardTasks(boardId: string): Promise<Task[]> {
    try {
      const board = await this.getBoard(boardId);
      if (!board) return [];

      const tasks = await Promise.all(board.taskIds.map((taskId) => this.getTask(taskId)));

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

      const fields = response.data.content.fields as unknown as TaskFields;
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
      console.error("Error fetching task subtasks:", error);
      return [];
    }
  }

  // ========== SUBTASK QUERIES ==========

  async getSubtask(subtaskId: string): Promise<Subtask | null> {
    try {
      const response = await this.suiClient.getObject({
        id: subtaskId,
        options: { showContent: true },
      });

      if (!response.data?.content || response.data.content.dataType !== "moveObject") {
        return null;
      }

      const fields = response.data.content.fields as unknown as SubtaskFields;
      return this.transformSubtask(subtaskId, fields);
    } catch (error) {
      console.error("Error fetching subtask:", error);
      return null;
    }
  }

  // ========== TRANSACTION BUILDERS ==========

  createBoardTx(name: string, description: string): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.BOARD, BOARD_FUNCTIONS.CREATE_BOARD),
      arguments: [tx.pure.string(name), tx.pure.string(description), tx.object(SPECIAL_ADDRESSES.CLOCK)],
    });

    return tx;
  }

  updateBoardTx(boardId: string, newName: string, newDescription: string): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.BOARD, BOARD_FUNCTIONS.UPDATE_BOARD),
      arguments: [
        tx.object(boardId),
        tx.pure.string(newName),
        tx.pure.string(newDescription),
        tx.object(SPECIAL_ADDRESSES.CLOCK),
      ],
    });

    return tx;
  }

  addAdminTx(boardId: string, userAddress: string): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.BOARD, BOARD_FUNCTIONS.ADD_ADMIN),
      arguments: [tx.object(boardId), tx.pure.address(userAddress), tx.object(SPECIAL_ADDRESSES.CLOCK)],
    });

    return tx;
  }

  removeAdminTx(boardId: string, userAddress: string): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.BOARD, BOARD_FUNCTIONS.REMOVE_ADMIN),
      arguments: [tx.object(boardId), tx.pure.address(userAddress), tx.object(SPECIAL_ADDRESSES.CLOCK)],
    });

    return tx;
  }

  addContributorTx(boardId: string, userAddress: string): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.BOARD, BOARD_FUNCTIONS.ADD_CONTRIBUTOR),
      arguments: [tx.object(boardId), tx.pure.address(userAddress), tx.object(SPECIAL_ADDRESSES.CLOCK)],
    });

    return tx;
  }

  removeContributorTx(boardId: string, userAddress: string): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.BOARD, BOARD_FUNCTIONS.REMOVE_CONTRIBUTOR),
      arguments: [tx.object(boardId), tx.pure.address(userAddress), tx.object(SPECIAL_ADDRESSES.CLOCK)],
    });

    return tx;
  }

  createTaskTx(boardId: string, name: string, description: string, dueDate: number): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.TASK, TASK_FUNCTIONS.CREATE_TASK),
      arguments: [
        tx.object(boardId),
        tx.pure.string(name),
        tx.pure.string(description),
        tx.pure.u64(dueDate),
        tx.object(SPECIAL_ADDRESSES.CLOCK),
      ],
    });

    return tx;
  }

  updateTaskTx(
    boardId: string,
    taskId: string,
    name: string,
    description: string,
    dueDate: number
  ): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.TASK, TASK_FUNCTIONS.UPDATE_TASK),
      arguments: [
        tx.object(boardId),
        tx.object(taskId),
        tx.pure.string(name),
        tx.pure.string(description),
        tx.pure.u64(dueDate),
        tx.object(SPECIAL_ADDRESSES.CLOCK),
      ],
    });

    return tx;
  }

  updateTaskStatusTx(boardId: string, taskId: string, newStatus: TaskStatus): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.TASK, TASK_FUNCTIONS.UPDATE_TASK_STATUS),
      arguments: [
        tx.object(boardId),
        tx.object(taskId),
        tx.pure.u8(newStatus),
        tx.object(SPECIAL_ADDRESSES.CLOCK),
      ],
    });

    return tx;
  }

  addParticipantTx(boardId: string, taskId: string, userAddress: string): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.TASK, TASK_FUNCTIONS.ADD_PARTICIPANT),
      arguments: [
        tx.object(boardId),
        tx.object(taskId),
        tx.pure.address(userAddress),
        tx.object(SPECIAL_ADDRESSES.CLOCK),
      ],
    });

    return tx;
  }

  removeParticipantTx(boardId: string, taskId: string, userAddress: string): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.TASK, TASK_FUNCTIONS.REMOVE_PARTICIPANT),
      arguments: [
        tx.object(boardId),
        tx.object(taskId),
        tx.pure.address(userAddress),
        tx.object(SPECIAL_ADDRESSES.CLOCK),
      ],
    });

    return tx;
  }

  createSubtaskTx(boardId: string, taskId: string, name: string, description: string): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.TASK, TASK_FUNCTIONS.CREATE_SUBTASK),
      arguments: [
        tx.object(boardId),
        tx.object(taskId),
        tx.pure.string(name),
        tx.pure.string(description),
        tx.object(SPECIAL_ADDRESSES.CLOCK),
      ],
    });

    return tx;
  }

  updateSubtaskTx(boardId: string, subtaskId: string, name: string, description: string): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.TASK, TASK_FUNCTIONS.UPDATE_SUBTASK),
      arguments: [
        tx.object(boardId),
        tx.object(subtaskId),
        tx.pure.string(name),
        tx.pure.string(description),
        tx.object(SPECIAL_ADDRESSES.CLOCK),
      ],
    });

    return tx;
  }

  toggleSubtaskStatusTx(boardId: string, subtaskId: string): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.TASK, TASK_FUNCTIONS.TOGGLE_SUBTASK_STATUS),
      arguments: [
        tx.object(boardId),
        tx.object(subtaskId),
        tx.object(SPECIAL_ADDRESSES.CLOCK),
      ],
    });

    return tx;
  }

  deleteTaskTx(boardId: string, taskId: string): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.TASK, TASK_FUNCTIONS.DELETE_TASK),
      arguments: [tx.object(boardId), tx.object(taskId), tx.object(SPECIAL_ADDRESSES.CLOCK)],
    });

    return tx;
  }

  deleteSubtaskTx(boardId: string, taskId: string, subtaskId: string): Transaction {
    const tx = new Transaction();

    tx.moveCall({
      target: getFunctionAddress(this.packageId, MODULES.TASK, TASK_FUNCTIONS.DELETE_SUBTASK),
      arguments: [
        tx.object(boardId),
        tx.object(taskId),
        tx.object(subtaskId),
        tx.object(SPECIAL_ADDRESSES.CLOCK),
      ],
    });

    return tx;
  }

  // ========== HELPER METHODS ==========

  private transformBoard(id: string, fields: BoardFields): Board {
    return {
      id,
      name: fields.name,
      description: fields.description,
      owner: fields.owner,
      taskIds: fields.task_ids,
      createdAt: Number(fields.created_at),
      updatedAt: Number(fields.updated_at),
    };
  }

  private transformTask(id: string, fields: TaskFields): Task {
    return {
      id,
      boardId: fields.board_id,
      name: fields.name,
      description: fields.description,
      status: fields.status as TaskStatus,
      participants: fields.participants,
      createdBy: fields.created_by,
      dueDate: Number(fields.due_date),
      createdAt: Number(fields.created_at),
      updatedAt: Number(fields.updated_at),
      subtasks: fields.subtasks,
    };
  }

  private transformSubtask(id: string, fields: SubtaskFields): Subtask {
    return {
      id,
      taskId: fields.task_id,
      name: fields.name,
      description: fields.description,
      completed: fields.completed,
    };
  }

  getSuiClient(): SuiClient {
    return this.suiClient;
  }

  getPackageId(): string {
    return this.packageId;
  }
}
