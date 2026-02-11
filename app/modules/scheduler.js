/*
 * =======================================================
 * @namespace app.modules.scheduler
 * @version 1.0.0+260211-0319
 * @description Schedule building and date utilities
 * @code_lines 168
 * =======================================================
 */
import { BIBLE_MAP } from '../data/index.js';
import { toDayId, monthToIndex } from '../core/utils.js';

/* ========================================================
   PUBLIC API
   ======================================================== */

// Main schedule builder (returns array of day objects with date, reading, type, etc.)
export function buildSchedule(weeks, settings, cycles = 2) {
  return buildDaysCache(weeks, settings, cycles);
}

// Verse count helper (used for week splitting)
export function getVerseCount(bookName, chapter) {
  const bookKey = Object.keys(BIBLE_MAP).find(k => 
    BIBLE_MAP[k].name.toLowerCase() === bookName.toLowerCase()
  );
  const book = BIBLE_MAP[bookKey] || {};
  return book.chapters?.[chapter] || 20; // Safe fallback
}

/* ========================================================
   CORE LOGIC
   ======================================================== */

function buildDaysCache(weeks, settings, cycles) {
  const days = [];
  let year = settings.baseYear;
  let lastMonthIndex = -1;

  for (let cycle = 0; cycle < cycles; cycle++) {
    weeks.forEach((week, weekIndex) => {
      const monthIndex = monthToIndex(week.month);

      if (monthIndex < lastMonthIndex) year++;
      lastMonthIndex = monthIndex;

      const meetingDate = findMeetingDate(
        year,
        monthIndex,
        week.startDay,
        settings.midweekMeetingDay
      );

      if (!meetingDate) return;

      const readingMap = splitIntoFiveDays(week);

      const startDate = new Date(meetingDate);
      startDate.setDate(meetingDate.getDate() - 6);

      const weekId = `cycle-${cycle}-week-${weekIndex}`;

      for (let i = 0; i < 7; i++) {
        // Use noon local time to avoid DST issues
        const date = new Date(
          startDate.getFullYear(),
          startDate.getMonth(),
          startDate.getDate() + i,
          12, 0, 0, 0
        );

        const dayId = toDayId(date);

        let type = 'reading';
        let reading = readingMap[i] || null;

        if (i === 5) type = 'review';
        if (i === 6) type = 'meeting';

        days.push({
          id: dayId,
          date,
          weekId,
          dayIndex: i,
          type,
          reading,
          weekday: date.toLocaleDateString('en-AU', { weekday: 'long' })
        });
      }
    });
  }

  return overlayMemorial(days);
}

/* ========================================================
   WEEK SPLITTING
   ======================================================== */

function findMeetingDate(year, monthIndex, startDay, meetingDow) {
  for (let d = startDay; d <= startDay + 6; d++) {
    const date = new Date(year, monthIndex, d);
    if (date.getDay() === meetingDow) return date;
  }
  return null;
}

function splitIntoFiveDays(week) {
  const verses = [];

  for (let ch = week.startChapter; ch <= week.endChapter; ch++) {
    const count = getVerseCount(week.book, ch);
    for (let v = 1; v <= count; v++) {
      verses.push({ ch, v });
    }
  }

  const perDay = Math.ceil(verses.length / 5);
  const map = {};

  for (let i = 0; i < 5; i++) {
    const slice = verses.slice(i * perDay, (i + 1) * perDay);
    if (!slice.length) continue;

    const first = slice[0];
    const last = slice[slice.length - 1];

    map[i] =
      first.ch === last.ch
        ? `${week.book} ${first.ch}:${first.v}-${last.v}`
        : `${week.book} ${first.ch}:${first.v} - ${last.ch}:${last.v}`;
  }

  return map;
}

/* ========================================================
   MEMORIAL OVERLAY
   ======================================================== */

function overlayMemorial(days) {
  const memorialDays = getMemorial2026();

  return days.map(day => {
    const special = memorialDays[day.id];
    if (!special) return day;

    return {
      ...day,
      type: 'memorial',
      reading: special.reading,
      memorialLabel: special.label || ''
    };
  });
}

function getMemorial2026() {
  return {
    '2026-03-27': { reading: 'John 11:55-12:1', label: 'Nisan 8' },
    '2026-03-28': { reading: 'Matthew 26:6-13; Mark 14:-9; John 12:2-11', label: 'Nisan 9' },
    '2026-03-29': { reading: 'Matthew 21:1-11; Mark 11:1-11; Luke 19:29-44; John 12:12-19', label: 'Nisan 10' },
    '2026-03-30': { reading: 'Matthew 21:12-17, 20-23; Mark 11:12-19, 27-33; Luke 19:45-21:4; John 12:20-50', label: 'Nisan 11' },
    '2026-03-31': { reading: 'Matthew 26:1-5, 14-16; Mark 14:1, 2, 10, 11; Luke 22:1-6', label: 'Nisan 12' },
    '2026-04-01': { reading: 'Matthew 26:17-19; Mark 14:12-16; Luke 22:7-13; John 13:1', label: 'Nisan 13' },
    '2026-04-02': { reading: 'Matthew 26:20-75; 27:1, 2; Mark 14:17-72; 15:1; Luke 22:14-71; 23:1; John 13:2-18:27', label: 'Nisan 14 (Memorial)' },
    '2026-04-03': { reading: 'Matthew 27:3-66; Mark 15:2-47; Luke 23:2-56; John 18:28-19:42', label: 'Nisan 15' }
  };
}
// eof