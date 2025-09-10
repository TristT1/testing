// Node and edge operations for graph manipulation

import { v4 as uuidv4 } from 'uuid';

// Create new node at position
export const addNewNode = (position, graph, setNodes) => {
  try {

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


export const deleteEdge = (edgeId, graph, setEdges) => {
  try {
    setEdges(graph.edges.filter(e => e.id !== edgeId));
  } catch (error) {
    console.error('Error deleting edge:', error);
  }
};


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

  } catch (error) {
    console.error('Error creating edge:', error);
  }
}; 