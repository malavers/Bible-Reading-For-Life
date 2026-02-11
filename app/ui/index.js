/*
 * =======================================================
 * @namespace app.ui.index
 * @version 1.0.0+260211-0315
 * @description UI module exports
 * @code_lines 36
 * =======================================================
 */
export { TEMPLATES, createElement, createElements } from './templates.js';
export { CLASSES, classNames, conditionalClass, THEME_CLASSES, PANEL_IDS } from './classes.js';
export { initEventDelegation, showToast } from './events.js';
export { renderCharts } from './charts.js';
export { initUI, renderApp, renderGrowthPanel } from './renderer.js';

// Convenience export
export const ui = {
  templates: null,
  classes: null,
  events: null,
  charts: null,
  renderer: null
};

// Initialize after imports
import { TEMPLATES, createElement, createElements } from './templates.js';
import { CLASSES, classNames, conditionalClass, THEME_CLASSES, PANEL_IDS } from './classes.js';
import { initEventDelegation, showToast } from './events.js';
import { renderCharts } from './charts.js';
import { initUI, renderApp, renderGrowthPanel } from './renderer.js';

ui.templates = { TEMPLATES, createElement, createElements };
ui.classes = { CLASSES, classNames, conditionalClass, THEME_CLASSES, PANEL_IDS };
ui.events = { initEventDelegation, showToast };
ui.charts = { renderCharts };
ui.renderer = { initUI, renderApp, renderGrowthPanel };
// eof