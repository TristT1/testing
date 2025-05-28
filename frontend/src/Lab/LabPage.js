/**
 * Lab Page Component
 * This is the main component for the Lab page, handling graph visualization,
 * path finding algorithms, and user interactions with the graph.
 * It supports both view mode (for path finding) and edit mode (for graph creation).
 */
import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import GraphVisualizer from "./components/GraphVisualizer/index";
import Sidebar from "./components/Sidebar/index";
import { nodes as initialNodes, edges as initialEdges } from "./data/graphData";
import "./styles.css";

// Mode constants
const MODES = {
  VIEW: "view",    // View mode - for viewing and calculating shortest paths
  EDIT: "edit"     // Edit mode - for creating and editing network graphs
};

/**
 * Main Lab page component
 * @returns {JSX.Element} The rendered Lab page
 */
const LabPage = () => {
  // Mode state
  const [mode, setMode] = useState(MODES.VIEW);
  const [userPath, setUserPath] = useState([]);
  const [userCost, setUserCost] = useState(0);
  const [shortestPath, setShortestPath] = useState([]);
  const [shortestCost, setShortestCost] = useState(0);
  const [startNode, setStartNode] = useState(null);
  const [endNode, setEndNode] = useState(null);
  const [algorithm, setAlgorithm] = useState("dijkstra");
  const [availableAlgorithms, setAvailableAlgorithms] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [networkError, setNetworkError] = useState(false);
  const [steps, setSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [showingSteps, setShowingSteps] = useState(false);
  
  // Graph data state
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);

  // Add ResizeObserver error handling
  useEffect(() => {
    const originalError = window.onerror;
    window.onerror = (message, source, lineno, colno, error) => {
      if (message && (
        message.includes('ResizeObserver') || 
        message.includes('vis-network')
      )) {
        return true; // Prevent error propagation
      }
      return originalError ? originalError(message, source, lineno, colno, error) : false;
    };

    return () => {
      window.onerror = originalError;
    };
  }, []);

  /**
   * Handles mode switching between view and edit modes
   * @param {string} newMode - The new mode to switch to
   */
  const handleModeChange = (newMode) => {
    // Reset related states when switching modes
    if (newMode === MODES.VIEW) {
      // Switch from edit to view mode
      setUserPath([]);
      setUserCost(0);
      setShortestPath([]);
      setShortestCost(0);
    } else if (newMode === MODES.EDIT) {
      // Switch from view to edit mode
      setUserPath([]);
      setUserCost(0);
      setShortestPath([]);
      setShortestCost(0);
    }
    
    setMode(newMode);
  };

  /**
   * Creates a new empty graph
   */
  const handleNewGraph = () => {
    if (window.confirm("Are you sure you want to create a new network graph? This will clear all current nodes and edges.")) {
      setNodes([]);
      setEdges([]);
    }
  };

  /**
   * Saves the current graph to a JSON file
   */
  const handleSaveGraph = () => {
    try {
      const graphData = {
        nodes: nodes,
        edges: edges
      };
      
      // Convert graph data to JSON string
      const jsonData = JSON.stringify(graphData, null, 2);
      
      // Create Blob object
      const blob = new Blob([jsonData], { type: 'application/json' });
      
      // Create download link
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'network_graph.json';
      
      // Trigger download
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error saving network graph:", error);
      alert("Error saving network graph: " + error.message);
    }
  };

  /**
   * Loads a graph from a JSON file
   */
  const handleLoadGraph = () => {
    try {
      // Create file input element
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '.json';
      
      fileInput.onchange = (event) => {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const jsonData = e.target.result;
            console.log("Loaded JSON data:", jsonData);
            const graphData = JSON.parse(jsonData);
            
            // Validate data format
            if (!graphData.nodes || !graphData.edges || 
                !Array.isArray(graphData.nodes) || !Array.isArray(graphData.edges)) {
              throw new Error("Invalid file format. Please provide valid network graph data.");
            }
            
            console.log("Original loaded node data:", graphData.nodes);
            console.log("Original loaded edge data:", graphData.edges);
            
            // Process edge data to ensure all required properties
            const processedEdges = graphData.edges.map(edge => {
              // Ensure edge has id
              const edgeId = edge.id || `e${Math.random().toString(36).substring(2, 10)}`;
              
              // Ensure from and to are integers
              const from = typeof edge.from === 'number' ? Math.round(edge.from) : 
                          (typeof edge.from_ === 'number' ? Math.round(edge.from_) : 
                          Math.round(Number(edge.from || edge.from_ || "0")));
              
              const to = typeof edge.to === 'number' ? Math.round(edge.to) : Math.round(Number(edge.to || "0"));
              
              // Ensure edge has weight value and convert to integer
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
            
            // Process node data to ensure all required properties
            const processedNodes = graphData.nodes.map(node => {
              // Ensure node id is integer
              const id = typeof node.id === 'number' ? Math.round(node.id) : Math.round(Number(node.id || 0));
              
              // Ensure coordinates are integers
              const x = Math.round(Number(node.x || 0));
              const y = Math.round(Number(node.y || 0));
              
              return {
                id: id,
                label: node.label || String(id),
                x: x,
                y: y
              };
            });
            
            console.log("Processed node data:", processedNodes);
            console.log("Processed edge data:", processedEdges);
            
            // Update state
            setNodes(processedNodes);
            setEdges(processedEdges);
            
            // Reset paths
            setUserPath([]);
            setUserCost(0);
            setShortestPath([]);
            setShortestCost(0);
            setStartNode(null);
            setEndNode(null);
            
            alert(`Successfully loaded network graph: ${processedNodes.length} nodes, ${processedEdges.length} edges`);
          } catch (error) {
            console.error("Error parsing file:", error);
            alert("Error parsing file: " + error.message);
          }
        };
        
        reader.readAsText(file);
      };
      
      // Trigger file selection
      fileInput.click();
    } catch (error) {
      console.error("Error loading network graph:", error);
      alert("Error loading network graph: " + error.message);
    }
  };

  // Fetch available algorithms
  useEffect(() => {
    const fetchAlgorithms = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/lab/shortest-path/algorithms`);
        if (response.data.success) {
          setAvailableAlgorithms(response.data.data.algorithms);
        }
      } catch (error) {
        console.error("Error fetching algorithms:", error);
        setNetworkError(true);
      }
    };
    
    fetchAlgorithms();
  }, []);

  /**
   * Handles path changes from user interaction
   * @param {Array<number>} path - The new path
   * @param {number} cost - The total cost of the path
   */
  const handlePathChange = (path, cost) => {
    console.log("Path updated:", path, "Cost:", cost);
    setUserPath([...path]);
    setUserCost(cost);
  };

  /**
   * Submits the path finding request to the backend
   */
  const handleSubmit = async () => {
    if (!startNode || !endNode) {
      alert("Please select both start and end nodes.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setSteps([]);
    
    try {
      // Check if edges contain necessary information
      const processedEdges = edges.map((e, index) => {
        // Ensure edge has valid weight information and convert to integer
        const weight = e.label ? Math.round(Number(e.label)) : (e.length ? Math.round(Number(e.length)) : 1);
        
        // Check from and to fields, ensure they are integers (not floating point)
        const from = typeof e.from === 'number' ? Math.round(e.from) : Math.round(Number(e.from || 0));
        const to = typeof e.to === 'number' ? Math.round(e.to) : Math.round(Number(e.to || 0));
        
        // Build edge data according to backend requirements - ensure using from_ instead of from, and values are integers
        return {
          from_: from,  // Backend expects field name to be from_
          to: to,
          length: weight,
          label: String(weight)
        };
      });
      
      // Ensure node data meets backend requirements, IDs must be integers
      const processedNodes = nodes.map(n => ({
        id: typeof n.id === 'number' ? Math.round(n.id) : Math.round(Number(n.id || 0)),
        label: n.label || String(n.id),
        x: Math.round(n.x || 0),  // Ensure coordinates are integers
        y: Math.round(n.y || 0)   // Ensure coordinates are integers
      }));
      
      // Validate start and end nodes exist in the node list
      const nodeIds = processedNodes.map(n => n.id);
      const roundedStartNode = Math.round(Number(startNode));
      const roundedEndNode = Math.round(Number(endNode));
      
      if (!nodeIds.includes(roundedStartNode)) {
        throw new Error(`Start node ${startNode} does not exist in the current graph`);
      }
      if (!nodeIds.includes(roundedEndNode)) {
        throw new Error(`End node ${endNode} does not exist in the current graph`);
      }

      const requestData = {
        nodes: processedNodes,
        edges: processedEdges,
        start: roundedStartNode,
        end: roundedEndNode,
        algorithm: algorithm
      };
      
      console.log("Sending shortest path request (formatted):", JSON.stringify(requestData, null, 2));
      console.log("Request data check:");
      console.log("- Number of nodes:", processedNodes.length);
      console.log("- Number of edges:", processedEdges.length);
      console.log("- Edge field check:", 
        processedEdges.length > 0 ? 
        Object.keys(processedEdges[0]).join(", ") : 
        "No edge data");
      console.log("- Data types for validation:");
      if (processedEdges.length > 0) {
        const sampleEdge = processedEdges[0];
        console.log("  - from_ type:", typeof sampleEdge.from_, "value:", sampleEdge.from_);
        console.log("  - to type:", typeof sampleEdge.to, "value:", sampleEdge.to);
        console.log("  - length type:", typeof sampleEdge.length, "value:", sampleEdge.length);
      }
      console.log("- Start node:", roundedStartNode, "End node:", roundedEndNode);
      console.log("- Algorithm:", algorithm);
      
      // Add more validation
      const edgesWithMissingNodes = processedEdges.filter(edge => 
        !nodeIds.includes(edge.from_) || !nodeIds.includes(edge.to)
      );
      
      if (edgesWithMissingNodes.length > 0) {
        console.error("Warning: The following edges reference non-existent nodes:", edgesWithMissingNodes);
        alert("Warning: Some edges reference non-existent nodes, which may cause calculation errors.");
      }
      
      const response = await axios.post(`${API_BASE_URL}/api/lab/shortest-path`, requestData);
      
      console.log("API response:", response.data);
      
      if (response.data.success) {
        const { path, cost, steps: calculationSteps } = response.data;
        console.log("Shortest path calculation successful:", path, "Cost:", cost);
        setShortestPath(path);
        setShortestCost(cost);
        
        // Handle steps data if available
        if (calculationSteps && Array.isArray(calculationSteps)) {
          console.log("Step-by-step calculation data received:", calculationSteps.length, "steps");
          setSteps(calculationSteps);
        } else {
          setSteps([]);
        }
      } else {
        console.error("API returned error:", response.data.error);
        setError(response.data.error || "Unknown error");
      }
    } catch (error) {
      console.error("Error calling shortest path API:", error);
      console.error("Error details:", error.response ? error.response.data : "No response data");
      console.error("Request configuration:", error.config ? {
        url: error.config.url,
        method: error.config.method,
        headers: error.config.headers,
        data: JSON.parse(error.config.data || '{}')
      } : "No configuration data");
      
      setError("Error calling shortest path API: " + (error.message || "Unknown error"));
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Resets the manual path
   * @param {string} [action] - Optional action type ('undo_last' to remove only the last node)
   */
  const handleResetManual = (action) => {
    if (action === 'undo_last' && userPath.length > 0) {
      // Remove only the last node from the path
      const newPath = userPath.slice(0, -1);
      setUserPath(newPath);
      
      // Recalculate the cost for the new path
      let newCost = 0;
      for (let i = 0; i < newPath.length - 1; i++) {
        newCost += getEdgeCost(newPath[i], newPath[i + 1]);
      }
      setUserCost(newCost);
    } else {
      // Reset the entire path
      setUserPath([]);
      setUserCost(0);
    }
  };

  const handleResetAuto = () => {
    setShortestPath([]);
    setShortestCost(0);
    setStartNode(null);
    setEndNode(null);
    setSteps([]);
  };

  const handleResetAll = () => {
    handleResetManual();
    handleResetAuto();
  };

  // Reset network graph to initial state
  const handleResetGraph = () => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  };

  const getEdgeCost = (from, to) => {
    const edge = edges.find(
      (e) =>
        (e.from === from && e.to === to) ||
        (e.from === to && e.to === from)
    );
    return edge ? Number(edge.label) || 0 : 0;
  };

  const getComparisonRows = () => {
    const maxLen = Math.max(userPath.length, shortestPath.length);
    const rows = [];

    for (let i = 0; i < maxLen; i++) {
      const userNode = userPath[i] ?? "-";
      const systemNode = shortestPath[i] ?? "-";

      let userCostStep = "-";
      let systemCostStep = "-";

      if (i > 0 && i < userPath.length) {
        userCostStep = getEdgeCost(userPath[i - 1], userPath[i]);
      }

      if (i > 0 && i < shortestPath.length) {
        systemCostStep = getEdgeCost(shortestPath[i - 1], shortestPath[i]);
      }

      rows.push({
        step: i + 1,
        userNode,
        systemNode,
        userCostStep,
        systemCostStep
      });
    }

    return rows;
  };

  // Handle step visualization toggle
  const handleStepsToggle = (isShowing) => {
    setShowingSteps(isShowing);
    // Reset to final path when hiding steps
    if (!isShowing) {
      setCurrentStepIndex(0); // 0 means show final path
    }
  };

  // Handle step change
  const handleStepChange = (stepIndex) => {
    setCurrentStepIndex(stepIndex);
  };

  if (networkError) {
    return (
      <div className="error-container">
        <h2>Network Error</h2>
        <p>Unable to connect to the backend server. Please ensure the server is running.</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="lab-container">
      <Sidebar
        mode={mode}
        onModeChange={handleModeChange}
        modes={MODES}
        userPath={userPath}
        userCost={userCost}
        startNode={startNode}
        endNode={endNode}
        setStartNode={setStartNode}
        setEndNode={setEndNode}
        handleSubmit={handleSubmit}
        handleResetManual={handleResetManual}
        handleResetAuto={handleResetAuto}
        handleResetAll={handleResetAll}
        handleResetGraph={handleResetGraph}
        shortestPath={shortestPath}
        shortestCost={shortestCost}
        comparisonRows={getComparisonRows()}
        algorithm={algorithm}
        setAlgorithm={setAlgorithm}
        availableAlgorithms={availableAlgorithms}
        isLoading={isLoading}
        error={error}
        onNewGraph={handleNewGraph}
        onSaveGraph={handleSaveGraph}
        onLoadGraph={handleLoadGraph}
        steps={steps}
        onStepChange={handleStepChange}
        onStepsToggle={handleStepsToggle}
      />
      <div className="graph-container">
        <GraphVisualizer
          graph={{ nodes: nodes, edges: edges }}
          onPathChange={handlePathChange}
          shortestPath={shortestPath}
          userPath={userPath}
          mode={mode}
          setNodes={setNodes}
          setEdges={setEdges}
          currentStep={showingSteps ? steps[currentStepIndex] : null}
        />
      </div>
    </div>
  );
};

export default LabPage; 