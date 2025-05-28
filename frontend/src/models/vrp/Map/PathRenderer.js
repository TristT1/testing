import { updateAutoPath as updateAutoPathImpl } from './AutoPathRenderer';
import { updateCustomPath as updateCustomPathImpl } from './CustomPathRenderer';
import { setPathVisibility as setPathVisibilityImpl } from './PathVisibilityManager';

// Re-export functions with the same signatures for backward compatibility
export const updateAutoPath = updateAutoPathImpl;
export const updateCustomPath = updateCustomPathImpl;
export const setPathVisibility = setPathVisibilityImpl; 