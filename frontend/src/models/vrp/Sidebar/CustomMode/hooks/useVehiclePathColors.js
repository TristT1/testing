import { useState, useCallback } from 'react';
import { COLORS_POOL } from '../utils';

/**
 * Path Color Management Hook
 * Responsible for managing color assignments for VRP paths
 */
export const useVehiclePathColors = (initialColors = new Set()) => {
  // Track used colors to avoid duplicates
  const [usedColors, setUsedColors] = useState(initialColors);
  
  // Generate a random color, ensuring minimal repetition when possible
  const getRandomColor = useCallback(() => {
    // Filter out colors that are already in use
    const availableColors = COLORS_POOL.filter(color => !usedColors.has(color));
    
    // If all colors are used, reset and use any color
    if (availableColors.length === 0) {
      return COLORS_POOL[Math.floor(Math.random() * COLORS_POOL.length)];
    }
    
    // Choose a random color from available colors
    const randomColor = availableColors[Math.floor(Math.random() * availableColors.length)];
    
    // Add to the set of used colors
    setUsedColors(prev => new Set([...prev, randomColor]));
    
    return randomColor;
  }, [usedColors]);

  // Update the set of used colors
  const updateUsedColors = useCallback((colors) => {
    if (colors instanceof Set) {
      setUsedColors(colors);
    } else if (Array.isArray(colors)) {
      setUsedColors(new Set(colors));
    }
  }, []);
  
  // Reset the color set
  const resetColors = useCallback(() => {
    setUsedColors(new Set());
  }, []);
  
  return {
    usedColors,
    getRandomColor,
    updateUsedColors,
    resetColors
  };
}; 