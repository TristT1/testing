import { useState, useRef, useCallback } from 'react';

// Mode constants
export const MODES = [
  'Setup Points',    // Setup mode - Add and manage location points
  'Custom Path',     // Custom mode - Manually plan path
  'Auto Path',       // Auto mode - Algorithm solves path
  'Compare Paths'    // Compare mode - Compare different paths
];

// Setup mode submodes
export const SETUP_SUBMODES = {
  MAP: 'Map Points',      // Add points by clicking on map
  MANUAL: 'Manual Input'  // Add points by manually entering coordinates
};

// Mode management hook
export const useModeSwitching = () => {
  // Current mode state
  const [currentMode, setCurrentMode] = useState(MODES[0]);
  const currentModeRef = useRef(currentMode);
  
  // Setup submode state
  const [setupSubmode, setSetupSubmode] = useState(SETUP_SUBMODES.MAP);
  
  // Update mode and ref
  const handleModeChange = useCallback((newMode) => {
    setCurrentMode(newMode);
    currentModeRef.current = newMode;
  }, []);
  
  // Setup submode switching
  const handleSubmodeSwitching = useCallback((newSubmode) => {
    setSetupSubmode(newSubmode);
  }, []);
  
  return {
    currentMode,
    setCurrentMode: handleModeChange,
    currentModeRef,
    setupSubmode,
    setSetupSubmode,
    handleSubmodeSwitching
  };
};

// Get active mode name
export const getActiveModeName = (mode) => {
  return MODES.find(m => m === mode) || MODES[0];
};

// Mode check functions
export const isAutoMode = (mode) => mode === MODES[2];
export const isCustomMode = (mode) => mode === MODES[1];
export const isSetupMode = (mode) => mode === MODES[0];
export const isCompareMode = (mode) => mode === MODES[3]; 