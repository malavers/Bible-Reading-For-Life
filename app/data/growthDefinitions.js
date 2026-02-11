/*
 * =======================================================
 * @namespace app.data.growthDefinitions
 * @version 1.0.0+260210-0105
 * @description Defines the growth areas and metrics used to track user progress and engagement in the Bible reading application. This includes the structure for how growth is categorized, as well as the specific metrics that will be calculated and displayed to the user.
 * @code_lines 123
 * =======================================================
 */
/* ------------------ Growth Areas ------------------ */

export const GROWTH_AREA_DEFINITIONS = [
  {
    id: 'journey',
    key: 'journey',
    defaultOpen: true,
    collapsible: true
  },
  {
    id: 'momentum',
    key: 'momentum',
    defaultOpen: true,
    collapsible: true
  },
  {
    id: 'habits',
    key: 'habits',
    defaultOpen: false,
    collapsible: true
  },
  {
    id: 'reflection',
    key: 'reflection',
    defaultOpen: false,
    collapsible: true
  },
  {
    id: 'highlights',
    key: 'highlights',
    defaultOpen: false,
    collapsible: true
  },
  {
    id: 'visuals',
    key: 'visuals',
    defaultOpen: true,
    collapsible: true
  }
];

/* ------------------ Growth Metrics ------------------ */

export const GROWTH_DEFINITIONS = [

  /* ── Journey ── */
  {
    id: 'readDays',
    area: 'journey',
    type: 'compound',
    enabled: true,
    computeKey: 'readDays'
  },

  /* ── Momentum ── */
  {
    id: 'currentStreak',
    area: 'momentum',
    type: 'number',
    enabled: true,
    computeKey: 'currentStreak'
  },
  {
    id: 'longestStreak',
    area: 'momentum',
    type: 'number',
    enabled: true,
    computeKey: 'longestStreak'
  },
  {
    id: 'longestGap',
    area: 'momentum',
    type: 'number',
    enabled: true,
    computeKey: 'longestGap'
  },

  /* ── Habits ── */
  {
    id: 'lastWeekRate',
    area: 'habits',
    type: 'percent',
    enabled: true,
    computeKey: 'lastWeekRate'
  },

  /* ── Reflection ── */
  {
    id: 'notesCoverage',
    area: 'reflection',
    type: 'compound',
    enabled: true,
    computeKey: 'notesCoverage'
  },

  /* ── Highlights ── */
  {
    id: 'memorialBonus',
    area: 'highlights',
    type: 'number',
    enabled: true,
    computeKey: 'memorialBonus'
  },
  {
    id: 'milestoneTimeline',
    label: 'Milestone Timeline',
    area: 'highlights',
    type: 'chart',
    chartType: 'timeline'
  },
  {
    id: 'milestoneCompletion',
    label: 'Milestones Unlocked',
    area: 'highlights',
    type: 'chart',
    chartType: 'bar'
  },

  /* ── Visual Insights ── */
  {
    id: 'weeklyBar',
    area: 'visuals',
    type: 'graph-bar',
    enabled: true,
    computeKey: 'weeklyBar'
  },
  {
    id: 'cumulativeVerses',
    area: 'visuals',
    type: 'graph-line',
    enabled: false,
    computeKey: 'cumulativeVerses'
  }
];
// eof