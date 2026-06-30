import { EventEmitter } from 'events';

// Create a singleton instance to share across API routes
class EventBus extends EventEmitter {
  constructor() {
    super();
    // Allow unlimited listeners to avoid memory leak warnings on high traffic
    this.setMaxListeners(0);
  }

  broadcast(eventType: string, data: any) {
    this.emit('broadcast', { type: eventType, payload: data });
  }
}

// Ensure the same event bus is used across Next.js hot reloads in dev
const globalForEventBus = globalThis as unknown as {
  eventBus: EventBus | undefined;
};

export const eventBus = globalForEventBus.eventBus ?? new EventBus();

if (process.env.NODE_ENV !== 'production') globalForEventBus.eventBus = eventBus;
