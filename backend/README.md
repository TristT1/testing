# Backend Service

## Core Components

### TSP Module
- **Nearest Neighbor Algorithm**
  - Greedy approach for quick solutions
  - Time complexity: O(n²)
  - Suitable for small to medium-sized problems

- **2-opt Optimization Algorithm**
  - Local search improvement
  - Eliminates path crossings
  - Improves upon Nearest Neighbor results

### VRP Module
- **Savings Algorithm**
  - Classic Clarke-Wright implementation
  - Merges routes based on cost savings
  - Handles multiple vehicle constraints

- **Capacitated Savings**
  - Extended savings algorithm
  - Vehicle capacity constraints
  - Load balancing capabilities

- **Cluster-First Route-Second**
  - Two-phase optimization
  - Geographic clustering
  - Individual TSP solutions

### TP Module (Transportation Problem)
- **Classic Algorithms**
  - Northwest Corner Method (NW)
  - Least Cost Method (LC)
  - Vogel's Approximation Method (VAM)
  - VAM with MODI optimization

- **Linear Programming**
  - SciPy HiGHS solver integration
  - Optimal solution verification
  - Auto-balancing for unbalanced problems

- **OSM Integration**
  - Real road network data from OpenStreetMap
  - Distance matrix calculation on actual roads
  - Route path visualization
  - Network caching for performance

### Laboratory Module
- **Shortest Path Algorithms**
  - Dijkstra's Algorithm
  - Bellman-Ford Algorithm
  - Step-by-step visualization
  - Performance comparison tools

### Storage System
- **Session Storage**
  - In-memory route caching
  - Automatic cleanup
  - Quick access to recent solutions

- **File Storage**
  - Persistent route storage
  - GeoJSON format support
  - Path history management

## Algorithm Development Guide

### Adding New Algorithms

1. **Location**
   - TSP algorithms: `models/tsp/algorithms/`
   - VRP algorithms: `models/vrp/algorithms/`
   - TP algorithms: `models/tp/solver.py`
   - Lab algorithms: `models/lab/algorithms/`

2. **Base Class Implementation**
   ```python
   # For TSP
   from .base import BaseTSPAlgorithm
   
   class NewTSPAlgorithm(BaseTSPAlgorithm):
       def solve(self, points, **kwargs):
           # Algorithm implementation
           return path, cost

   # For VRP
   from .base import BaseVRPAlgorithm
   
   class NewVRPAlgorithm(BaseVRPAlgorithm):
       def solve(self, points, vehicles, **kwargs):
           # Algorithm implementation
           return routes, costs

   # For Lab
   from .base import BaseLabAlgorithm
   
   class NewLabAlgorithm(BaseLabAlgorithm):
       def solve(self, graph, start, end, **kwargs):
           # Algorithm implementation
           return path, distance
   ```

3. **Algorithm Registration**
   ```python
   # In algorithm_registry.py
   from .new_algorithm import NewAlgorithm
   
   ALGORITHMS = {
       'existing_algo': ExistingAlgorithm,
       'new_algo': NewAlgorithm  # Add your new algorithm here
   }
   ```

### Modifying Existing Algorithms

1. **Step Recording**
   ```python
   def solve(self, points, **kwargs):
       self.steps = []  # Initialize steps list
       
       # Record each significant step
       self.steps.append({
           'description': 'Step description',
           'current_path': current_path.copy(),
           'visited_nodes': visited.copy(),
           'distances': distances.copy()
       })
       
       return path, cost
   ```

2. **Performance Optimization**
   ```python
   from common.utils import timer
   
   @timer
   def solve(self, points, **kwargs):
       # Your optimized implementation
       return path, cost
   ```

### Algorithm Teaching Guidelines

1. **Documentation Structure**
   ```python
   class NewAlgorithm(BaseAlgorithm):
       """
       Algorithm Name
       
       Time Complexity: O(...)
       Space Complexity: O(...)
       
       Key Concepts:
       1. Concept 1 explanation
       2. Concept 2 explanation
       
       Steps:
       1. Step 1 description
       2. Step 2 description
       
       Example:
       Input: [example input]
       Output: [example output]
       Explanation: [step-by-step explanation]
       """
   ```

2. **Visualization Steps**
   ```python
   def solve(self, points, **kwargs):
       # For each major step
       self.steps.append({
           'step_number': step_num,
           'description': 'Detailed description of this step',
           'visualization_data': {
               'nodes': current_nodes,
               'edges': current_edges,
               'highlights': important_elements
           },
           'educational_notes': [
               'Note about why this step is important',
               'Alternative approaches considered',
               'Common pitfalls to avoid'
           ]
       })
   ```

3. **Common Teaching Patterns**
   - Start with small examples (5-10 nodes)
   - Show counter-examples where greedy choices fail
   - Demonstrate edge cases
   - Compare with other algorithms
   - Provide complexity analysis
   - Include real-world applications

## API Structure

### TSP Endpoints
```