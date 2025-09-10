// Lab state management hook

import { useState } from 'react';

// Custom hook for managing lab state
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