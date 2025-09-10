/**
 * Mode Service
 * Handles operations related to mode switching and mode-specific functionality
 */
import { useState, useCallback, useEffect, useRef } from 'react';

// Mode constants
export const MODES = [
  'Setup Points',    // Setup mode - Add and manage location points
  'Custom Path',     // Custom mode - Manually plan path
  'Auto Path',       // Auto mode - Algorithm solves path
  'Compare Paths'    // Compare mode - Compare different paths
];

export const useModeSwitching = () => {
  const [currentMode, setCurrentMode] = useState(MODES[0]);
  const currentModeRef = useRef(currentMode);
  
  // Update mode reference when mode changes
  useEffect(() => {
    currentModeRef.current = currentMode;
  }, [currentMode]);
  
  return {
    currentMode, 
    setCurrentMode,
    currentModeRef
  };
};

export const getActiveModeName = (currentMode) => currentMode || MODES[0];

export const isAutoMode = (mode) => mode === MODES[2];
export const isCustomMode = (mode) => mode === MODES[1];
export const isSetupMode = (mode) => mode === MODES[0];
export const isCompareMode = (mode) => mode === MODES[3]; 