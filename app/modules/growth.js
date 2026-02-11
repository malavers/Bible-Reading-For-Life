/*
 * =======================================================
 * @namespace app.modules.growth
 * @version 1.0.0+260211-0343
 * @description Implements the core logic for computing growth metrics.
 * @code_lines 264
 * =======================================================
 */
// FIXED IMPORTS:
import { GROWTH_DEFINITIONS } from '../data/index.js';
import { getVerseCount } from './scheduler.js';
// END OF FIXED IMPORTS

function computeMemorialBonus(days, completions) {
  return days.filter(d => d.type === 'memorial' && completions[d.id]).length;
}

function computeWeeklyBar(days, completions) {
  const weeks = {};
  days.forEach(day => {
    const weekId = day.weekId;
    if (!weeks[weekId]) weeks[weekId] = { completed: 0, total: 0 };
    weeks[weekId].total++;
    if (completions[day.id]) weeks[weekId].completed++;
  });

  // Sort weeks by their ID to maintain order
  const sortedWeekIds = Object.keys(weeks).sort((a, b) => {
    const aNum = parseInt(a.split('-').pop()) || 0;
    const bNum = parseInt(b.split('-').pop()) || 0;
    return aNum - bNum;
  });

  return {
    chartType: 'bar',
    data: {
      labels: sortedWeekIds.map(id => `Week ${id.split('-').pop()}`),
      values: sortedWeekIds.map(id => {
        const week = weeks[id];
        return week.total > 0 ? week.completed / week.total : 0;
      })
    }
  };
}

function computeCumulativeVerses(days, completions) {
  let cum = 0;
  const data = [];
  const labels = [];

  days.forEach((day, index) => {
    if (completions[day.id] && day.reading) {
      cum += parseVerses(day.reading);
    }
    
    // Only add data point every 7 days to avoid overcrowding
    if (index % 7 === 0 || index === days.length - 1) {
      data.push(cum);
      labels.push(`Day ${index + 1}`);
    }
  });

  return {
    chartType: 'line',
    data: {
      labels: labels.length > 0 ? labels : days.map((d, i) => `Day ${i + 1}`),
      values: data.length > 0 ? data : days.map(() => 0)
    }
  };
}

function parseVerses(reading) {
  if (!reading) return 0;

  // Simple verse counting - in production, you might want to use a more robust parser
  // This is a simplified version that estimates based on common patterns
  
  // Pattern: "Book 1:1-10" or "Book 1:1-2:5" or "Book 1-2"
  const match = reading.match(/^([1-3]?\s*[A-Za-z]+(?:\s+[A-Za-z]+)*)\s+((\d+)(?::(\d+))?)(?:\s*[-–]\s*((\d+)(?::(\d+))?))?$/i);
  
  if (!match) {
    // Fallback: estimate based on common reading lengths
    return reading.includes(':') ? 20 : 50;
  }

  const book = match[1].trim();
  const startCh = parseInt(match[3], 10);
  const startV = match[4] ? parseInt(match[4], 10) : 1;
  const endStr = match[5];
  const endCh = endStr ? parseInt(match[6] || match[5], 10) : startCh;
  const endV = match[7] ? parseInt(match[7], 10) : getVerseCount(book, endCh) || 30;

  // Simplified calculation - in production, you'd want to count actual verses
  if (startCh === endCh) {
    return Math.max(1, endV - startV + 1);
  } else {
    // Estimate: average verses per chapter
    const chapters = endCh - startCh + 1;
    return chapters * 25; // Average verses per chapter
  }
}

/* ============================================================
   COMPUTE HELPERS
   ============================================================ */

function computeReadDays(days, completions) {
  const readDates = Object.keys(completions || {});
  if (!readDates.length) {
    return { read: 0, total: 0 };
  }

  const firstReadDate = new Date(readDates.sort()[0]);
  const relevantDays = days.filter(d => new Date(d.date) >= firstReadDate);

  return {
    read: readDates.length,
    total: relevantDays.length
  };
}

function computeCurrentStreak(days, completions) {
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Sort days in reverse chronological order
  const sorted = [...days]
    .filter(d => new Date(d.date) <= today)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  for (const day of sorted) {
    if (completions[day.id]) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

function computeLongestStreak(days, completions) {
  let longest = 0;
  let current = 0;

  const sorted = [...days].sort((a, b) => new Date(a.date) - new Date(b.date));

  for (const day of sorted) {
    if (completions[day.id]) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 0;
    }
  }

  return longest;
}

function computeLongestGap(days, completions) {
  let longest = 0;
  let gap = 0;

  const sorted = [...days].sort((a, b) => new Date(a.date) - new Date(b.date));

  for (const day of sorted) {
    if (!completions[day.id]) {
      gap++;
      longest = Math.max(longest, gap);
    } else {
      gap = 0;
    }
  }

  return longest;
}

/* ============================================================
   HABITS & REFLECTION
   ============================================================ */

// Habits → last 7 days consistency
function computeLastWeekRate(days, completions) {
  if (!days.length) return 0;

  const last7 = days.slice(-7);
  const read = last7.filter(d => completions[d.id]).length;

  return last7.length ? read / last7.length : 0;
}

// Reflection → notes coverage of read days
function computeNotesCoverage(days, completions, notes) {
  const readDates = Object.keys(completions || {});
  if (!readDates.length) {
    return { withNotes: 0, read: 0 };
  }

  const noted = readDates.filter(d => notes && notes[d] && notes[d].trim().length > 0);

  return {
    withNotes: noted.length,
    read: readDates.length
  };
}

/* ============================================================
   COMPUTE MAP
   ============================================================ */

const COMPUTE_MAP = {
  // Journey
  readDays: computeReadDays,

  // Momentum
  currentStreak: computeCurrentStreak,
  longestStreak: computeLongestStreak,
  longestGap: computeLongestGap,

  // Habits
  lastWeekRate: computeLastWeekRate,

  // Reflection
  notesCoverage: computeNotesCoverage,

  // Specials
  memorialBonus: computeMemorialBonus,

  // Visual Insights (charts)
  weeklyBar: computeWeeklyBar,
  cumulativeVerses: computeCumulativeVerses
};

/* ============================================================
   PUBLIC API
   ============================================================ */

export function computeAllGrowth(days, completions, notes) {
  const stats = {};
  const graphs = {};

  GROWTH_DEFINITIONS.forEach(def => {
    if (!def.enabled || !def.computeKey) return;

    const fn = COMPUTE_MAP[def.computeKey];

    if (typeof fn !== 'function') {
      console.warn(`[growth] Missing compute function for "${def.computeKey}"`);
      return;
    }

    const value = fn(days, completions, notes);

    if (def.type.startsWith('graph')) {
      graphs[def.id] = value;
    } else {
      stats[def.id] = value;
    }
  });

  return { stats, graphs };
}
// eof