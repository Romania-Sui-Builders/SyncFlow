/**
 * SyncFlow React Context
 * Provides SyncFlowClient to the app
 */

import React, { createContext, useContext, useMemo, ReactNode } from "react";
import { SyncFlowClient } from "../client/SyncFlowClient";

interface SyncFlowContextType {
  client: SyncFlowClient;
  packageId: string;
}

const SyncFlowContext = createContext<SyncFlowContextType | undefined>(undefined);

export interface SyncFlowProviderProps {
  children: ReactNode;
  packageId?: string;
}

export function SyncFlowProvider({ children, packageId }: SyncFlowProviderProps): React.ReactElement {
  const contextValue = useMemo<SyncFlowContextType>(() => {
    const client = new SyncFlowClient(packageId);
    return {
      client,
      packageId: client.getPackageId(),
    };
  }, [packageId]);

  return (
    <SyncFlowContext.Provider value={contextValue}>
      {children}
    </SyncFlowContext.Provider>
  );
}

export function useSyncFlowContext(): SyncFlowContextType {
  const context = useContext(SyncFlowContext);
  if (!context) {
    throw new Error(
      "useSyncFlowContext must be used within SyncFlowProvider"
    );
  }
  return context;
}

export function useSyncFlowClient(): SyncFlowClient {
  return useSyncFlowContext().client;
}

export function useSyncFlowPackageId(): string {
  return useSyncFlowContext().packageId;
}
