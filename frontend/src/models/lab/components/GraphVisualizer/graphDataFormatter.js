// Graph data formatting utilities for visualization


export const getGraphData = (graph, userPath, shortestPath, selectedNode) => {
  // Format nodes with appropriate styling
  const nodes = graph.nodes.map(node => {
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
      fixed: selectedNode !== node.id,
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
  const edges = graph.edges.map(edge => {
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