/**
 * @fileoverview Custom Hook for Lab Environment State Management
 * 
 * This hook centralizes all state management logic for the Lab component,
 * providing a clean and organized way to manage the complex state required
 * for the laboratory environment.
 * 
 * State Categories:
 * 1. Mode and Path States - Handles operation modes and path data
 * 2. Algorithm States - Manages algorithm selection and execution
 * 3. Graph States - Controls graph structure and modifications
 * 4. UI States - Manages loading, errors, and visualization
 * 
 * @module useLabState
 * @requires react
 */

import { useState } from 'react';

/**
 * @typedef {Object} LabState
 * @property {string} mode - Current operation mode ('view' or 'edit')
 * @property {Function} setMode - Mode state setter
 * @property {Array} userPath - User-defined path sequence
 * @property {Function} setUserPath - User path setter
 * @property {number} userCost - Cost of user-defined path
 * @property {Function} setUserCost - User cost setter
 * @property {Array} shortestPath - Algorithm-generated shortest path
 * @property {Function} setShortestPath - Shortest path setter
 * @property {number} shortestCost - Cost of shortest path
 * @property {Function} setShortestCost - Shortest cost setter
 * @property {string|null} startNode - Starting node ID
 * @property {Function} setStartNode - Start node setter
 * @property {string|null} endNode - Ending node ID
 * @property {Function} setEndNode - End node setter
 * @property {string} algorithm - Selected algorithm identifier
 * @property {Function} setAlgorithm - Algorithm setter
 * @property {Object} availableAlgorithms - Available algorithm options
 * @property {Function} setAvailableAlgorithms - Available algorithms setter
 * @property {boolean} isLoading - Loading state indicator
 * @property {Function} setIsLoading - Loading state setter
 * @property {Object|null} error - Error state
 * @property {Function} setError - Error state setter
 * @property {boolean} networkError - Network error indicator
 * @property {Function} setNetworkError - Network error setter
 * @property {Array} steps - Algorithm visualization steps
 * @property {Function} setSteps - Steps setter
 * @property {number} currentStepIndex - Current visualization step index
 * @property {Function} setCurrentStepIndex - Step index setter
 * @property {boolean} showingSteps - Step visualization toggle
 * @property {Function} setShowingSteps - Step visualization setter
 * @property {Array} nodes - Graph nodes data
 * @property {Function} setNodes - Nodes setter
 * @property {Array} edges - Graph edges data
 * @property {Function} setEdges - Edges setter
 */

/**
 * Custom hook for managing Lab page state
 * 
 * @function useLabState
 * @param {Array} initialNodes - Initial graph nodes data
 * @param {Array} initialEdges - Initial graph edges data
 * @returns {LabState} Object containing all state values and setters
 * 
 * @example
 * const {
 *   mode, setMode,
 *   userPath, setUserPath,
 *   // ... other state values
 * } = useLabState(initialNodes, initialEdges);
 */
export const useLabState = (initialNodes, initialEdges) => {
  // Mode and path management states
  const [mode, setMode] = useState('view');
  const [userPath, setUserPath] = useState([]);
  const [userCost, setUserCost] = useState(0);
  const [shortestPath, setShortestPath] = useState([]);
  const [shortestCost, setShortestCost] = useState(0);
  const [startNode, setStartNode] = useState(null);
  const [endNode, setEndNode] = useState(null);
  const [algorithm, setAlgorithm] = useState("dijkstra");
  const [availableAlgorithms, setAvailableAlgorithms] = useState({});
  
  // UI feedback states
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [networkError, setNetworkError] = useState(false);
  
  // Algorithm visualization states
  const [steps, setSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [showingSteps, setShowingSteps] = useState(false);
  
  // Graph data states
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);

  return {
    // Mode and path states
    mode, setMode,
    userPath, setUserPath,
    userCost, setUserCost,
    shortestPath, setShortestPath,
    shortestCost, setShortestCost,
    startNode, setStartNode,
    endNode, setEndNode,
    algorithm, setAlgorithm,
    availableAlgorithms, setAvailableAlgorithms,
    
    // UI feedback states
    isLoading, setIsLoading,
    error, setError,
    networkError, setNetworkError,
    
    // Algorithm visualization states
    steps, setSteps,
    currentStepIndex, setCurrentStepIndex,
    showingSteps, setShowingSteps,
    
    // Graph data states
    nodes, setNodes,
    edges, setEdges
  };
}; 