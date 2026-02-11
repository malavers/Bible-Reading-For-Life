/*
 * =======================================================
 * @namespace app.data.index
 * @version 1.0.0+260211-0322
 * @description @code_lines 18
 * @code_lines 32
 * =======================================================
 */
export { LABELS } from './labels.js';
export { BIBLE_MAP } from './bibleMap.js';
export { GROWTH_AREA_DEFINITIONS, GROWTH_DEFINITIONS } from './growthDefinitions.js';
export { MILESTONE_DEFINITIONS } from './milestoneDefinitions.js';

// Convenience export
export const data = {
  labels: null,
  bibleMap: null,
  growthDefinitions: null,
  milestoneDefinitions: null
};

// Initialize after imports
import { LABELS } from './labels.js';
import { BIBLE_MAP } from './bibleMap.js';
import { GROWTH_AREA_DEFINITIONS, GROWTH_DEFINITIONS } from './growthDefinitions.js';
import { MILESTONE_DEFINITIONS } from './milestoneDefinitions.js';

data.labels = LABELS;
data.bibleMap = BIBLE_MAP;
data.growthDefinitions = { GROWTH_AREA_DEFINITIONS, GROWTH_DEFINITIONS };
data.milestoneDefinitions = MILESTONE_DEFINITIONS;
// eof