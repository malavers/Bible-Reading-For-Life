/*
 * =======================================================
 * @namespace app.data.labels
 * @version 1.0.0+260210-0051
 * @description Centralized labels and text for the application, organized by context and usage. This allows for easier updates, consistency, and potential localization in the future.
 * @code_lines 167
 * =======================================================
 */
export const LABELS = {

  /* ====================================================
     Application
     ==================================================== */
  app: {
    title: 'Bible Reading for Life'
  },

  /* ====================================================
     Top-level Panels / Sections
     ==================================================== */
  panels: {
    growth: {
      key: 'growth',
      title: 'Growth',
      icon: '🌱',
      emptyMessage: 'No growth data yet'
    },

    milestones: {
      key: 'milestones',
      title: 'Milestones',
      icon: '🎯',
      emptyMessage: 'No milestones unlocked yet'
    },

    setup: {
      key: 'setup',
      title: 'Setup',
      icon: '⚙️'
    },

    about: {
      key: 'about',
      title: 'About',
      icon: '❓'
    }
  },

  /* ====================================================
     Growth Areas (formerly stat groups)
     Keys MUST match definition file
     ==================================================== */
  growthAreas: {

    journey: {
      key: 'journey',
      label: 'Journey',
      description: 'Overall progress through the reading plan'
    },

    momentum: {
      key: 'momentum',
      label: 'Momentum',
      description: 'How steadily you are reading'
    },

    habits: {
      key: 'habits',
      label: 'Habits',
      description: 'Reading patterns and streaks'
    },

    reflection: {
      key: 'reflection',
      label: 'Reflection',
      description: 'Notes and personal study'
    },

    highlights: {
      key: 'highlights',
      label: 'Highlights',
      description: 'Special achievements and events'
    },

    visuals: {
      key: 'visuals',
      label: 'Visual Insights',
      description: 'Charts and visual summaries'
    }
  },

  /* ====================================================
     Growth Metrics (IDs only, no computation)
     ==================================================== */
  growthMetrics: {

    readDays: {
      label: 'Read Days',
      shortLabel: 'Days Read'
    },

    readConsistency: {
      label: 'Reading Consistency'
    },

    notesCoverage: {
      label: 'Notes Coverage'
    },

    currentStreak: {
      label: 'Current Streak'
    },

    longestStreak: {
      label: 'Longest Streak'
    },

    longestGap: {
      label: 'Longest Gap'
    },

    completionRate: {
      label: 'Completion Rate'
    },

    booksRead: {
      label: 'Books Completed'
    },

    versesRead: {
      label: 'Verses Read'
    }
  },

  /* ====================================================
     Buttons & Controls
     ==================================================== */
  buttons: {
    today: {
      label: 'Today'
    },
    close: {
      label: 'Close'
    },
    import: {
      label: 'Import'
    }
  },

  /* ====================================================
     Carets / Toggles
     ==================================================== */
  toggles: {
    expandedPrefix: '▼ ',
    collapsedPrefix: '▶ '
  },

  /* ====================================================
     Generic / Shared
     ==================================================== */
  generic: {
    none: '—',
    loading: 'Loading…',
    notAvailable: 'N/A'
  }
};
// eof