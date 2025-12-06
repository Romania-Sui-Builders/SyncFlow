/**
 * Event Listener Service
 * Listens to SyncFlow contract events
 */

import { SuiClient } from "@mysten/sui/client";
import { SyncFlowEvent } from "../types/index";

export type EventCallback = (event: SyncFlowEvent) => void;

export class EventListenerService {
  private suiClient: SuiClient;
  private listeners: Map<string, EventCallback[]> = new Map();
  private subscriptionIds: Set<string> = new Set();

  constructor(suiClient: SuiClient) {
    this.suiClient = suiClient;
  }

  /**
   * Subscribe to event type
   */
  subscribe(eventType: string, callback: EventCallback): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }
    this.listeners.get(eventType)!.push(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(eventType);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index > -1) {
          callbacks.splice(index, 1);
        }
      }
    };
  }

  /**
   * Unsubscribe from event type
   */
  unsubscribe(eventType: string, callback: EventCallback): void {
    const callbacks = this.listeners.get(eventType);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  /**
   * Unsubscribe all listeners for event type
   */
  unsubscribeAll(eventType: string): void {
    this.listeners.delete(eventType);
  }

  /**
   * Emit event to all listeners
   */
  private emit(eventType: string, event: SyncFlowEvent): void {
    const callbacks = this.listeners.get(eventType);
    if (callbacks) {
      callbacks.forEach((callback) => {
        try {
          callback(event);
        } catch (error) {
          console.error(`Error in event listener for ${eventType}:`, error);
        }
      });
    }
  }

  /**
   * Start listening to events from chain
   */
  async startListening(packageId: string, moduleName: string): Promise<void> {
    try {
      // Subscribe to events from the contract
      await this.suiClient.subscribeEvent({
        filter: {
          MoveModule: {
            package: packageId,
            module: moduleName,
          },
        },
        onMessage: (event) => {
          this.handleChainEvent(event);
        },
      });

      const subscriptionId = `${packageId}::${moduleName}`;
      this.subscriptionIds.add(subscriptionId);
    } catch (error) {
      console.error("Error starting event listener:", error);
    }
  }

  /**
   * Handle events from chain
   */
  private handleChainEvent(event: any): void {
    try {
      const parsedData = event.parsedJson as SyncFlowEvent;

      // Emit to appropriate listeners based on event type
      if ("board_id" in parsedData && "name" in parsedData) {
        this.emit("BoardCreated", parsedData);
      } else if ("task_id" in parsedData && "old_status" in parsedData) {
        this.emit("TaskStatusChanged", parsedData);
      } else if ("task_id" in parsedData && "participant" in parsedData) {
        this.emit("ParticipantAdded", parsedData);
      } else if ("subtask_id" in parsedData && "completed" in parsedData) {
        this.emit("SubtaskStatusToggled", parsedData);
      }
    } catch (error) {
      console.error("Error parsing chain event:", error);
    }
  }

  /**
   * Stop all listeners
   */
  stopListening(): void {
    this.subscriptionIds.clear();
    this.listeners.clear();
  }
}
