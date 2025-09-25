// Debug utilities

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

// Main debug logger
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

// Quick performance timer
export const debugTime = (component, operation) => {
  if (!DEBUG_ENABLED) return () => {};
  
  const startTime = performance.now();
  
  return () => {
    const duration = performance.now() - startTime;
    debugLog(component, `${operation} completed in ${duration.toFixed(2)}ms`, null, 'info');
  };
};

// Shortcuts for different components
export const mapDebug = (msg, data) => debugLog('MAP', msg, data);
export const pathDebug = (msg, data) => debugLog('PATH', msg, data);
export const contextDebug = (msg, data) => debugLog('CTX', msg, data);

export const isDebugEnabled = () => DEBUG_ENABLED;
