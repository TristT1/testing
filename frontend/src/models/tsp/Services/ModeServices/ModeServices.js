/**
 * Mode Service
 * Handles operations related to mode switching and mode-specific functionality
 */
import { useState, useCallback, useEffect, useRef } from 'react';
// Use root-level import to avoid circular dependencies
import { clearSessionPaths } from '../../Services';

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

/**
 * Hook for getting mode switching state and functions
 * @returns {Object} Object containing mode state and switching functions
 */
export const useModeSwitching = () => {
  const [currentMode, setCurrentMode] = useState(MODES[0]);
  const [setupSubmode, setSetupSubmode] = useState(SETUP_SUBMODES.MAP);
  const currentModeRef = useRef(currentMode);
  
  // Update mode reference
  useEffect(() => {
    currentModeRef.current = currentMode;
  }, [currentMode]);
  
  // Submode switching
  const handleSubmodeSwitching = useCallback((submode) => {
    setSetupSubmode(submode);
  }, []);
  
  return {
    currentMode, 
    setCurrentMode,
    currentModeRef,
    setupSubmode, 
    setSetupSubmode,
    handleSubmodeSwitching
  };
};

/**
 * Determine current active mode
 * @param {string} currentMode - Current mode
 * @returns {string} Name corresponding to active mode
 */
export const getActiveModeName = (currentMode) => {
  return currentMode || MODES[0];
};

/**
 * Determine if in auto path mode
 * @param {string} mode - Current mode
 * @returns {boolean} Whether it is auto mode
 */
export const isAutoMode = (mode) => {
  return mode === MODES[2];
};

/**
 * Determine if in custom path mode
 * @param {string} mode - Current mode
 * @returns {boolean} Whether it is custom mode
 */
export const isCustomMode = (mode) => {
  return mode === MODES[1];
};

/**
 * Determine if in set path points mode
 * @param {string} mode - Current mode
 * @returns {boolean} Whether it is set path points mode
 */
export const isSetupMode = (mode) => {
  return mode === MODES[0];
};

/**
 * Determine if in compare mode
 * @param {string} mode - Current mode
 * @returns {boolean} Whether it is compare mode
 */
export const isCompareMode = (mode) => {
  return mode === MODES[3];
}; 