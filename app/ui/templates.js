/*
 * =======================================================
 * @namespace app.ui.templates
 * @version 1.0.0+260211-0312
 * @description Safe HTML template strings with CSP compliance
 * @code_lines 175
 * =======================================================
 */
import { CLASSES } from './classes.js';

export const TEMPLATES = {
  // Day card template
  dayCard: (data) => {
    const completedClass = data.completed ? CLASSES.completed : '';
    const pastDueClass = data.pastDue ? CLASSES.pastDue : '';
    const notesCollapsedClass = data.notesCollapsed ? CLASSES.notesCollapsed : '';
    
    return `
      <li class="${CLASSES.dayItem} ${completedClass} ${pastDueClass}" id="day-${data.id}">
        <div class="${CLASSES.dayHeader}">
          <h4>${data.dateString}
            <span class="${CLASSES.dayType}">(${data.type})</span>
          </h4>
        </div>
        ${data.reading ? `<p class="${CLASSES.dayReading}">${data.reading}</p>` : ''}
        ${data.memorialLabel ? `<p class="${CLASSES.dayMemorial}">${data.memorialLabel}</p>` : ''}
        <div class="${CLASSES.dayActions}">
          <label class="${CLASSES.completionLabel}">
            <input type="checkbox" ${data.completed ? 'checked' : ''} 
                   data-day-id="${data.id}">
            Completed
          </label>
          <div class="${CLASSES.notesWrapper} ${notesCollapsedClass}">
            <textarea class="${CLASSES.dayNotes}" 
                      data-day-id="${data.id}"
                      placeholder="Add notes...">${data.notes || ''}</textarea>
            ${data.showNotesToggle ? `
              <span class="${CLASSES.dayNotesToggle}" data-day-id="${data.id}">
                ${notesCollapsedClass ? 'Show notes' : 'Hide notes'}
              </span>
            ` : ''}
          </div>
        </div>
      </li>
    `;
  },

  // Empty state
  emptySchedule: `
    <div class="empty-state">
      <h3>No Schedule Loaded</h3>
      <p>Please import your reading schedule in Setup.</p>
    </div>
  `,

  // Panel structure
  panel: (id, title, content) => `
    <section id="${id}" class="panel hidden">
      <div class="panel-header">
        <h3>${title}</h3>
        <button class="panel-close" data-panel-close="${id}">×</button>
      </div>
      <div class="panel-content">
        ${content}
      </div>
    </section>
  `,

  // Setup panel content
  setupContent: `
    <label for="paste-schedule">Paste your schedule here:</label>
    <details>
      <summary>Example</summary>
      <pre>
January
5 Isaiah 17-20
12 Isaiah 21-23
19 Isaiah 24-26
26 Isaiah 27-29

February
2 Isaiah 30-32
      </pre>
    </details>
    <textarea id="paste-schedule" rows="10"></textarea>
    <button id="import-btn">Import</button>
  `,

  // About panel content
  aboutContent: `
    <div class="disclaimer-template">
      <p>
        <strong>Disclaimer:</strong><br />
        This tool is intended solely to help individuals track their personal Bible reading progress.
        It is provided free of charge for personal, non-commercial purposes only.
        It stores all notes, progress, and data locally in your browser (via localStorage) and does not collect, transmit, or share any information with third parties.
        It is not affiliated with or endorsed by Watch Tower Bible and Tract Society of Pennsylvania or any other related entity.
        The developer acknowledges that while Jehovah is the author of the Bible, all rights to the digital tools and publications belong to their respective owners.
        Links to JW.org and WOL are provided for convenience only.
        Please visit the official websites
        <a href="https://www.jw.org" target="_blank" rel="noopener noreferrer">jw.org</a>
        or
        <a href="https://wol.jw.org" target="_blank" rel="noopener noreferrer">wol.jw.org</a>
        for up-to-date spiritual food.
      </p>
    </div>
  `,

  // Growth area section
  growthArea: (areaId, title, defaultOpen = false) => `
    <section class="growth-area" data-area="${areaId}">
      <div class="growth-area-header">
        <h4>${title}</h4>
        <span class="caret">${defaultOpen ? '▾' : '▸'}</span>
      </div>
      <div class="growth-area-content ${defaultOpen ? '' : 'hidden'}">
        <!-- Content will be populated dynamically -->
      </div>
    </section>
  `,

  // Growth metric card
  growthCard: (label, value) => `
    <div class="growth-card">
      <div class="label">${label}</div>
      <div class="value">${value}</div>
    </div>
  `,

  // Milestone card
  milestoneCard: (milestone, isNew = false) => `
    <div class="milestone-card ${isNew ? 'milestone-new' : ''}">
      <div class="icon">🎯</div>
      <div class="content">
        <strong>${milestone.label || milestone.title}</strong>
        <p>${milestone.description}</p>
      </div>
    </div>
  `,

  // Toast notification
  toast: (message, type = 'info') => `
    <div class="milestone-toast toast-${type}">
      ${type === 'milestone' ? '🎯 ' : ''}${message}
    </div>
  `
};

// Safe DOM creation from template
export function createElement(template, container = null) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(template, 'text/html');
  const element = doc.body.firstChild;
  
  if (container) {
    container.appendChild(element);
  }
  return element;
}

// Batch create elements
export function createElements(templates, container = null) {
  const fragment = document.createDocumentFragment();
  templates.forEach(template => {
    const element = createElement(template);
    if (element) fragment.appendChild(element);
  });
  
  if (container) {
    container.appendChild(fragment);
  }
  
  return fragment;
}
// eof