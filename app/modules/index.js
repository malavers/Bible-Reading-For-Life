/*
 * =======================================================
 * @namespace app.modules.index
 * @version 1.0.0+260211-0321
 * @description Business logic module exports
 * @code_lines 32
 * =======================================================
 */
export { buildSchedule, getVerseCount } from './scheduler.js';
export { importFromPaste } from './parser.js';
export { computeAllGrowth } from './growth.js';
export { evaluateMilestones } from './milestones.js';

// Convenience export
export const modules = {
  scheduler: null,
  parser: null,
  growth: null,
  milestones: null
};

// Initialize after imports
import { buildSchedule, getVerseCount } from './scheduler.js';
import { importFromPaste } from './parser.js';
import { computeAllGrowth } from './growth.js';
import { evaluateMilestones } from './milestones.js';

modules.scheduler = { buildSchedule, getVerseCount };
modules.parser = { importFromPaste };
modules.growth = { computeAllGrowth };
modules.milestones = { evaluateMilestones };
// eof