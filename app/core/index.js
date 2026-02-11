/*
 * =======================================================
 * @namespace app.core.index
 * @version 1.0.0+260211-0307
 * @description Core module exports
 * @code_lines 32
 * =======================================================
 */
export { appState } from './state.js';
export { EventBus } from './eventBus.js';
export { toDayId, formatDate, debounce, monthToIndex } from './utils.js';
export { dev } from './dev.js';

// Convenience export for common utilities
export const core = {
  state: null,
  events: null,
  utils: null,
  dev: null
};

// Initialize convenience object after imports
import { appState } from './state.js';
import { EventBus } from './eventBus.js';
import { toDayId, formatDate, debounce, monthToIndex } from './utils.js';
import { dev } from './dev.js';

core.state = appState;
core.events = new EventBus();
core.utils = { toDayId, formatDate, debounce, monthToIndex };
core.dev = dev;
// eof