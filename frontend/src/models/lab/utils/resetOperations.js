/**
 * @fileoverview Reset Operations Utility Module
 * 
 * This module provides utility functions for resetting various states and
 * calculations in the LogiSim laboratory environment. It includes:
 * - Manual path reset functionality
 * - Automatic path reset functionality
 * - Complete state reset functionality
 * 
 * The module ensures clean state management and proper cleanup of
 * path-finding related data.
 * 
 * @module resetOperations
 */

/**
 * Resets the manual path state
 * Provides options for complete reset or removing only the last node
 * 
 * @function handleResetManual
 * @param {string} [action] - Optional action type ('undo_last' to remove only the last node)
 * @param {Array} userPath - Current user-defined path
 * @param {Function} setUserPath - State setter for user path
 * @param {Function} setUserCost - State setter for path cost
 * @param {Function} getEdgeCost - Function to calculate edge cost between nodes
 * 
 * @example
 * // Reset entire path
 * handleResetManual(null, userPath, setUserPath, setUserCost, getEdgeCost);
 * 
 * // Remove last node only
 * handleResetManual('undo_last', userPath, setUserPath, setUserCost, getEdgeCost);
 */
export const handleResetManual = (action, userPath, setUserPath, setUserCost, getEdgeCost) => {
  if (action === 'undo_last' && userPath.length > 0) {
    // Remove only the last node from the path
    const newPath = userPath.slice(0, -1);
    setUserPath(newPath);
    
    // Recalculate the cost for the new path
    let newCost = 0;
    for (let i = 0; i < newPath.length - 1; i++) {
      newCost += getEdgeCost(newPath[i], newPath[i + 1]);
    }
    setUserCost(newCost);
  } else {
    // Reset the entire path
    setUserPath([]);
    setUserCost(0);
  }
};

/**
 * Resets the automatic path calculation state
 * Clears all algorithm-related states including paths, nodes, and visualization steps
 * 
 * @function handleResetAuto
 * @param {Object} params - Reset parameters object
 * @param {Function} params.setShortestPath - State setter for shortest path
 * @param {Function} params.setShortestCost - State setter for shortest path cost
 * @param {Function} params.setStartNode - State setter for start node
 * @param {Function} params.setEndNode - State setter for end node
 * @param {Function} params.setSteps - State setter for algorithm steps
 * 
 * @example
 * handleResetAuto({
 *   setShortestPath,
 *   setShortestCost,
 *   setStartNode,
 *   setEndNode,
 *   setSteps
 * });
 */
export const handleResetAuto = ({
  setShortestPath,
  setShortestCost,
  setStartNode,
  setEndNode,
  setSteps
}) => {
  setShortestPath([]);
  setShortestCost(0);
  setStartNode(null);
  setEndNode(null);
  setSteps([]);
};

/**
 * Resets all paths and calculations
 * Combines manual and automatic reset operations
 * 
 * @function handleResetAll
 * @param {Function} resetManual - Function to reset manual path state
 * @param {Function} resetAuto - Function to reset automatic path state
 * 
 * @example
 * handleResetAll(
 *   () => handleResetManual(null, userPath, setUserPath, setUserCost),
 *   () => handleResetAuto({setShortestPath, setShortestCost, setStartNode, setEndNode, setSteps})
 * );
 */
export const handleResetAll = (resetManual, resetAuto) => {
  resetManual();
  resetAuto();
}; 