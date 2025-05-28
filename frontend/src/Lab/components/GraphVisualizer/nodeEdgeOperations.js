/**
 * Node and Edge Operations
 * This file contains functions for manipulating graph elements (nodes and edges)
 * including creation, modification, and deletion operations.
 */
import { v4 as uuidv4 } from 'uuid';

/**
 * Creates a new node at the specified position
 * @param {Object} position - The x,y coordinates for the new node
 * @param {Object} graph - The current graph data
 * @param {Function} setNodes - State setter for nodes
 */
export const addNewNode = (position, graph, setNodes) => {
  try {
    console.log("Adding new node", position);
    
    let nodeId = Math.max(...graph.nodes.map(n => n.id), 0) + 1;
    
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
 * Deletes a node and all connected edges
 * @param {number} nodeId - ID of the node to delete
 * @param {Object} graph - The current graph data
 * @param {Function} setNodes - State setter for nodes
 * @param {Function} setEdges - State setter for edges
 * @param {number|null} selectedNode - Currently selected node ID
 * @param {Function} setSelectedNode - State setter for selected node
 * @param {Function} setIsCreatingEdge - State setter for edge creation mode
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
 * @param {string} edgeId - ID of the edge to delete
 * @param {Object} graph - The current graph data
 * @param {Function} setEdges - State setter for edges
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
 * @param {number} fromNodeId - ID of the source node
 * @param {number} toNodeId - ID of the target node
 * @param {Object} graph - The current graph data
 * @param {Function} setEdges - State setter for edges
 * @param {string|number} weight - Weight value for the edge
 */
export const createEdge = (fromNodeId, toNodeId, graph, setEdges, weight) => {
  try {
    const existingEdge = graph.edges.find(
      e => (e.from === fromNodeId && e.to === toNodeId) || 
            (e.from === toNodeId && e.to === fromNodeId)
    );
    
    if (existingEdge) {
      alert("An edge already exists between these nodes!");
      return;
    }
    
    const numWeight = parseInt(weight, 10) || 1;
    
    const newEdge = {
      id: `e${uuidv4().substring(0, 8)}`,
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