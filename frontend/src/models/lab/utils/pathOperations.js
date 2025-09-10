// Path operations utilities for lab module

import axios from 'axios';
import { API_BASE_URL } from '../../../config';


export const handlePathChange = (path, cost, setUserPath, setUserCost) => {
  setUserPath([...path]);
  setUserCost(cost);
};


export const getEdgeCost = (from, to, edges) => {
  const edge = edges.find(
    (e) => (e.from === from && e.to === to) || (e.from === to && e.to === from)
  );
  return edge ? Number(edge.label) || 0 : 0;
};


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


const processNodesForSubmission = (nodes) => {
  return nodes.map(n => ({
    id: typeof n.id === 'number' ? Math.round(n.id) : Math.round(Number(n.id || 0)),
    label: n.label || String(n.id),
    x: Math.round(n.x || 0),
    y: Math.round(n.y || 0)
  }));
};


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
      alert("Heads up: Some connections in your graph look wonky. Results might be off.");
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