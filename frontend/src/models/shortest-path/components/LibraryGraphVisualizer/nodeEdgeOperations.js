/**
 * Graph operations for node and edge manipulation
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * Creates a new node at the specified position
 */
export const addNewNode = (position, graph, setNodes) => {
  try {
    console.log("Adding new node", position);
    
    // Ensure we have a valid graph with nodes array
    if (!graph.nodes || !Array.isArray(graph.nodes)) {
      console.error('Invalid graph structure');
      return;
    }
    
    let nodeId = 1;
    if (graph.nodes.length > 0) {
      nodeId = Math.max(...graph.nodes.map(n => n.id), 0) + 1;
    }
    
    // Ensure unique ID
    while (graph.nodes.some(n => n.id === nodeId)) {
      nodeId++;
    }
    
    const newNode = {
      id: nodeId,
      label: String(nodeId),
      x: position.x,
      y: position.y
    };
    
    setNodes([...graph.nodes, newNode]);
  } catch (error) {
    console.error('Error adding node:', error);
  }
};

/**
 * Deletes a node and its connected edges
 */
export const deleteNode = (nodeId, graph, setNodes, setEdges, selectedNode, setSelectedNode, setIsCreatingEdge) => {
  try {
    if (selectedNode === nodeId) {
      setSelectedNode(null);
      setIsCreatingEdge(false);
    }
    
    setNodes(graph.nodes.filter(n => n.id !== nodeId));
    
    setEdges(graph.edges.filter(e => 
      e.from !== nodeId && e.to !== nodeId
    ));
  } catch (error) {
    console.error('Error deleting node:', error);
  }
};

/**
 * Deletes an edge from the graph
 */
export const deleteEdge = (edgeId, graph, setEdges) => {
  try {
    setEdges(graph.edges.filter(e => e.id !== edgeId));
  } catch (error) {
    console.error('Error deleting edge:', error);
  }
};

/**
 * Creates a new edge between two nodes
 */
export const createEdge = (fromNodeId, toNodeId, graph, setEdges, weight) => {
  try {
    // Validate input
    if (!graph.edges || !Array.isArray(graph.edges)) {
      console.error('Invalid graph structure');
      return;
    }
    
    if (fromNodeId === toNodeId) {
      alert("Cannot create an edge from a node to itself!");
      return;
    }
    
    const existingEdge = graph.edges.find(
      e => (e.from === fromNodeId && e.to === toNodeId) || 
            (e.from === toNodeId && e.to === fromNodeId)
    );
    
    if (existingEdge) {
      alert("An edge already exists between these nodes!");
      return;
    }
    
    const numWeight = parseInt(weight, 10) || 1;
    
    // Generate unique edge ID
    let edgeId = `e${uuidv4().substring(0, 8)}`;
    while (graph.edges.some(e => e.id === edgeId)) {
      edgeId = `e${uuidv4().substring(0, 8)}`;
    }
    
    const newEdge = {
      id: edgeId,
      from: fromNodeId,
      to: toNodeId,
      label: String(numWeight),
      length: numWeight
    };
    
    setEdges([...graph.edges, newEdge]);
    
    console.log("Edge created successfully:", newEdge);
  } catch (error) {
    console.error('Error creating edge:', error);
  }
};
