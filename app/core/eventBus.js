/*
 * =======================================================
 * @namespace app.core.eventBus
 * @version 1.0.0+260211-0504
 * @description Simple event bus for decoupled communication
 * @code_lines 44
 * =======================================================
 */
export class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
    return () => this.off(event, callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }

  emit(event, data = null) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (e) {
          console.error(`Event ${event} handler error:`, e);
        }
      });
    }
  }

  clear() {
    this.listeners.clear();
  }
}
// eof