/**
 * Graph data formatting for visualization
 */

/**
 * Sanitizes graph data to ensure unique IDs
 */
const sanitizeGraphData = (graph) => {
  // Ensure unique node IDs
  const seenNodeIds = new Set();
  const sanitizedNodes = graph.nodes.filter(node => {
    if (seenNodeIds.has(node.id)) {
      console.warn(`Duplicate node ID found: ${node.id}, removing duplicate`);
      return false;
    }
    seenNodeIds.add(node.id);
    return true;
  });

  // Ensure unique edge IDs and valid node references
  const seenEdgeIds = new Set();
  const sanitizedEdges = graph.edges.filter(edge => {
    if (seenEdgeIds.has(edge.id)) {
      console.warn(`Duplicate edge ID found: ${edge.id}, removing duplicate`);
      return false;
    }
    if (!seenNodeIds.has(edge.from) || !seenNodeIds.has(edge.to)) {
      console.warn(`Edge ${edge.id} references non-existent nodes, removing`);
      return false;
    }
    seenEdgeIds.add(edge.id);
    return true;
  });

  return {
    nodes: sanitizedNodes,
    edges: sanitizedEdges
  };
};

/**
 * Formats graph data for visualization
 */
export const getGraphData = (graph, userPath, shortestPath, selectedNode) => {
  // Sanitize the graph data first
  const sanitizedGraph = sanitizeGraphData(graph);
  // Format nodes with appropriate styling
  const nodes = sanitizedGraph.nodes.map(node => {
    let highlight = false;
    
    if (userPath.includes(node.id) || 
        shortestPath.includes(node.id) || 
        selectedNode === node.id) {
      highlight = true;
    }
    
    return {
      id: node.id,
      label: node.label,
      x: node.x,
      y: node.y,
      fixed: false, // Allow all nodes to be draggable
      shape: 'circle',
      color: {
        background: selectedNode === node.id ? '#ffd700' : (highlight ? '#d2e5ff' : '#ffffff'),
        border: highlight ? '#2B7CE9' : '#666666',
        highlight: {
          background: '#d2e5ff',
          border: '#2B7CE9'
        }
      },
      font: { size: 16 }
    };
  });

  // Create sets of edges in paths for efficient lookup
  const shortestPathEdges = new Set();
  if (shortestPath && shortestPath.length > 1) {
    for (let i = 0; i < shortestPath.length - 1; i++) {
      const edgeKey1 = `${shortestPath[i]}-${shortestPath[i+1]}`;
      const edgeKey2 = `${shortestPath[i+1]}-${shortestPath[i]}`;
      shortestPathEdges.add(edgeKey1);
      shortestPathEdges.add(edgeKey2);
    }
  }

  const userPathEdges = new Set();
  if (userPath && userPath.length > 1) {
    for (let i = 0; i < userPath.length - 1; i++) {
      const edgeKey1 = `${userPath[i]}-${userPath[i+1]}`;
      const edgeKey2 = `${userPath[i+1]}-${userPath[i]}`;
      userPathEdges.add(edgeKey1);
      userPathEdges.add(edgeKey2);
    }
  }

  // Format edges with appropriate styling
  const edges = sanitizedGraph.edges.map(edge => {
    let color = '#848484'; // Default gray color for regular edges
    let width = 2;         // Default width

    const edgeKey1 = `${edge.from}-${edge.to}`;
    const edgeKey2 = `${edge.to}-${edge.from}`;

    const isInShortestPath = shortestPathEdges.has(edgeKey1) || shortestPathEdges.has(edgeKey2);
    const isInUserPath = userPathEdges.has(edgeKey1) || userPathEdges.has(edgeKey2);

    if (isInShortestPath && isInUserPath) {
      // Edge is in both paths - purple for overlap
      color = '#AA00FF';
      width = 4;
    } else if (isInShortestPath) {
      // Edge is only in shortest path - green
      color = '#44b700';
      width = 4;
    } else if (isInUserPath) {
      // Edge is only in user path - blue
      color = '#1976d2';
      width = 3;
    }

    return {
      id: edge.id,
      from: edge.from,
      to: edge.to,
      label: edge.label,
      color: color,
      width: width,
      font: {
        size: 14,
        align: 'middle'
      }
    };
  });

  return { nodes, edges };
};
