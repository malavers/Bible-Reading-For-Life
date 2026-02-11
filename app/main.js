/*
 * =======================================================
 * @namespace app.main
 * @version 1.0.0+260211-0323
 * @description Bootstrap with dev mode integration
 * @code_lines 87
 * =======================================================
 */
import { appState, dev } from './core/index.js';
import { initUI, renderApp, initEventDelegation  } from './ui/index.js';
import { buildSchedule } from './modules/scheduler.js';
import { computeAllGrowth } from './modules/growth.js';
import { evaluateMilestones } from './modules/milestones.js';

async function initApp() {
  console.log('App starting...');
  
  try {
    // Initialize UI
    console.log('Initializing UI...');
    initUI();
    
    // Initialize event delegation
    console.log('Initializing event delegation...');
    initEventDelegation();
    
    // Get current state
    const state = appState.get();
    console.log('State loaded:', state);
    
    // Process schedule if available
    if (state.scheduleWeeks && state.scheduleWeeks.length > 0) {
      console.log('Building schedule from', state.scheduleWeeks.length, 'weeks...');
      const days = buildSchedule(state.scheduleWeeks, state.settings, 3);
      
      console.log('Computing growth...');
      const growth = computeAllGrowth(days, state.completions, state.notes);
      
      console.log('Evaluating milestones...');
      const { unlockedBadges, milestones } = evaluateMilestones(
        growth.stats || {}, 
        state.notes || {}, 
        state.unlockedBadges || []
      );
      
      // Update state
      appState.update({ 
        days, 
        growth,
        unlockedBadges,
        milestones
      });
      
      console.log('Schedule processed:', days.length, 'days');
    } else {
      console.log('No schedule loaded. Please import in Setup.');
      
      // Show setup panel automatically if no schedule
      setTimeout(() => {
        const setupToggle = document.getElementById('setup-toggle');
        if (setupToggle) {
          setupToggle.click();
          console.log('Auto-opened setup panel');
        }
      }, 500);
    }
    
    // Render the app
    renderApp(appState.get());
    
    console.log('App initialized successfully');
    
    // Add debug helpers to window
    window.debugState = () => {
      console.log('Current state:', appState.get());
      console.log('Days:', appState.get().days?.length || 0);
      console.log('Schedule weeks:', appState.get().scheduleWeeks?.length || 0);
    };
    
  } catch (error) {
    console.error('App initialization failed:', error);
    showError('Failed to initialize application', error);
  }
}

function showError(message, error) {
  console.error('App Error:', error);
  const root = document.getElementById('app-root');
  if (root) {
    root.innerHTML = `
      <div class="error-state">
        <h3>Application Error</h3>
        <p>${message}</p>
        <pre>${error?.message || 'Unknown error'}</pre>
        <button onclick="location.reload()">Reload Application</button>
        <br><br>
        <button onclick="localStorage.clear(); location.reload();">Clear Storage & Reload</button>
      </div>
    `;
  }
}

// Start the app
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM Content Loaded');
  console.log('Dev mode:', dev.enabled ? 'ENABLED' : 'disabled');
  console.log('Use ?dev=true in URL to enable dev mode');
  
  // Add global error handler
  window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
  });
  
  initApp();
});