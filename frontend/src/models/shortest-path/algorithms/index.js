// Shortest path algorithms

import dijkstra from './dijkstra';

// Available algorithms
export const algorithms = {
  dijkstra: {
    name: "Dijkstra's Algorithm",
    description: 'Finds shortest path in graphs',
    implementation: dijkstra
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

