/*
 * =======================================================
 * @namespace app.core.dev
 * @version 1.0.0+260211-0306
 * @description Development mode utilities for debugging
 * @code_lines 283
 * =======================================================
 */
const DEV_MODE_ENABLED = localStorage.getItem('dev_mode') === 'true' || 
                         window.location.search.includes('dev=true');

class DevMode {
  constructor() {
    this.enabled = DEV_MODE_ENABLED;
    this.stateHistory = [];
    this.cspViolations = [];
    this.setupCSPMonitoring();
    
    if (this.enabled) {
      this.log('Development mode enabled');
      this.setupConsoleEnhancements();
    }
  }

  // ===== STATE CHANGE LOGGING =====
  
  logStateChange(action, prevState, nextState) {
    if (!this.enabled) return;
    
    const entry = {
      timestamp: new Date().toISOString(),
      action,
      prev: this._safeClone(prevState),
      next: this._safeClone(nextState),
      changes: this._findChanges(prevState, nextState)
    };
    
    this.stateHistory.push(entry);
    
    console.groupCollapsed(`🔁 State Change: ${action}`);
    console.log('📅 Timestamp:', entry.timestamp);
    console.log('🔄 Changes:', entry.changes);
    console.log('📤 Previous:', entry.prev);
    console.log('📥 Next:', entry.next);
    console.groupEnd();
    
    // Keep history manageable
    if (this.stateHistory.length > 100) {
      this.stateHistory.shift();
    }
  }

  _safeClone(obj) {
    try {
      return JSON.parse(JSON.stringify(obj));
    } catch {
      return '[Circular or unserializable]';
    }
  }

  _findChanges(prev, next) {
    const changes = {};
    
    if (!prev || !next) return changes;
    
    const allKeys = new Set([...Object.keys(prev), ...Object.keys(next)]);
    
    for (const key of allKeys) {
      const prevVal = prev[key];
      const nextVal = next[key];
      
      if (JSON.stringify(prevVal) !== JSON.stringify(nextVal)) {
        changes[key] = {
          from: prevVal,
          to: nextVal
        };
      }
    }
    
    return changes;
  }

  // ===== CSP VIOLATION MONITORING =====
  
  setupCSPMonitoring() {
    if (!this.enabled) return;
    
    // Monitor inline event handlers
    document.addEventListener('DOMContentLoaded', () => {
      this._checkInlineEventHandlers();
    });
    
    // Monitor eval() usage
    this._monitorEval();
    
    // Monitor style injections
    this._monitorStyleInjections();
    
    // Monitor script elements
    const observer = new MutationObserver((mutations) => {
      mutations.forEach(mutation => {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach(node => {
            if (node.tagName === 'SCRIPT' && !node.src) {
              this.logCSPViolation('Inline script detected', node);
            }
            if (node.tagName === 'STYLE' && !node.sheet) {
              this.logCSPViolation('Inline style detected', node);
            }
          });
        }
      });
    });
    
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
    
    // Listen for security policy violation events
    document.addEventListener('securitypolicyviolation', (e) => {
      this.logCSPViolation('CSP Violation Reported', {
        violatedDirective: e.violatedDirective,
        blockedURI: e.blockedURI,
        sourceFile: e.sourceFile,
        lineNumber: e.lineNumber,
        columnNumber: e.columnNumber
      });
    });
  }

  _checkInlineEventHandlers() {
    const elementsWithInlineHandlers = document.querySelectorAll('*');
    elementsWithInlineHandlers.forEach(el => {
      for (const attr of el.attributes) {
        if (attr.name.startsWith('on')) {
          this.logCSPViolation('Inline event handler detected', {
            element: el.tagName,
            attribute: attr.name,
            value: attr.value.substring(0, 100)
          });
        }
      }
    });
  }

  _monitorEval() {
    const originalEval = window.eval;
    window.eval = function(code) {
      dev.logCSPViolation('eval() called', { code: code.substring(0, 200) });
      return originalEval(code);
    };
    
    window.Function = new Proxy(window.Function, {
      construct(target, args) {
        dev.logCSPViolation('Function constructor called', { 
          args: args.map(a => typeof a === 'string' ? a.substring(0, 200) : a) 
        });
        return new target(...args);
      }
    });
  }

  _monitorStyleInjections() {
    const originalSetAttribute = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function(name, value) {
      if (name === 'style' && value && value.includes('javascript:')) {
        dev.logCSPViolation('Potential unsafe style attribute', {
          element: this.tagName,
          value: value.substring(0, 200)
        });
      }
      return originalSetAttribute.call(this, name, value);
    };
  }

  logCSPViolation(type, data) {
    const violation = {
      timestamp: new Date().toISOString(),
      type,
      data: this._safeClone(data),
      stack: new Error().stack.split('\n').slice(2, 6).join('\n')
    };
    
    this.cspViolations.push(violation);
    
    console.warn('🚨 CSP Violation Detected:', violation);
    
    // Send to error tracking if available
    if (window.trackError) {
      window.trackError('csp_violation', violation);
    }
  }

  // ===== CONSOLE ENHANCEMENTS =====
  
  setupConsoleEnhancements() {
    // Add state inspection command
    window.inspectState = () => {
      console.group('📊 App State Inspection');
      console.log('State History:', this.stateHistory);
      console.log('CSP Violations:', this.cspViolations);
      console.groupEnd();
      return this;
    };
    
    // Add dev commands
    window.dev = {
      enable: () => {
        localStorage.setItem('dev_mode', 'true');
        console.log('🔄 Dev mode enabled. Refresh to apply.');
      },
      disable: () => {
        localStorage.removeItem('dev_mode');
        console.log('🔄 Dev mode disabled. Refresh to apply.');
      },
      clearStorage: () => {
        localStorage.clear();
        console.log('🧹 Storage cleared.');
      },
      exportState: () => {
        const data = JSON.stringify(this.stateHistory, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'state-debug.json';
        a.click();
        console.log('💾 State exported.');
      }
    };
    
    console.log('🔧 Dev commands available: inspectState(), dev.enable(), dev.disable()');
  }

  // ===== UTILITY METHODS =====
  
  log(...args) {
    if (this.enabled) {
      console.log('🔍', ...args);
    }
  }
  
  warn(...args) {
    if (this.enabled) {
      console.warn('⚠️', ...args);
    }
  }
  
  error(...args) {
    if (this.enabled) {
      console.error('❌', ...args);
    }
  }
  
  // ===== PERFORMANCE MONITORING =====
  
  startTimer(label) {
    if (!this.enabled) return () => {};
    
    const start = performance.now();
    return () => {
      const duration = performance.now() - start;
      console.log(`⏱️ ${label}: ${duration.toFixed(2)}ms`);
    };
  }
  
  // ===== GETTERS =====
  
  getStats() {
    return {
      enabled: this.enabled,
      stateChanges: this.stateHistory.length,
      cspViolations: this.cspViolations.length,
      lastStateChange: this.stateHistory[this.stateHistory.length - 1]?.timestamp,
      lastCSPViolation: this.cspViolations[this.cspViolations.length - 1]?.timestamp
    };
  }
}

// Export singleton instance
export const dev = new DevMode();
// eof