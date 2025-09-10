// Graph operations utilities for lab

export const handleNewGraph = (setNodes, setEdges) => {
  if (window.confirm("Are you sure you want to create a new network graph? This will clear all current nodes and edges.")) {
    setNodes([]);
    setEdges([]);
  }
};

// Save current graph to JSON file
export const handleSaveGraph = (nodes, edges) => {
  try {
    const graphData = { nodes, edges };
    const jsonData = JSON.stringify(graphData, null, 2);
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'network_graph.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Failed to save graph:", error.message || "Unknown error");
    alert("Failed to save graph: " + (error.message || "Unknown error"));
  }
};


const processEdges = (edges) => {
  return edges.map(edge => {
    const edgeId = edge.id || `e${Math.random().toString(36).substring(2, 10)}`;
    const from = typeof edge.from === 'number' ? Math.round(edge.from) : 
                (typeof edge.from_ === 'number' ? Math.round(edge.from_) : 
                Math.round(Number(edge.from || edge.from_ || "0")));
    const to = typeof edge.to === 'number' ? Math.round(edge.to) : Math.round(Number(edge.to || "0"));
    let weight = 1;
    if (edge.label && !isNaN(Number(edge.label))) {
      weight = Math.round(Number(edge.label));
    } else if (edge.length && !isNaN(Number(edge.length))) {
      weight = Math.round(Number(edge.length));
    }
    
    return {
      id: edgeId,
      from: from,
      to: to,
      label: String(weight),
      length: weight
    };
  });
};

const processNodes = (nodes) => {
  return nodes.map(node => {
    const id = typeof node.id === 'number' ? Math.round(node.id) : Math.round(Number(node.id || 0));
    const x = Math.round(Number(node.x || 0));
    const y = Math.round(Number(node.y || 0));
    
    return {
      id: id,
      label: node.label || String(id),
      x: x,
      y: y
    };
  });
};


export const handleLoadGraph = (setNodes, setEdges, resetAll) => {
  try {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json';
    
    fileInput.onchange = (event) => {
      const file = event.target.files[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const graphData = JSON.parse(e.target.result);
          
          if (!graphData.nodes || !graphData.edges || 
              !Array.isArray(graphData.nodes) || !Array.isArray(graphData.edges)) {
            throw new Error("Invalid graph file format. Please ensure the file contains valid network graph data.");
          }
          
          const processedEdges = processEdges(graphData.edges);
          const processedNodes = processNodes(graphData.nodes);
          
          setNodes(processedNodes);
          setEdges(processedEdges);
          resetAll();
          
          alert(`Graph loaded successfully: ${processedNodes.length} nodes, ${processedEdges.length} edges`);
        } catch (error) {
          console.error("Failed to process graph file:", error.message || "Unknown error");
          alert("Failed to process graph file: " + (error.message || "Unknown error"));
        }
      };
      
      reader.readAsText(file);
    };
    
    fileInput.click();
  } catch (error) {
    console.error("Failed to load graph:", error.message || "Unknown error");
    alert("Failed to load graph: " + (error.message || "Unknown error"));
  }
}; 