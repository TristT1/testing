/**
 * VRP Debug Utilities
 * Enhanced debugging functions for VRP module with performance optimizations
 */

const DEBUG_ENABLED = process.env.NODE_ENV === 'development';
const DEBUG_VERBOSE = DEBUG_ENABLED && (process.env.REACT_APP_DEBUG_VERBOSE === 'true');

// Performance tracking
const performanceTimers = new Map();

/**
 * Context debug function
 * @param {string} message - Debug message
 * @param {any} data - Additional data to log
 * @param {string} level - Debug level: 'info', 'warn', 'error', 'verbose'
 */
export const contextDebug = (message, data = null, level = 'info') => {
  if (!DEBUG_ENABLED) return;
  if (level === 'verbose' && !DEBUG_VERBOSE) return;
  
  const prefix = '[VRP-CONTEXT]';
  switch (level) {
    case 'warn':
      console.warn(`${prefix} ${message}`, data || '');
      break;
    case 'error':
      console.error(`${prefix} ${message}`, data || '');
      break;
    case 'verbose':
      if (DEBUG_VERBOSE) {
        console.log(`${prefix} [VERBOSE] ${message}`, data || '');
      }
      break;
    default:
      console.log(`${prefix} ${message}`, data || '');
  }
};

/**
 * Service debug function
 * @param {string} message - Debug message
 * @param {any} data - Additional data to log
 * @param {string} level - Debug level
 */
export const serviceDebug = (message, data = null, level = 'info') => {
  if (!DEBUG_ENABLED) return;
  if (level === 'verbose' && !DEBUG_VERBOSE) return;
  
  const prefix = '[VRP-SERVICE]';
  switch (level) {
    case 'warn':
      console.warn(`${prefix} ${message}`, data || '');
      break;
    case 'error':
      console.error(`${prefix} ${message}`, data || '');
      break;
    case 'verbose':
      if (DEBUG_VERBOSE) {
        console.log(`${prefix} [VERBOSE] ${message}`, data || '');
      }
      break;
    default:
      console.log(`${prefix} ${message}`, data || '');
  }
};

/**
 * Map debug function
 * @param {string} message - Debug message
 * @param {any} data - Additional data to log
 * @param {string} level - Debug level
 */
export const mapDebug = (message, data = null, level = 'info') => {
  if (!DEBUG_ENABLED) return;
  if (level === 'verbose' && !DEBUG_VERBOSE) return;
  
  const prefix = '[VRP-MAP]';
  switch (level) {
    case 'warn':
      console.warn(`${prefix} ${message}`, data || '');
      break;
    case 'error':
      console.error(`${prefix} ${message}`, data || '');
      break;
    case 'verbose':
      if (DEBUG_VERBOSE) {
        console.log(`${prefix} [VERBOSE] ${message}`, data || '');
      }
      break;
    default:
      console.log(`${prefix} ${message}`, data || '');
  }
};

/**
 * Path debug function
 * @param {string} message - Debug message
 * @param {any} data - Additional data to log
 * @param {string} level - Debug level
 */
export const pathDebug = (message, data = null, level = 'info') => {
  if (!DEBUG_ENABLED) return;
  if (level === 'verbose' && !DEBUG_VERBOSE) return;
  
  const prefix = '[VRP-PATH]';
  switch (level) {
    case 'warn':
      console.warn(`${prefix} ${message}`, data || '');
      break;
    case 'error':
      console.error(`${prefix} ${message}`, data || '');
      break;
    case 'verbose':
      if (DEBUG_VERBOSE) {
        console.log(`${prefix} [VERBOSE] ${message}`, data || '');
      }
      break;
    default:
      console.log(`${prefix} ${message}`, data || '');
  }
};

/**
 * General VRP debug function
 * @param {string} message - Debug message
 * @param {any} data - Additional data to log
 * @param {string} level - Debug level
 */
export const vrpDebug = (message, data = null, level = 'info') => {
  if (!DEBUG_ENABLED) return;
  if (level === 'verbose' && !DEBUG_VERBOSE) return;
  
  const prefix = '[VRP]';
  switch (level) {
    case 'warn':
      console.warn(`${prefix} ${message}`, data || '');
      break;
    case 'error':
      console.error(`${prefix} ${message}`, data || '');
      break;
    case 'verbose':
      if (DEBUG_VERBOSE) {
        console.log(`${prefix} [VERBOSE] ${message}`, data || '');
      }
      break;
    default:
      console.log(`${prefix} ${message}`, data || '');
  }
};

/**
 * Performance timing utility
 * @param {string} category - Timer category
 * @param {string} operation - Operation name
 * @returns {Function} End timing function
 */
export const debugTime = (category, operation) => {
  if (!DEBUG_ENABLED) return () => {}; // Return no-op function
  
  const key = `${category}-${operation}`;
  const startTime = performance.now();
  performanceTimers.set(key, startTime);
  
  return () => {
    const endTime = performance.now();
    const duration = endTime - startTime;
    performanceTimers.delete(key);
    
    if (duration > 10) { // Only log operations taking more than 10ms
      console.log(`[PERF] ${category} ${operation}: ${duration.toFixed(2)}ms`);
    }
  };
};

/**
 * Throttled debug function to prevent log spam
 * @param {string} key - Unique key for throttling
 * @param {Function} debugFn - Debug function to call
 * @param {number} throttleMs - Throttle time in milliseconds
 */
const throttleTimers = new Map();
export const throttledDebug = (key, debugFn, throttleMs = 1000) => {
  if (!DEBUG_ENABLED) return;
  
  const now = Date.now();
  const lastCall = throttleTimers.get(key);
  
  if (!lastCall || (now - lastCall) > throttleMs) {
    debugFn();
    throttleTimers.set(key, now);
  }
};
