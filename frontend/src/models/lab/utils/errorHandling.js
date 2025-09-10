// Error handling utility for lab visualization components
export const setupErrorHandling = (setError) => {
  const originalError = window.onerror;
  
  window.onerror = (message, source, lineno, colno, error) => {
    // Ignore known visualization errors
    if (message?.includes('ResizeObserver') || message?.includes('vis-network')) {
      return true;
    }

    if (setError) {
      setError(`Error: ${message}`);
    }
    return originalError ? originalError(message, source, lineno, colno, error) : false;
  };

  return () => window.onerror = originalError;
}; 