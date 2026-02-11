/*
 * =======================================================
 * @namespace app.core.utils
 * @version 1.0.0+260211-0326
 * @description Shared utilities to break circular deps
 * @code_lines 57
 * =======================================================
 */
export function toDayId(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');
}

export function formatDate(date, locale = 'en-AU') {
  return date.toLocaleDateString(locale, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export function debounce(fn, ms = 300) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), ms);
  };
}

export function monthToIndex(name) {
  return [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December'
  ].indexOf(name);
}

export function openJW(reading) {
  if (!reading) return null;

  // Example reading: "Isaiah 33:23 – 34:9"
  const match = reading.match(/^([1-3]?\s*[A-Za-z]+)\s+(\d+)/);
  if (!match) return null;

  const book = match[1]
    .toLowerCase()
    .replace(/\s+/g, '-');

  const chapter = match[2];

  return `https://www.jw.org/en/library/bible/study-bible/books/${book}/${chapter}`;
}
// eof
// eof