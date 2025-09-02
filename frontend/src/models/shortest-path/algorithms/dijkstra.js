/**
 * Dijkstra's Algorithm Implementation
 * 
 * Finds the shortest path between two nodes in a weighted graph.
 * Uses a priority queue (min heap) for efficient node selection.
 */

/**
 * Priority Queue implementation for Dijkstra's algorithm
 */
class PriorityQueue {
  constructor() {
    this.queue = [];
  }

  enqueue(element, priority) {
    this.queue.push({ element, priority });
    this.queue.sort((a, b) => a.priority - b.priority);
  }

  dequeue() {
    return this.queue.shift();
  }

  isEmpty() {
    return this.queue.length === 0;
  }

  peek() {
    return this.queue[0];
  }
}

/**
 * Build adjacency list from nodes and edges
 */
const buildGraph = (nodes, edges) => {
  const graph = {};
  
  // Initialize adjacency list for each node
  nodes.forEach(node => {
    graph[node.id] = [];
  });
  
  // Add edge information (undirected graph)
  edges.forEach(edge => {
    graph[edge.from_].push({ to: edge.to, weight: edge.length });
    graph[edge.to].push({ to: edge.from_, weight: edge.length });
  });
  
  return graph;
};

/**
 * Reconstruct path from previous nodes
 */
const reconstructPath = (previous, start, end) => {
  const path = [];
  let current = end;
  
  while (current !== null && current !== undefined) {
    path.unshift(current);
    current = previous[current];
  }
  
  return path[0] === start ? path : [];
};

/**
 * Dijkstra's Algorithm Implementation
 * 
 * @param {Array} nodes - Array of node objects
 * @param {Array} edges - Array of edge objects
 * @param {number} start - Starting node ID
 * @param {number} end - Target node ID
 * @returns {Object} Result containing path, cost, and steps
 */
export const dijkstra = (nodes, edges, start, end) => {
  const graph = buildGraph(nodes, edges);
  const distances = {};
  const previous = {};
  const visited = new Set();
  const steps = [];
  
  // Initialize distances
  nodes.forEach(node => {
    distances[node.id] = node.id === start ? 0 : Infinity;
    previous[node.id] = null;
  });
  
  const queue = new PriorityQueue();
  queue.enqueue(start, 0);
  
  let stepCount = 0;
  
  while (!queue.isEmpty()) {
    const { element: current, priority: currentDist } = queue.dequeue();
    
    // Skip if already visited
    if (visited.has(current)) continue;
    
    visited.add(current);
    stepCount++;
    
    // Record current step
    const step = {
      step: stepCount,
      current: current,
      distances: { ...distances },
      visited: Array.from(visited),
      queue: queue.queue.map(item => ({ node: item.element, distance: item.priority })),
      neighbors_updated: []
    };
    
    // If we reached the end node, we can stop
    if (current === end) {
      step.final = true;
      steps.push(step);
      break;
    }
    
    // Process all neighbors of current node
    const neighbors = graph[current] || [];
    for (const neighbor of neighbors) {
      const { to: neighborId, weight } = neighbor;
      
      // Skip if already visited
      if (visited.has(neighborId)) continue;
      
      // Calculate new distance through current node
      const newDist = currentDist + weight;
      
      // If we found a shorter path, update distance and predecessor
      if (newDist < distances[neighborId]) {
        distances[neighborId] = newDist;
        previous[neighborId] = current;
        queue.enqueue(neighborId, newDist);
        
        step.neighbors_updated.push({
          node: neighborId,
          old_distance: distances[neighborId],
          new_distance: newDist
        });
      }
    }
    
    steps.push(step);
  }
  
  // Reconstruct path
  const path = reconstructPath(previous, start, end);
  const cost = path.length > 0 ? distances[end] : Infinity;
  
  return {
    path,
    cost: cost === Infinity ? 'Unreachable' : cost,
    steps,
    algorithm: 'dijkstra',
    success: path.length > 0
  };
};

export default dijkstra;

