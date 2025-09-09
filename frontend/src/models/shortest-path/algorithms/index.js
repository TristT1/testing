/**
 * Algorithm Registry
 * 
 * Manages different shortest path algorithm implementations
 * and provides a unified interface for algorithm execution.
 */

import dijkstra from './dijkstra';

/**
 * Available algorithms mapping (fallback for offline mode)
 */
export const algorithms = {
  dijkstra: {
    name: "Dijkstra's Algorithm",
    description: 'Finds shortest path in weighted graphs with non-negative weights',
    implementation: dijkstra,
    complexity: 'O((V + E) log V)',
    suitableFor: ['Positive weights', 'Single source', 'Optimal path']
  }
  // Future algorithms can be added here:
  // bellmanFord: { ... },
  // floydWarshall: { ... }
};

/**
 * Get available algorithms
 */
export const getAvailableAlgorithms = () => {
  return Object.keys(algorithms).map(key => ({
    id: key,
    ...algorithms[key]
  }));
};

/**
 * Get algorithm by ID
 */
export const getAlgorithm = (algorithmId) => {
  return algorithms[algorithmId]?.implementation;
};

/**
 * Execute algorithm with given parameters
 */
export const executeAlgorithm = (algorithmId, nodes, edges, start, end) => {
  const algorithm = getAlgorithm(algorithmId);
  
  if (!algorithm) {
    throw new Error(`Algorithm '${algorithmId}' not found`);
  }
  
  return algorithm(nodes, edges, start, end);
};

/**
 * Validate algorithm parameters
 */
export const validateParameters = (nodes, edges, start, end) => {
  const errors = [];
  
  if (!nodes || nodes.length === 0) {
    errors.push('No nodes provided');
  }
  
  if (!edges || edges.length === 0) {
    errors.push('No edges provided');
  }
  
  if (!start || !end) {
    errors.push('Start and end nodes must be specified');
  }
  
  if (start === end) {
    errors.push('Start and end nodes must be different');
  }
  
  // Check if start and end nodes exist
  const nodeIds = nodes.map(n => n.id);
  if (!nodeIds.includes(start)) {
    errors.push(`Start node ${start} not found in graph`);
  }
  
  if (!nodeIds.includes(end)) {
    errors.push(`End node ${end} not found in graph`);
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

const algorithmManager = {
  getAvailableAlgorithms,
  getAlgorithm,
  executeAlgorithm,
  validateParameters
};

export default algorithmManager;

