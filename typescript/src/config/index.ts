/**
 * SyncFlow Configuration
 * Contract addresses, module names, and network settings
 */

// ============ NETWORK CONFIGURATION ============

export type Network = "localnet" | "devnet" | "testnet" | "mainnet";

export interface NetworkConfig {
  name: Network;
  rpcUrl: string;
}

const NETWORKS: Record<Network, NetworkConfig> = {
  localnet: {
    name: "localnet",
    rpcUrl: "http://127.0.0.1:9000",
  },
  devnet: {
    name: "devnet",
    rpcUrl: "https://fullnode.devnet.sui.io:443",
  },
  testnet: {
    name: "testnet",
    rpcUrl: "https://fullnode.testnet.sui.io:443",
  },
  mainnet: {
    name: "mainnet",
    rpcUrl: "https://fullnode.mainnet.sui.io:443",
  },
};

// ============ CONTRACT CONFIGURATION ============

export interface SyncFlowConfig {
  network: Network;
  packageId: string;
}

export const DEFAULT_SYNCFLOW_CONFIG: SyncFlowConfig = {
  network: "testnet",
  packageId: "0xcc1e808e81553da5916b9df7cde6cb61857a622e19201bea393d76a713d75739",
};

// ============ MODULE NAMES ============

export const MODULES = {
  BOARD: "board",
  TASK: "task",
  PERMISSIONS: "permissions",
  MODELS: "models",
} as const;

// ============ FUNCTION NAMES ============

export const BOARD_FUNCTIONS = {
  CREATE_BOARD: "create_board",
  UPDATE_BOARD: "update_board",
  ADD_ADMIN: "add_admin",
  REMOVE_ADMIN: "remove_admin",
  ADD_CONTRIBUTOR: "add_contributor",
  REMOVE_CONTRIBUTOR: "remove_contributor",
} as const;

export const TASK_FUNCTIONS = {
  CREATE_TASK: "create_task",
  UPDATE_TASK: "update_task",
  UPDATE_TASK_STATUS: "update_task_status",
  DELETE_TASK: "delete_task",
  ADD_PARTICIPANT: "add_participant",
  REMOVE_PARTICIPANT: "remove_participant",
  CREATE_SUBTASK: "create_subtask",
  UPDATE_SUBTASK: "update_subtask",
  TOGGLE_SUBTASK_STATUS: "toggle_subtask_status",
  DELETE_SUBTASK: "delete_subtask",
} as const;

// ============ SPECIAL ADDRESSES ============

export const SPECIAL_ADDRESSES = {
  CLOCK: "0x6", // Sui Clock singleton
  SYSTEM: "0x1",
} as const;

// ============ ERROR CODES ============

export const ERROR_CODES = {
  // Board module
  ENotAdmin: 201,
  ECannotRemoveOwner: 202,
  ETaskNotFound: 203,

  // Task module
  EInvalidStatus: 300,
  EParticipantNotFound: 302,
  ESubtaskNotFound: 303,

  // Permissions module
  ENotAdminPerm: 100,
  ENotContributorPerm: 101,
  ENotAuthorized: 102,
} as const;

// ============ HELPER FUNCTIONS ============

export function getNetworkConfig(network: Network): NetworkConfig {
  return NETWORKS[network];
}

export function getModuleAddress(packageId: string, moduleName: string): string {
  return `${packageId}::${moduleName}`;
}

export function getFunctionAddress(
  packageId: string,
  moduleName: string,
  functionName: string
): string {
  return `${packageId}::${moduleName}::${functionName}`;
}
