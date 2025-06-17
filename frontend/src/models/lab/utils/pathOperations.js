/**
 * @fileoverview Path Operations Utility Module
 * 
 * This module provides utility functions for handling path-related operations
 * in the LogiSim laboratory environment. It includes functions for:
 * - Path change handling
 * - Edge cost calculation
 * - Graph data processing
 * - API communication for path finding
 * 
 * The module serves as a bridge between the UI components and the backend
 * path finding services, ensuring proper data formatting and error handling.
 * 
 * @module pathOperations
 * @requires axios
 */

import axios from 'axios';
import { API_BASE_URL } from '../../../config';

/**
 * Updates the user-defined path and its associated cost
 * 
 * @function handlePathChange
 * @param {Array} path - Array of node IDs representing the path
 * @param {number} cost - Total cost of the path
 * @param {Function} setUserPath - State setter for user path
 * @param {Function} setUserCost - State setter for path cost
 * 
 * @example
 * handlePathChange([1, 2, 3], 10, setUserPath, setUserCost);
 */
export const handlePathChange = (path, cost, setUserPath, setUserCost) => {
  setUserPath([...path]);
  setUserCost(cost);
};

/**
 * Calculates the cost between two nodes in the graph
 * 
 * @function getEdgeCost
 * @param {string|number} from - Source node ID
 * @param {string|number} to - Target node ID
 * @param {Array} edges - Array of edge objects in the graph
 * @returns {number} Cost of the edge between the nodes (0 if no edge exists)
 * 
 * @example
 * const cost = getEdgeCost('1', '2', edges);
 */
export const getEdgeCost = (from, to, edges) => {
  const edge = edges.find(
    (e) => (e.from === from && e.to === to) || (e.from === to && e.to === from)
  );
  return edge ? Number(edge.label) || 0 : 0;
};

/**
 * Processes edge data for API submission
 * Converts edge data to the format expected by the backend API
 * 
 * @function processEdgesForSubmission
 * @private
 * @param {Array} edges - Array of edge objects from the graph
 * @returns {Array} Processed edge objects with standardized properties
 * 
 * @typedef {Object} ProcessedEdge
 * @property {number} from_ - Source node ID (rounded)
 * @property {number} to - Target node ID (rounded)
 * @property {number} length - Edge weight/length (rounded)
 * @property {string} label - String representation of the weight
 */
const processEdgesForSubmission = (edges) => {
  return edges.map(e => {
    const weight = e.label ? Math.round(Number(e.label)) : (e.length ? Math.round(Number(e.length)) : 1);
    const from = typeof e.from === 'number' ? Math.round(e.from) : Math.round(Number(e.from || 0));
    const to = typeof e.to === 'number' ? Math.round(e.to) : Math.round(Number(e.to || 0));
    
    return {
      from_: from,
      to: to,
      length: weight,
      label: String(weight)
    };
  });
};

/**
 * Processes node data for API submission
 * Converts node data to the format expected by the backend API
 * 
 * @function processNodesForSubmission
 * @private
 * @param {Array} nodes - Array of node objects from the graph
 * @returns {Array} Processed node objects with standardized properties
 * 
 * @typedef {Object} ProcessedNode
 * @property {number} id - Node ID (rounded)
 * @property {string} label - Node label
 * @property {number} x - X coordinate (rounded)
 * @property {number} y - Y coordinate (rounded)
 */
const processNodesForSubmission = (nodes) => {
  return nodes.map(n => ({
    id: typeof n.id === 'number' ? Math.round(n.id) : Math.round(Number(n.id || 0)),
    label: n.label || String(n.id),
    x: Math.round(n.x || 0),
    y: Math.round(n.y || 0)
  }));
};

/**
 * Submits a path finding request to the backend API
 * Handles data processing, validation, and error handling
 * 
 * @function handleSubmit
 * @async
 * @param {Object} params - Parameters object
 * @param {Array} params.nodes - Graph nodes
 * @param {Array} params.edges - Graph edges
 * @param {string|number} params.startNode - Starting node ID
 * @param {string|number} params.endNode - Ending node ID
 * @param {string} params.algorithm - Selected algorithm identifier
 * @param {Function} params.setIsLoading - Loading state setter
 * @param {Function} params.setError - Error state setter
 * @param {Function} params.setShortestPath - Shortest path setter
 * @param {Function} params.setShortestCost - Path cost setter
 * @param {Function} params.setSteps - Algorithm steps setter
 * @throws {Error} When start/end nodes are missing or invalid
 * 
 * @example
 * await handleSubmit({
 *   nodes: graphNodes,
 *   edges: graphEdges,
 *   startNode: '1',
 *   endNode: '2',
 *   algorithm: 'dijkstra',
 *   setIsLoading,
 *   setError,
 *   setShortestPath,
 *   setShortestCost,
 *   setSteps
 * });
 */
export const handleSubmit = async ({
  nodes,
  edges,
  startNode,
  endNode,
  algorithm,
  setIsLoading,
  setError,
  setShortestPath,
  setShortestCost,
  setSteps
}) => {
  if (!startNode || !endNode) {
    alert("Please select both start and end nodes.");
    return;
  }

  setIsLoading(true);
  setError(null);
  setSteps([]);

  try {
    const processedEdges = processEdgesForSubmission(edges);
    const processedNodes = processNodesForSubmission(nodes);
    const roundedStartNode = Math.round(Number(startNode));
    const roundedEndNode = Math.round(Number(endNode));

    // Validate nodes exist
    const nodeIds = processedNodes.map(n => n.id);
    if (!nodeIds.includes(roundedStartNode)) {
      throw new Error(`Start node ${startNode} does not exist in the current graph`);
    }
    if (!nodeIds.includes(roundedEndNode)) {
      throw new Error(`End node ${endNode} does not exist in the current graph`);
    }

    // Validate edges
    const edgesWithMissingNodes = processedEdges.filter(edge => 
      !nodeIds.includes(edge.from_) || !nodeIds.includes(edge.to)
    );
    
    if (edgesWithMissingNodes.length > 0) {
      console.error("Invalid graph structure: Some edges reference non-existent nodes.", edgesWithMissingNodes);
      alert("Warning: The graph structure contains invalid connections. This may affect the calculation accuracy.");
    }

    const requestData = {
      nodes: processedNodes,
      edges: processedEdges,
      start: roundedStartNode,
      end: roundedEndNode,
      algorithm: algorithm
    };

    const response = await axios.post(`${API_BASE_URL}/api/lab/shortest-path`, requestData);

    if (response.data.success) {
      const { path, cost, steps: calculationSteps } = response.data;
      setShortestPath(path);
      setShortestCost(cost);
      
      if (calculationSteps && Array.isArray(calculationSteps)) {
        setSteps(calculationSteps);
      } else {
        setSteps([]);
      }
    } else {
      setError(response.data.error || "Unknown error");
    }
  } catch (error) {
    console.error("Path finding calculation failed:", error.message || "Unknown error");
    setError("Path finding calculation failed: " + (error.message || "Unknown error"));
  } finally {
    setIsLoading(false);
  }
}; 