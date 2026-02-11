/*
 * =======================================================
 * @namespace app.ui.events
 * @version 1.0.0+260211-0506
 * @description CSP-safe event delegation system
 * @code_lines 496
 * =======================================================
 */
import { appState, dev, toDayId } from '../core/index.js';
import { CLASSES, PANEL_IDS } from './classes.js';

// Navigation state
let currentViewIndex = 0;
let currentViewDate = new Date();

export function initEventDelegation() {
  document.addEventListener('click', handleClick);
  document.addEventListener('change', handleChange);
  document.addEventListener('input', handleInput);
  
  // Initialize panel close buttons
  initPanels();
  
  // Initialize theme toggle
  initThemeToggle();
  
  // Initialize navigation
  initNavigation();
  
  // Initialize icon mode
  initIconMode();

  dev.log('Event delegation initialized');
}

function handleClick(event) {
  const target = event.target;
  const stopTimer = dev.startTimer('Click Event Handling');
  
  try {
    // Panel toggles
    if (target.matches('#setup-toggle')) {
      togglePanel(PANEL_IDS.setup);
      return;
    }
    
    if (target.matches('#growth-toggle')) {
      togglePanel(PANEL_IDS.growth);
      
      // Render growth content when panel opens
      setTimeout(() => {
        const panel = document.getElementById(PANEL_IDS.growth);
        if (panel && panel.classList.contains('open')) {
          // Use the globally available function or import it properly
          if (window.renderGrowthContent) {
            window.renderGrowthContent(appState.get());
          }
        }
      }, 100);
      
      return;
    }

    if (target.matches('#emoji-text-toggle')) {
      toggleEmojiTextMode();
      return;
    }

    if (target.matches('#about-toggle')) {
      togglePanel(PANEL_IDS.about);
      return;
    }
    
    // Panel close buttons
    if (target.matches(`.${CLASSES.panelClose}`)) {
      const panelId = target.dataset.panelClose;
      if (panelId) {
        togglePanel(panelId);
      }
      return;
    }
    
    /* 
    already handled by the broswer

    // Completion toggles
    if (target.matches('input[type="checkbox"][data-day-id]')) {
      const dayId = target.dataset.dayId;
      const wasChecked = target.checked;
      
      // Toggle the state
      appState.toggleCompletion(dayId);
      
      // Immediately update UI for instant feedback
      updateCardCompletionState(dayId, wasChecked);
      
      return;
    }
    */

    // Notes toggle
    if (target.matches(`.${CLASSES.dayNotesToggle}`)) {
      const dayId = target.dataset.dayId;
      const wrapper = document.querySelector(`#day-${dayId} .${CLASSES.notesWrapper}`);
      if (wrapper) {
        wrapper.classList.toggle(CLASSES.notesCollapsed);
        target.textContent = wrapper.classList.contains(CLASSES.notesCollapsed) 
          ? 'Show notes' 
          : 'Hide notes';
      }
      return;
    }
    
    // Import button
    if (target.matches('#import-btn')) {
      handleImport();
      return;
    }
    
    // Theme toggle
    if (target.matches('#theme-toggle')) {
      toggleTheme();
      return;
    }
    
    // Today button
    if (target.matches('#today-toggle')) {
      jumpToToday();
      return;
    }
    
    // View toggle
    if (target.matches('#view-toggle')) {
      toggleViewMode();
      return;
    }
    
    // Navigation buttons
    if (target.matches('#nav-prev')) {
      navigate(-1);
      return;
    }
    
    if (target.matches('#nav-next')) {
      navigate(1);
      return;
    }
    
    // Growth area headers
    if (target.matches(`.${CLASSES.growthAreaHeader}`)) {
      const header = target.closest(`.${CLASSES.growthAreaHeader}`);
      if (header) {
        const content = header.nextElementSibling;
        if (content && content.classList.contains(CLASSES.growthAreaContent)) {
          content.classList.toggle('hidden');
          const caret = header.querySelector(`.${CLASSES.caret}`);
          if (caret) {
            caret.textContent = content.classList.contains('hidden') ? '▸' : '▾';
          }
        }
      }
      return;
    }
    
  } catch (error) {
    dev.error('Click handler error:', error);
  } finally {
    stopTimer();
  }
}

function handleChange(event) {
  const target = event.target;
  
  // Notes textarea
  if (target.matches(`.${CLASSES.dayNotes}`)) {
    const dayId = target.dataset.dayId;
    appState.setNote(dayId, target.value);
  }
  
  // Checkbox completion toggles
  if (target.matches('input[type="checkbox"][data-day-id]')) {
    const dayId = target.dataset.dayId;
    const isChecked = target.checked;
    
    // Store previous state before toggling
    const state = appState.get();
    const wasCompleted = state.completions?.[dayId] || false;
    
    // Only toggle if state actually changed
    if (isChecked !== wasCompleted) {
      appState.toggleCompletion(dayId);
      updateCardCompletionState(dayId, wasCompleted);
    }
    return;
  }
}

function handleInput(event) {
  // Handle debounced input if needed
  // Currently handled by change event
}

// ===== PANEL MANAGEMENT =====

function initPanels() {
  // Add close buttons to existing panels
  Object.values(PANEL_IDS).forEach(panelId => {
    const panel = document.getElementById(panelId);
    if (panel) {
      const closeBtn = panel.querySelector(`.${CLASSES.panelClose}`);
      if (closeBtn && !closeBtn.dataset.panelClose) {
        closeBtn.dataset.panelClose = panelId;
      }
    }
  });
}

function togglePanel(panelId) {
  const panel = document.getElementById(panelId);
  if (!panel) return;
  
  const isOpen = panel.classList.contains(CLASSES.panelOpen);
  
  // Close all panels first
  document.querySelectorAll(`.${CLASSES.panel}.${CLASSES.panelOpen}`).forEach(p => {
    p.classList.remove(CLASSES.panelOpen);
    p.classList.add(CLASSES.panelHidden);
  });
  
  if (!isOpen) {
    panel.classList.remove(CLASSES.panelHidden);
    panel.classList.add(CLASSES.panelOpen);
    
    // Special handling for setup panel
    if (panelId === PANEL_IDS.setup) {
      const importBtn = document.getElementById('import-btn');
      if (importBtn) {
        importBtn.onclick = null; // Remove old handler
        importBtn.addEventListener('click', handleImport);
      }
    }
  }
}

// ===== THEME MANAGEMENT =====

function initThemeToggle() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;
  
  const currentTheme = appState.get().settings?.theme || 'dark';
  updateThemeToggle(currentTheme);
  
  // Click handler is already handled by delegation
}

function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.classList.contains('theme-dark');
  const newTheme = isDark ? 'light' : 'dark';
  
  html.className = `theme-${newTheme}`;
  
  updateThemeToggle(newTheme);
  
  appState.updateSettings({ theme: newTheme });
  
  dev.log(`Theme changed to: ${newTheme}`);
}

function updateThemeToggle(theme) {
  const button = document.getElementById('theme-toggle');
  if (button) {
    button.textContent = theme === 'dark' ? '☀️' : '🌙';
  }
}

// ===== IMPORT HANDLING =====

async function handleImport() {
  const textarea = document.getElementById('paste-schedule');
  if (!textarea || !textarea.value.trim()) {
    showToast('Please paste the schedule text first.', 'warning');
    return;
  }
  
  try {
    // Import the parser dynamically to avoid circular dependencies
    const { importFromPaste } = await import('../modules/parser.js');
    
    // Call the import function
    importFromPaste(textarea.value);
    
    // Reset navigation state
    currentViewIndex = 0;
    currentViewDate = new Date();
    
    // Close the panel
    togglePanel(PANEL_IDS.setup);
    
  } catch (error) {
    console.error('Import failed:', error);
    showToast('Import failed. Check console for details.', 'error');
  }
}

// ===== NAVIGATION =====

function initNavigation() {
  // Initialize with today's date
  currentViewDate = new Date();
}

function navigate(direction) {
  const state = appState.get();
  const viewMode = state.settings?.viewMode || 'day';
  const days = state.days || [];
  
  if (days.length === 0) {
    showToast('No schedule loaded. Import schedule first.', 'warning');
    return;
  }
  
  // Get current view date from renderer if available
  const currentViewDate = window.getCurrentViewDate ? window.getCurrentViewDate() : new Date();
  const currentDateId = toDayId(currentViewDate);
  
  // Find current position
  let currentIndex = days.findIndex(d => d.id === currentDateId);
  
  // If not found, use the current index from renderer or find closest
  if (currentIndex === -1) {
    currentIndex = window.getCurrentViewIndex ? window.getCurrentViewIndex() : 0;
    if (currentIndex === -1 || currentIndex >= days.length) {
      currentIndex = findClosestDayIndex(days, currentViewDate);
    }
  }
  
  let newIndex;
  if (viewMode === 'day') {
    newIndex = currentIndex + direction;
  } else {
    // Week view: move by 7 days
    newIndex = currentIndex + (direction * 7);
  }
  
  // Clamp to valid range
  newIndex = Math.max(0, Math.min(newIndex, days.length - 1));
  
  if (newIndex >= 0 && newIndex < days.length) {
    const newDay = days[newIndex];
    
    // Update renderer state
    if (window.setCurrentViewDate) {
      window.setCurrentViewDate(newDay.date);
    }
    if (window.setCurrentViewIndex) {
      window.setCurrentViewIndex(newIndex);
    }
    
    // Update navigation text
    updateNavigationText(newDay, viewMode);
    
    // Trigger re-render
    if (window.renderApp) {
      window.renderApp(state);
    }
    
    // Scroll to the new day
    setTimeout(() => {
      const dayElement = document.getElementById(`day-${newDay.id}`);
      if (dayElement) {
        dayElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 100);
    
    dev.log(`Navigated to ${newDay.id} (${viewMode} view)`);
  }
}

function findClosestDayIndex(days, targetDate) {
  if (!days || days.length === 0) return 0;
  
  // Find the closest day in the schedule to the target date
  let closestIndex = 0;
  let smallestDiff = Infinity;
  
  days.forEach((day, index) => {
    const diff = Math.abs(day.date.getTime() - targetDate.getTime());
    if (diff < smallestDiff) {
      smallestDiff = diff;
      closestIndex = index;
    }
  });
  
  return closestIndex;
}

function updateNavigationText(day, viewMode) {
  const navText = document.getElementById('nav-text');
  if (!navText) return;
  
  if (viewMode === 'day') {
    const dateStr = day.date.toLocaleDateString('en-AU', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
    navText.textContent = dateStr;
  } else {
    // Week view: find start and end of week
    const weekStart = new Date(day.date);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay()); // Start on Sunday
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6); // End on Saturday
    
    const startStr = weekStart.toLocaleDateString('en-AU', { month: 'short', day: 'numeric' });
    const endStr = weekEnd.toLocaleDateString('en-AU', { month: 'short', day: 'numeric' });
    
    navText.textContent = `${startStr} - ${endStr}`;
  }
}

function jumpToToday() {
  const state = appState.get();
  const days = state.days || [];
  
  if (days.length === 0) {
    showToast('No schedule loaded.', 'warning');
    return;
  }
  
  const today = new Date();
  const todayId = toDayId(today);
  const todayDay = days.find(d => d.id === todayId);
  
  if (todayDay) {
    currentViewDate = today;
    currentViewIndex = days.findIndex(d => d.id === todayId);
    
    // Update navigation
    updateNavigationText(todayDay, state.settings?.viewMode || 'day');
    
    // Trigger re-render
    if (window.renderApp) {
      window.renderApp(state);
    }
    
    // Scroll to today
    setTimeout(() => {
      const todayElement = document.getElementById(`day-${todayId}`);
      if (todayElement) {
        todayElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
    
    showToast('Jumped to today');
  } else {
    showToast('Today not found in schedule', 'warning');
  }
}

function toggleEmojiTextMode() {
  const html = document.documentElement;
  const isTextMode = html.classList.contains('text-mode');
  const toggleBtn = document.getElementById('emoji-text-toggle');
  
  if (isTextMode) {
    // Switch TO emoji mode
    html.classList.remove('text-mode');
    if (toggleBtn) {
      toggleBtn.innerHTML = '🔤<span>Emojis</span>';
      toggleBtn.title = 'Switch to Text Mode';
    }
  } else {
    // Switch TO text mode  
    html.classList.add('text-mode');
    if (toggleBtn) {
      toggleBtn.innerHTML = '😀<span>Emojis</span>';
      toggleBtn.title = 'Switch to Emoji Mode';
    }
  }
  
  localStorage.setItem('icon-mode', isTextMode ? 'emoji' : 'text');
}

function initIconMode() {
  const savedMode = localStorage.getItem('icon-mode') || 'emoji';
  const html = document.documentElement;
  const toggleBtn = document.getElementById('emoji-text-toggle');
  
  if (savedMode === 'text') {
    html.classList.add('text-mode');
    if (toggleBtn) {
      toggleBtn.innerHTML = '😀<span>Emojis</span>';
      toggleBtn.title = 'Switch to Emoji Mode';
    }
  } else {
    html.classList.remove('text-mode');
    if (toggleBtn) {
      toggleBtn.innerHTML = '🔤<span>Emojis</span>';
      toggleBtn.title = 'Switch to Text Mode';
    }
  }
}

function toggleViewMode() {
  const state = appState.get();
  const currentViewMode = state.settings?.viewMode || 'day';
  const newViewMode = currentViewMode === 'day' ? 'week' : 'day';
  
  appState.updateSettings({ viewMode: newViewMode });
  
  // Update the button title
  const viewToggle = document.getElementById('view-toggle');
  if (viewToggle) {
    // You can optionally change the emoji based on view mode
    viewToggle.innerHTML = newViewMode === 'day' ? '📆' : '📅';
    viewToggle.title = `${newViewMode === 'day' ? 'Day' : 'Week'} View`;
    viewToggle.setAttribute('aria-label', `${newViewMode === 'day' ? 'Day' : 'Week'} View`);
  }
  
  // Trigger re-render
  if (window.renderApp) {
    window.renderApp(state);
  }
  
  dev.log(`View mode changed to: ${newViewMode}`);
}

// ===== CARD COMPLETION STATE UPDATES =====

function updateCardCompletionState(dayId, wasChecked) {
  const card = document.querySelector(`#day-${dayId}`);
  if (!card) return;
  
  const dayDate = new Date(dayId.replace(/-/g, '/'));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  dayDate.setHours(0, 0, 0, 0);
  
  const isPast = dayDate < today;
  
  // Remove existing state classes
  card.classList.remove(CLASSES.completed, CLASSES.pastDue);
  
  // Apply appropriate class based on CURRENT state (not previous)
  const state = appState.get();
  const isCompleted = state.completions?.[dayId] || false;
  
  if (isCompleted) {
    card.classList.add(CLASSES.completed);
  } else if (isPast) {
    card.classList.add(CLASSES.pastDue);
  }
  
  dev.log(`Updated card ${dayId} state: checked=${isCompleted}`);
}


// ===== TOAST MANAGEMENT =====

export function showToast(message, type = 'info', duration = 3000) {
  const toast = document.createElement('div');
  toast.className = `milestone-toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);
  
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, duration);
  
  return toast;
}


// eof