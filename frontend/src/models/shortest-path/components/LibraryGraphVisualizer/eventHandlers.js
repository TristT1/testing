/**
 * Graph visualization event handlers
 */

import { addNewNode, deleteNode, deleteEdge, createEdge } from './nodeEdgeOperations';

// Track the last edge creation timestamp to prevent duplicate calls
let lastEdgeCreationTimestamp = 0;

/**
 * Handles node click events in both edit and path modes
 */
export const handleNodeClick = (
  event, 
  mode, 
  selectedNode, 
  isCreatingEdge, 
  setSelectedNode, 
  setIsCreatingEdge, 
  setNodePath,
  graph, 
  onPathChange, 
  userPath, 
  nodePath,
  setEdges
) => {
  try {
    if (!event.nodes || event.nodes.length === 0) return;
    
    const nodeId = Number(event.nodes[0]);
    console.log("Node click, ID:", nodeId, "Current selected:", selectedNode, "Mode:", mode);
    
    if (mode === 'edit') {
      if (selectedNode === null) {
        console.log("Selected first node:", nodeId);
        setSelectedNode(nodeId);
        setIsCreatingEdge(true);
      } else if (selectedNode === nodeId) {
        console.log("Canceled node selection");
        setSelectedNode(null);
        setIsCreatingEdge(false);
      } else {
        console.log("Selected second node, creating edge:", selectedNode, "->", nodeId);
        
        const now = Date.now();
        if (now - lastEdgeCreationTimestamp < 500) {
          console.log("Ignoring too rapid edge creation request");
          return;
        }
        lastEdgeCreationTimestamp = now;
        
        const existingEdge = graph.edges.find(
          e => (e.from === selectedNode && e.to === nodeId) || 
               (e.from === nodeId && e.to === selectedNode)
        );
        
        if (existingEdge) {
          alert("An edge already exists between these nodes!");
          setSelectedNode(null);
          setIsCreatingEdge(false);
          return;
        }
        
        const weight = prompt("Enter edge weight:", "1");
        if (weight === null) {
          console.log("User canceled weight input");
          setSelectedNode(null);
          setIsCreatingEdge(false);
          return;
        }
        
        console.log("Creating edge, from:", selectedNode, "to:", nodeId, "weight:", weight);
        createEdge(selectedNode, nodeId, graph, setEdges, weight);
        
        setSelectedNode(null);
        setIsCreatingEdge(false);
      }
    } else {
      setNodePath(prevPath => {
        try {
          let newPath;
          
          if (prevPath.length > 0 && prevPath[prevPath.length - 1] === nodeId) {
            return prevPath;
          }

          if (prevPath.length === 0) {
            newPath = [nodeId];
            onPathChange(newPath, 0);
            return newPath;
          }

          const lastNodeId = prevPath[prevPath.length - 1];
          
          const edge = graph.edges.find(edge => 
            (edge.from === lastNodeId && edge.to === nodeId) || 
            (edge.from === nodeId && edge.to === lastNodeId)
          );
          
          if (!edge) {
            alert("You can only select adjacent nodes!");
            return prevPath;
          }

          newPath = [...prevPath, nodeId];
          
          let cost = 0;
          if (newPath.length > 1) {
            for (let i = 0; i < newPath.length - 1; i++) {
              const fromId = newPath[i];
              const toId = newPath[i + 1];
              
              const edge = graph.edges.find(
                e => (e.from === fromId && e.to === toId) || 
                     (e.from === toId && e.to === fromId)
              );
              
              if (edge) {
                cost += parseInt(edge.label, 10) || 0;
              }
            }
          }
          
          onPathChange(newPath, cost);
          
          return newPath;
        } catch (error) {
          console.error('Error handling node click:', error);
          return prevPath;
        }
      });
    }
  } catch (error) {
    console.error("Error handling node click event:", error);
  }
};

/**
 * Handles double-click events for graph elements
 * 
 * Provides different behaviors based on the clicked element:
 * - Nodes: Edit node label
 * - Edges: Edit edge weight
 * - Empty space: Add new node
 * 
 * Only active in edit mode. All operations require user confirmation
 * through prompt dialogs.
 * 
 * @function handleDoubleClick
 * @param {GraphEvent} event - Double-click event data
 * @param {string} mode - Current operation mode
 * @param {Object} graphRef - Reference to graph visualization instance
 * @param {Object} graph - Current graph data
 * @param {Function} setNodes - Graph nodes state setter
 * @param {Function} setEdges - Graph edges state setter
 * 
 * @example
 * // Handle double-click on a node
 * handleDoubleClick(
 *   { nodes: [1] },  // Double-click on node 1
 *   'edit',          // Edit mode
 *   graphRef,
 *   graph,
 *   setNodes,
 *   setEdges
 * );
 */
export const handleDoubleClick = (
  event, 
  mode, 
  graphRef, 
  graph, 
  setNodes, 
  setEdges
) => {
  try {
    console.log("handleDoubleClick called", { mode, event });
    
    if (mode !== 'edit') {
      console.log("Not in edit mode, ignoring double-click");
      return;
    }
    
    if (event.nodes && event.nodes.length > 0) {
      console.log("Double-clicked node", event.nodes[0]);
      const nodeId = Number(event.nodes[0]);
      const node = graph.nodes.find(n => n.id === nodeId);
      if (node) {
        const newLabel = prompt("Enter node label:", node.label);
        if (newLabel !== null) {
          const updatedNodes = graph.nodes.map(n => 
            n.id === nodeId ? { ...n, label: newLabel } : n
          );
          setNodes(updatedNodes);
          console.log("Node label updated:", nodeId, newLabel);
        }
      }
      return;
    }
    
    if (event.edges && event.edges.length > 0) {
      console.log("Double-clicked edge", event.edges[0]);
      const edgeId = event.edges[0];
      const edge = graph.edges.find(e => e.id === edgeId);
      if (edge) {
        const weight = prompt("Enter new edge weight:", edge.label || "1");
        if (weight !== null) {
          const numWeight = parseInt(weight, 10) || 1;
          const updatedEdges = graph.edges.map(e => 
            e.id === edgeId 
              ? { ...e, label: String(numWeight), length: numWeight } 
              : e
          );
          setEdges(updatedEdges);
          console.log("Edge weight updated:", edgeId, numWeight);
        }
      }
      return;
    }
    
    console.log("Double-clicked empty area", event.pointer);
    
    if (graphRef.current && graphRef.current.Network) {
      const canvasPosition = graphRef.current.Network.canvasToDOM(event.pointer);
      addNewNode(canvasPosition, graph, setNodes);
    }
  } catch (error) {
    console.error("Error handling double-click event:", error);
  }
};

/**
 * Handles keyboard events for graph interactions
 * 
 * Implements keyboard shortcuts:
 * - Delete/Backspace: Delete selected nodes/edges
 * - Escape: Cancel current operation
 * 
 * Only active in edit mode. Handles both node and edge deletion
 * with proper cleanup of related elements.
 * 
 * @function handleKeyDown
 * @param {KeyboardEvent} event - Keyboard event
 * @param {string} mode - Current operation mode
 * @param {Object} graphRef - Reference to graph visualization instance
 * @param {Object} graph - Current graph data
 * @param {number|null} selectedNode - Currently selected node ID
 * @param {Function} setSelectedNode - Selected node state setter
 * @param {Function} setIsCreatingEdge - Edge creation state setter
 * @param {Function} setNodes - Graph nodes state setter
 * @param {Function} setEdges - Graph edges state setter
 * 
 * @example
 * // Handle delete key press
 * handleKeyDown(
 *   { key: 'Delete' },  // Delete key event
 *   'edit',             // Edit mode
 *   graphRef,
 *   graph,
 *   selectedNode,
 *   setSelectedNode,
 *   setIsCreatingEdge,
 *   setNodes,
 *   setEdges
 * );
 */
export const handleKeyDown = (
  event, 
  mode, 
  graphRef, 
  graph, 
  selectedNode, 
  setSelectedNode, 
  setIsCreatingEdge, 
  setNodes, 
  setEdges
) => {
  try {
    if (mode !== 'edit') return;
    
    if (event.key === 'Delete' || event.key === 'Backspace') {
      if (!graphRef.current || !graphRef.current.Network) return;
      
      const selection = graphRef.current.Network.getSelection();
      
      if (selection.nodes && selection.nodes.length > 0) {
        selection.nodes.forEach(nodeId => {
          deleteNode(Number(nodeId), graph, setNodes, setEdges);
        });
      }
      
      if (selection.edges && selection.edges.length > 0) {
        selection.edges.forEach(edgeId => {
          deleteEdge(edgeId, graph, setEdges);
        });
      }
    }
    
    if (event.key === 'Escape') {
      if (selectedNode !== null) {
        setSelectedNode(null);
        setIsCreatingEdge(false);
      }
    }
  } catch (error) {
    console.error("Error handling keyboard event:", error);
  }
};
