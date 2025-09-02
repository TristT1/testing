/**
 * @fileoverview Data Processing Utility Module
 * 
 * This module provides utility functions for processing and comparing path data
 * in the LogiSim laboratory environment. It includes functionality for:
 * - Path comparison analysis
 * - Cost calculation
 * - Data transformation for visualization
 * 
 * The module helps in analyzing and presenting the differences between
 * user-defined paths and algorithm-generated shortest paths.
 * 
 * @module dataProcessing
 */

/**
 * Generates comparison data rows for path analysis
 * Creates a step-by-step comparison between user path and shortest path
 * 
 * @function getComparisonRows
 * @param {Array} userPath - Array of node IDs in user-defined path
 * @param {Array} shortestPath - Array of node IDs in shortest path
 * @param {Function} getEdgeCost - Function to calculate edge cost between nodes
 * @returns {Array<ComparisonRow>} Array of comparison data rows
 * 
 * @typedef {Object} ComparisonRow
 * @property {number} step - Step number in the path (1-based)
 * @property {string|number} userNode - Node ID in user path ("-" if no node)
 * @property {string|number} systemNode - Node ID in shortest path ("-" if no node)
 * @property {string|number} userCostStep - Edge cost in user path ("-" if no edge)
 * @property {string|number} systemCostStep - Edge cost in shortest path ("-" if no edge)
 * 
 * @example
 * const rows = getComparisonRows(
 *   [1, 2, 3],           // User path
 *   [1, 4, 3],           // Shortest path
 *   (from, to) => {...}  // Cost calculation function
 * );
 * 
 * // Example return value:
 * // [
 * //   { step: 1, userNode: 1, systemNode: 1, userCostStep: "-", systemCostStep: "-" },
 * //   { step: 2, userNode: 2, systemNode: 4, userCostStep: 5, systemCostStep: 3 },
 * //   { step: 3, userNode: 3, systemNode: 3, userCostStep: 4, systemCostStep: 2 }
 * // ]
 */
export const getComparisonRows = (userPath, shortestPath, getEdgeCost) => {
  const maxLen = Math.max(userPath.length, shortestPath.length);
  const rows = [];

  for (let i = 0; i < maxLen; i++) {
    const userNode = userPath[i] ?? "-";
    const systemNode = shortestPath[i] ?? "-";

    let userCostStep = "-";
    let systemCostStep = "-";

    if (i > 0 && i < userPath.length) {
      userCostStep = getEdgeCost(userPath[i - 1], userPath[i]);
    }

    if (i > 0 && i < shortestPath.length) {
      systemCostStep = getEdgeCost(shortestPath[i - 1], shortestPath[i]);
    }

    rows.push({
      step: i + 1,
      userNode,
      systemNode,
      userCostStep,
      systemCostStep
    });
  }

  return rows;
}; 