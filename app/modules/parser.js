/*
 * =======================================================
 * @namespace app.modules.parser
 * @version 3.1.0+260211-0319
 * @description Imports WEEK-BASED reading ranges
 * @code_lines 87
 * =======================================================
 */
import { appState } from '../core/index.js';
import { showToast } from '../ui/index.js';
import { buildSchedule } from './scheduler.js';

export function importFromPaste(pasteInput) {
  if (!pasteInput || !pasteInput.trim()) {
    showToast("Please paste the schedule text first.");
    return;
  }

  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];

  const lines = pasteInput.split('\n');
  let currentMonth = null;
  const weeks = [];

  for (let raw of lines) {
    const line = raw
      .replace(/–|—/g, '-')   // normalize dashes
      .replace(/,/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!line) continue;

    // Month header
    if (months.includes(line)) {
      currentMonth = line;
      continue;
    }

    if (!currentMonth) continue;

    // Skip memorial marker lines explicitly
    if (/week of memorial/i.test(line)) {
      continue;
    }

    /*
      Accepts:
      5Isaiah 17-20
      12 Isaiah 21-23
      31Jeremiah 31
      16Lamentations 1-2
    */
    const match = line.match(
      /^(\d+)\s*([1-3]?\s*[A-Za-z]+(?:\s+[A-Za-z]+)*)\s+(\d+)(?:-(\d+))?$/i
    );

    if (!match) continue;

    weeks.push({
      month: currentMonth,
      startDay: parseInt(match[1], 10),
      book: match[2].trim(),
      startChapter: parseInt(match[3], 10),
      endChapter: match[4]
        ? parseInt(match[4], 10)
        : parseInt(match[3], 10)
    });
  }

  if (!weeks.length) {
    showToast("No valid schedule entries found.");
    return;
  }

  // Save abstract weeks
  const state = appState.get();
  const days = buildSchedule(weeks, state.settings, 3);
  
  appState.importSchedule(weeks, days);
  
  showToast(`Imported ${weeks.length} weeks successfully.`);
}
// eof