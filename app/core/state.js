/*
 * =======================================================
 * @namespace app.core.state
 * @version 1.0.0+260211-0304
 * @description Immutable state management with event system
 * @code_lines 141
 * =======================================================
 */
import { EventBus } from './eventBus.js';

const STORAGE_KEY = 'bible_reading_app_v4';
const DEFAULT_STATE = {
  settings: {
    baseYear: new Date().getFullYear(),
    midweekMeetingDay: 3,
    keepWeeks: 4,
    theme: 'dark',
    viewMode: 'day'
  },
  scheduleWeeks: [],
  days: [],
  notes: {},
  gems: {},
  completions: {},
  unlockedBadges: [],
  growth: {},
  milestones: []
};

class AppState {
  constructor() {
    this._state = this._load();
    this.events = new EventBus();
  }

  get() {
    return { ...this._state };
  }

  getKey(key) {
    return this._state[key] ? { ...this._state[key] } : null;
  }

  update(updates) {
    const oldState = this._state;
    this._state = { ...oldState, ...updates };
    this._save();
    this.events.emit('state:changed', { old: oldState, new: this._state });
    return this._state;
  }

  updateDay(dayId, updates) {
    const dayIndex = this._state.days.findIndex(d => d.id === dayId);
    if (dayIndex === -1) return false;

    const newDays = [...this._state.days];
    newDays[dayIndex] = { ...newDays[dayIndex], ...updates };
    
    return this.update({ days: newDays });
  }

  toggleCompletion(dayId) {
    const completions = { ...this._state.completions };
    if (completions[dayId]) {
      delete completions[dayId];
    } else {
      completions[dayId] = true;
    }
    return this.update({ completions });
  }

  setNote(dayId, text) {
    const notes = { ...this._state.notes };
    notes[dayId] = text.trim();
    return this.update({ notes });
  }

  setGem(weekId, text) {
    const gems = { ...this._state.gems };
    gems[weekId] = text.trim();
    return this.update({ gems });
  }

  importSchedule(weeks, days) {
    return this.update({
      scheduleWeeks: weeks,
      days: days,
      growth: {},
      milestones: []
    });
  }

  updateSettings(patch) {
    const newSettings = { ...this._state.settings, ...patch };
    return this.update({ settings: newSettings });
  }

  _load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return DEFAULT_STATE;

      const parsed = JSON.parse(saved);
      const hydrated = { ...DEFAULT_STATE, ...parsed };
      
      // Rehydrate dates
      if (Array.isArray(hydrated.days)) {
        hydrated.days = hydrated.days.map(d => ({
          ...d,
          date: d.date ? new Date(d.date) : null
        }));
      }
      
      return hydrated;
    } catch (e) {
      console.warn('Failed to load state:', e);
      return DEFAULT_STATE;
    }
  }

  _save() {
    try {
      const toSave = { ...this._state };
      
      // Serialize dates
      if (Array.isArray(toSave.days)) {
        toSave.days = toSave.days.map(d => ({
          ...d,
          date: d.date?.toISOString()
        }));
      }
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (e) {
      console.warn('Failed to save state:', e);
    }
  }
}

export const appState = new AppState();
// eof