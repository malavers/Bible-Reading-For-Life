/*
 * =======================================================
 * @namespace app.ui.classes
 * @version 1.0.0+260211-0312
 * @description Centralized CSS class management
 * @code_lines 109
 * =======================================================
 */
export const CLASSES = {
  // Layout
  panel: 'panel',
  panelOpen: 'open',
  panelHidden: 'hidden',
  panelHeader: 'panel-header',
  panelClose: 'panel-close',
  panelContent: 'panel-content',
  
  // Header
  appHeader: 'app-header',
  appTitle: 'app-title',
  headerControls: 'header-controls',
  headerNav: 'header-nav',
  navGroup: 'nav-group',
  navBtn: 'nav-btn',
  navText: 'nav-text',
  viewTitle: 'view-title',
  
  // Buttons & Icons
  iconBtn: 'icon-btn',
  caret: 'caret',
  viewLabel: 'view-label',
  
  // Main content
  appRoot: 'app-root',
  
  // Day items
  dayList: 'day-list',
  dayItem: 'day-item',
  dayHeader: 'day-header',
  dayType: 'day-type',
  dayReading: 'day-reading',
  dayMemorial: 'day-memorial',
  dayActions: 'day-actions',
  dayNotes: 'day-notes',
  notesWrapper: 'notes-wrapper',
  notesCollapsed: 'collapsed',
  dayNotesToggle: 'day-notes-toggle',
  completionLabel: 'completion-label',
  
  // States
  completed: 'completed',
  pastDue: 'past-due',
  currentWeek: 'current-week',
  
  // Growth
  growthArea: 'growth-area',
  growthAreaHeader: 'growth-area-header',
  growthAreaContent: 'growth-area-content',
  growthCard: 'growth-card',
  growthChart: 'growth-chart',
  growthCanvas: 'growth-canvas',
  hidden: 'hidden',

  // Milestones
  milestoneCard: 'milestone-card',
  milestoneNew: 'milestone-new',
  
  // Toasts
  milestoneToast: 'milestone-toast',
  
  // Chart
  chartFallback: 'chart-fallback',
  
  // Footer
  appFooter: 'app-footer',
  
  // Empty states
  emptyState: 'empty-state',
  errorState: 'error-state',
  
  // Week section
  weekSection: 'week-section',
  
  // Setup
  disclaimerTemplate: 'disclaimer-template',

};

// Utility to build class strings
export function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}

// Conditional class builder
export function conditionalClass(condition, className, fallback = '') {
  return condition ? className : fallback;
}

// Theme classes
export const THEME_CLASSES = {
  dark: 'theme-dark',
  light: 'theme-light'
};

// Panel IDs
export const PANEL_IDS = {
  setup: 'setup-panel',
  growth: 'growth-panel',
  about: 'about-panel'
};
// eof