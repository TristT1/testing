// Simple debug utilities
const isDev = process.env.NODE_ENV === 'development';

export const debug = (component, message, data) => {
  if (!isDev) return;
  console.log(`[${component}]`, message, data || '');
};

export const debugError = (component, message, error) => {
  console.error(`[${component}]`, message, error);
};

export const timer = (label) => {
  if (!isDev) return () => {};
  const start = performance.now();
  return () => {
    const end = performance.now();
    console.log(`${label}: ${(end - start).toFixed(1)}ms`);
  };
};
