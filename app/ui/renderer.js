/*
 * =======================================================
 * @namespace app.ui.renderer
 * @version 1.0.0+260211-0522
 * @description Main UI rendering logic
 * @code_lines 276
 * =======================================================
 */
import { appState, dev, toDayId } from '../core/index.js';
import { TEMPLATES, createElement } from './templates.js';
import { CLASSES } from './classes.js';
import { renderCharts } from './charts.js';
import { showToast, initEventDelegation } from './events.js';

// Current view state
let currentViewDate = new Date();
let currentViewMode = 'day';
let currentViewIndex = 0;

export function initUI() {
  dev.log('Initializing UI...');
  
  // Set initial theme
  const theme = appState.get().settings?.theme || 'dark';
  document.documentElement.className = `theme-${theme}`;
  
  // Update theme toggle button
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
  }
  
  // Update view toggle button
  const viewMode = appState.get().settings?.viewMode || 'day';
  currentViewMode = viewMode;
  updateViewToggle(viewMode);
  
  // Initialize event delegation
  if (typeof initEventDelegation === 'function') {
    initEventDelegation();
  }
  
  dev.log('UI initialized');
}

export function renderApp(state) {
  const stopTimer = dev.startTimer('Render App');
  
  try {
    dev.log('Rendering app with state:', state);
    
    // Update view mode if changed
    const newViewMode = state.settings?.viewMode || 'day';
    if (newViewMode !== currentViewMode) {
      currentViewMode = newViewMode;
      updateViewToggle(newViewMode);
    }
    
    // Render main content
    renderMainContent(state);
    
    // Update navigation text
    updateNavigation(state);
    
    // DON'T render growth content here - only render it when growth panel is open
    // This fixes the CSP violation
    
  } catch (error) {
    dev.error('Render error:', error);
    showToast('Render error occurred', 'error');
  } finally {
    stopTimer();
  }
}

export function renderGrowthContent(state) {
  const growthContainer = document.getElementById('growth-content');
  if (!growthContainer) return;
  
  // Check if panel is actually open
  const growthPanel = document.getElementById('growth-panel');
  if (!growthPanel || !growthPanel.classList.contains('open')) {
    return;
  }
  
  // Clear container
  growthContainer.innerHTML = '';
  
  // Simple placeholder without inline styles
  const placeholder = document.createElement('div');
  placeholder.className = 'growth-placeholder';
  
  const title = document.createElement('h4');
  title.textContent = 'Growth Metrics';
  placeholder.appendChild(title);
  
  const message = document.createElement('p');
  message.textContent = 'Complete some readings to see your growth data here.';
  placeholder.appendChild(message);
  
  growthContainer.appendChild(placeholder);
  
  // Only render charts if we have data
  if (state.growth?.graphs) {
    Object.entries(state.growth.graphs).forEach(([id, chartData]) => {
      if (chartData && chartData.chartType) {
        const chartContainer = document.createElement('div');
        chartContainer.className = 'growth-chart';
        
        const chartTitle = document.createElement('h5');
        chartTitle.textContent = id.replace(/([A-Z])/g, ' $1').trim();
        chartContainer.appendChild(chartTitle);
        
        if (window.renderCharts) {
          window.renderCharts(chartContainer, chartData);
        }
        
        growthContainer.appendChild(chartContainer);
      }
    });
  }
}

// ===== MAIN CONTENT RENDERING =====

function renderMainContent(state) {
  const root = document.getElementById(CLASSES.appRoot);
  if (!root) return;
  
  root.innerHTML = '';
  
  if (!state.days || state.days.length === 0) {
    root.appendChild(createElement(TEMPLATES.emptySchedule));
    return;
  }
  
  if (currentViewMode === 'day') {
    renderDayView(root, state);
  } else {
    renderWeekView(root, state);
  }
}

function renderDayView(container, state) {
  const days = state.days || [];
  if (days.length === 0) return;
  
  // Find the day to display based on currentViewDate
  const currentDateId = toDayId(currentViewDate);
  let dayToShow = days.find(d => d.id === currentDateId);
  
  // If not found, find closest day
  if (!dayToShow) {
    let closestIndex = 0;
    let smallestDiff = Infinity;
    
    days.forEach((day, index) => {
      const diff = Math.abs(day.date.getTime() - currentViewDate.getTime());
      if (diff < smallestDiff) {
        smallestDiff = diff;
        closestIndex = index;
      }
    });
    dayToShow = days[closestIndex];
  }
  
  const dayData = prepareDayData(dayToShow, state);
  const dayElement = createElement(TEMPLATES.dayCard(dayData));
  container.appendChild(dayElement);
}

function renderWeekView(container, state) {
  const days = state.days || [];
  if (days.length === 0) return;
  
  // Find the current week based on currentViewDate
  const currentDateId = toDayId(currentViewDate);
  let currentDay = days.find(d => d.id === currentDateId);
  
  // If current date not found, find closest day
  if (!currentDay) {
    let closestIndex = 0;
    let smallestDiff = Infinity;
    
    days.forEach((day, index) => {
      const diff = Math.abs(day.date.getTime() - currentViewDate.getTime());
      if (diff < smallestDiff) {
        smallestDiff = diff;
        closestIndex = index;
      }
    });
    currentDay = days[closestIndex];
  }
  
  const weekId = currentDay.weekId;
  const weekDays = days.filter(d => d.weekId === weekId);
  
  const weekList = document.createElement('ul');
  weekList.className = CLASSES.dayList;
  
  weekDays.forEach(day => {
    const dayData = prepareDayData(day, state, true);
    const dayElement = createElement(TEMPLATES.dayCard(dayData));
    weekList.appendChild(dayElement);
  });
  
  container.appendChild(weekList);
}

function prepareDayData(day, state, isWeekMode = false) {
  const isCompleted = state.completions?.[day.id];
  const isPast = new Date(day.date) < new Date() && !isCompleted;
  const isToday = day.id === toDayId(new Date());
  
  const dateString = day.date.toLocaleDateString('en-AU', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  return {
    id: day.id,
    dateString,
    type: day.type,
    reading: day.reading,
    memorialLabel: day.memorialLabel,
    completed: isCompleted,
    pastDue: isPast,
    notes: state.notes?.[day.id] || '',
    notesCollapsed: isWeekMode && !isToday,
    showNotesToggle: isWeekMode
  };
}

// ===== NAVIGATION =====

function updateNavigation(state) {
  const navText = document.getElementById('nav-text');
  if (!navText) return;
  
  const days = state.days || [];
  if (days.length === 0) {
    navText.textContent = 'No Schedule';
    return;
  }
  
  if (currentViewMode === 'day') {
    // Find the current day
    const currentDateId = toDayId(currentViewDate);
    let currentDay = days.find(d => d.id === currentDateId);
    
    if (!currentDay) {
      // Find closest day
      let closestIndex = 0;
      let smallestDiff = Infinity;
      
      days.forEach((day, index) => {
        const diff = Math.abs(day.date.getTime() - currentViewDate.getTime());
        if (diff < smallestDiff) {
          smallestDiff = diff;
          closestIndex = index;
        }
      });
      currentDay = days[closestIndex];
    }
    
    const dateStr = currentDay.date.toLocaleDateString('en-AU', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
    navText.textContent = dateStr;
  } else {
    // Week view
    const currentDateId = toDayId(currentViewDate);
    let currentDay = days.find(d => d.id === currentDateId);
    
    if (!currentDay) {
      // Find closest day
      let closestIndex = 0;
      let smallestDiff = Infinity;
      
      days.forEach((day, index) => {
        const diff = Math.abs(day.date.getTime() - currentViewDate.getTime());
        if (diff < smallestDiff) {
          smallestDiff = diff;
          closestIndex = index;
        }
      });
      currentDay = days[closestIndex];
    }
    
    // Calculate week start and end
    const weekStart = new Date(currentDay.date);
    const dayOfWeek = weekStart.getDay();
    weekStart.setDate(weekStart.getDate() - dayOfWeek); // Start on Sunday
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6); // End on Saturday
    
    const startStr = weekStart.toLocaleDateString('en-AU', { month: 'short', day: 'numeric' });
    const endStr = weekEnd.toLocaleDateString('en-AU', { month: 'short', day: 'numeric' });
    
    navText.textContent = `${startStr} - ${endStr}`;
  }
}

function updateViewToggle(mode) {
  const viewToggle = document.getElementById('view-toggle');
  if (!viewToggle) return;
  
  const label = viewToggle.querySelector(`.${CLASSES.viewLabel}`);
  if (label) {
    label.textContent = mode === 'week' ? 'Week' : 'Day';
  }
}

function extractWeekNumber(weekId) {
  const match = weekId.match(/week-(\d+)/);
  return match ? parseInt(match[1]) + 1 : 1;
}

// ===== GROWTH PANEL RENDERING =====

export function renderGrowthPanel(state) {
  const container = document.getElementById('growth-content');
  if (!container) return;
  
  container.innerHTML = '';
  
  // This will be implemented when we have growth definitions
  const placeholder = document.createElement('div');
  placeholder.className = 'growth-placeholder';
  placeholder.innerHTML = `
    <h4>Growth Metrics</h4>
    <p>Growth metrics will be displayed here once you start reading.</p>
  `;
  container.appendChild(placeholder);
}

// ===== HELPER FUNCTIONS =====

export function getCurrentViewMode() {
  return currentViewMode;
}

export function setCurrentViewDate(date) {
  currentViewDate = date;
  
  // Update index based on date
  const state = appState.get();
  const days = state.days || [];
  if (days.length > 0) {
    const dateId = toDayId(date);
    currentViewIndex = days.findIndex(d => d.id === dateId);
    if (currentViewIndex === -1) {
      currentViewIndex = 0;
    }
  }
}

export function getCurrentViewIndex() {
  return currentViewIndex;
}

export function setCurrentViewIndex(index) {
  currentViewIndex = index;
  
  // Also update the date
  const state = appState.get();
  const days = state.days || [];
  if (days.length > 0 && index >= 0 && index < days.length) {
    currentViewDate = days[index].date;
  }
}

export function getCurrentViewDate() {
  return currentViewDate;
}

// Make them available globally for the event handlers
window.renderApp = renderApp;
window.renderGrowthContent = renderGrowthContent;
window.getCurrentViewDate = getCurrentViewDate;
window.setCurrentViewDate = setCurrentViewDate;
window.getCurrentViewMode = getCurrentViewMode;
window.getCurrentViewIndex = getCurrentViewIndex;
window.setCurrentViewIndex = setCurrentViewIndex;
// eof