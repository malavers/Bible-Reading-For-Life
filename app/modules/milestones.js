/*
 * =======================================================
 * @namespace app.modules.milestones
 * @version 1.0.0+260211-0321
 * @description Milestone evaluation logic
 * @code_lines 46
 * =======================================================
 */
import { MILESTONE_DEFINITIONS } from '../data/milestoneDefinitions.js';

// Milestone conditions (these were previously in the data file as functions)
const MILESTONE_CONDITIONS = {
  streak7: (stats) => stats.currentStreak >= 7,
  streak30: (stats) => stats.longestStreak >= 30,
  recovery: (stats) => stats.longestGap <= 5 && stats.currentStreak >= 3,
  notes10: (stats, notes) => 
    Object.values(notes).filter(n => n.trim().length > 0).length >= 10,
  memorial: (stats) => stats.memorialBonus >= 3
};

export function evaluateMilestones(stats, notes, unlockedBadges = []) {
  const newUnlocked = [...unlockedBadges];
  const newMilestones = [];

  MILESTONE_DEFINITIONS.forEach(def => {
    const condition = MILESTONE_CONDITIONS[def.id];
    let conditionMet = false;

    if (condition) {
      conditionMet = condition(stats, notes);
    }

    if (conditionMet && !newUnlocked.includes(def.id)) {
      newUnlocked.push(def.id);
      newMilestones.push({ ...def, label: def.title, isNew: true });
    } else if (conditionMet) {
      newMilestones.push({ ...def, label: def.title, isNew: false });
    }
  });

  return {
    unlockedBadges: newUnlocked,
    milestones: newMilestones
  };
}
// eof