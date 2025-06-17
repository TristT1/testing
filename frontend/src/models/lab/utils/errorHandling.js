/**
 * @fileoverview Error Handling Utility Module
 * 
 * This module provides centralized error handling functionality for the
 * LogiSim laboratory environment. It includes:
 * - Global error event handling
 * - Specific handling for visualization-related errors
 * - Error state management integration
 * 
 * The module focuses on providing a smooth user experience by:
 * - Suppressing non-critical visualization errors
 * - Properly handling and displaying critical errors
 * - Managing error state in the React component tree
 * 
 * @module errorHandling
 */

/**
 * Sets up global error handling for the application
 * Configures custom error handling for specific error types
 * 
 * @function setupErrorHandling
 * @param {Function} setError - React state setter for error messages
 * @returns {Function} Cleanup function to restore original error handler
 * 
 * @example
 * // In a React component
 * useEffect(() => {
 *   const cleanup = setupErrorHandling(setError);
 *   return cleanup;
 * }, []);
 * 
 * @description
 * This function sets up a global error handler that:
 * 1. Silently handles non-critical visualization errors:
 *    - ResizeObserver errors
 *    - vis-network related errors
 * 2. Updates component error state for critical errors
 * 3. Preserves and chains with any existing error handlers
 * 
 * The returned cleanup function should be used in useEffect cleanup
 * to restore the original error handler when the component unmounts.
 */
export const setupErrorHandling = (setError) => {
  const originalError = window.onerror;
  window.onerror = (message, source, lineno, colno, error) => {
    // Handle ResizeObserver and vis-network related errors silently
    if (message && (
      message.includes('ResizeObserver') || 
      message.includes('vis-network')
    )) {
      return true; // Prevent error propagation
    }

    // For other errors, update the error state and log
    if (setError) {
      setError(`Error: ${message}`);
    }
    return originalError ? originalError(message, source, lineno, colno, error) : false;
  };

  return () => {
    window.onerror = originalError;
  };
}; 