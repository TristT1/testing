/**
 * TSP Debug Utilities
 * Centralized debug logging with environment-based control
 */

// Enable debug logs only in development environment
const DEBUG_ENABLED = process.env.NODE_ENV === 'development';

// Debug log levels
const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1, 
  INFO: 2,
  DEBUG: 3
};

// Current log level (can be adjusted)
const CURRENT_LOG_LEVEL = DEBUG_ENABLED ? LOG_LEVELS.DEBUG : LOG_LEVELS.ERROR;

/**
 * Debug logger with conditional execution
 * @param {string} component - Component name (e.g., 'MAP', 'PATH-RENDERER')
 * @param {string} message - Log message
 * @param {*} data - Optional data to log
 * @param {string} level - Log level ('error', 'warn', 'info', 'debug')
 */
export const debugLog = (component, message, data = null, level = 'debug') => {
  if (!DEBUG_ENABLED) return;
  
  const logLevel = LOG_LEVELS[level.toUpperCase()] || LOG_LEVELS.DEBUG;
  if (logLevel > CURRENT_LOG_LEVEL) return;
  
  const timestamp = new Date().toISOString().slice(11, 23); // HH:mm:ss.sss
  const prefix = `[${timestamp}] [${component}]`;
  
  switch (level.toLowerCase()) {
    case 'error':
      console.error(`${prefix} ${message}`, data || '');
      break;
    case 'warn':
      console.warn(`${prefix} ${message}`, data || '');
      break;
    case 'info':
      console.info(`${prefix} ${message}`, data || '');
      break;
    case 'debug':
    default:
      console.log(`${prefix} ${message}`, data || '');
      break;
  }
};

/**
 * Performance timing utility
 * @param {string} component - Component name
 * @param {string} operation - Operation name
 * @returns {function} End timing function
 */
export const debugTime = (component, operation) => {
  if (!DEBUG_ENABLED) return () => {};
  
  const startTime = performance.now();
  const label = `${component}-${operation}`;
  
  return () => {
    const duration = performance.now() - startTime;
    debugLog(component, `${operation} completed in ${duration.toFixed(2)}ms`, null, 'info');
  };
};

/**
 * Component-specific debug loggers
 */
export const mapDebug = (message, data) => debugLog('MAP', message, data);
export const pathDebug = (message, data) => debugLog('PATH-RENDERER', message, data);
export const contextDebug = (message, data) => debugLog('CONTEXT', message, data);
export const interactionDebug = (message, data) => debugLog('INTERACTION', message, data);

/**
 * Debug state checker
 */
export const isDebugEnabled = () => DEBUG_ENABLED;

/**
 * Conditional debug wrapper
 * Only executes the function if debug is enabled
 */
export const ifDebug = (fn) => {
  if (DEBUG_ENABLED && typeof fn === 'function') {
    return fn();
  }
  return undefined;
};
