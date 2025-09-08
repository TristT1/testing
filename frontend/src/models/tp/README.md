# TP (Transportation Problem) Module

## Overview
This module provides a complete solution for solving and visualizing Transportation Problems - a classic optimization problem focused on finding the minimum cost way to transport goods from supply points to demand points.

## Features
- Interactive map visualization
- Multiple solving algorithms:
  - Northwest Corner Method (NW)
  - Least Cost Method (LC) 
  - Vogel's Approximation Method (VAM)
  - VAM with MODI optimization
  - Linear Programming (LP) solver
- Multiple operating modes:
  - Setup: Add and manage supply/demand locations
  - Auto: Algorithm-based optimization
  - Custom: Manual allocation creation
  - Compare: Compare different solutions
- Real-time cost calculations using Haversine distance formula
- Distance matrix computation
- Route visualization and path display
- Session management and data persistence

## Directory Structure
```
tp/
├── context/         # React Context for state management
├── Map/            # Map visualization components
│   ├── components/ # Map-specific components
│   ├── hooks/      # Map interaction hooks
│   └── styles/     # Map styling
├── Page/           # Page layout and navigation
├── Services/       # Business logic and utilities
│   ├── DataServices/     # Data import/export
│   ├── MapServices/      # Map management
│   ├── PathServices/     # API communication
│   ├── ModeServices/     # Mode management
│   └── UtilityServices/  # Utilities
├── Sidebar/        # Control panel components
│   ├── modes/      # Different TP solving modes
│   │   ├── AutoMode/     # Algorithm-based solving
│   │   ├── CompareMode/  # Solution comparison
│   │   ├── CustomMode/   # Manual allocation
│   │   └── SetupMode/    # Location setup
│   └── components/ # Shared sidebar components
└── utils/          # Utility functions and helpers
```

## Usage
```jsx
import { TpPage } from './models/tp';

function App() {
  return <TpPage />;
}
```

## Algorithms

### 1. Northwest Corner Method (NW)
- **Principle**: Start from the top-left cell and allocate maximum possible quantity
- **Complexity**: O(m+n)
- **Quality**: Basic feasible solution, doesn't consider costs
- **Use Case**: Quick initial solution for large problems

### 2. Least Cost Method (LC)
- **Principle**: Always allocate to the cell with minimum cost
- **Complexity**: O(mn log(mn))
- **Quality**: Better than NW, considers costs in allocation
- **Use Case**: Better initial solutions when costs vary significantly

### 3. Vogel's Approximation Method (VAM)
- **Principle**: Use penalty method to make allocation decisions
- **Complexity**: O(mn)
- **Quality**: Near-optimal solutions
- **Use Case**: Standard method for good quality solutions

### 4. VAM + MODI
- **Principle**: VAM for initial solution + MODI for optimization
- **Complexity**: O(mn)
- **Quality**: Optimal or very close to optimal
- **Use Case**: When optimal solutions are required

### 5. Linear Programming (LP)
- **Principle**: Exact mathematical optimization
- **Complexity**: Polynomial time
- **Quality**: Guaranteed optimal solution
- **Use Case**: Academic purposes and verification

## Components

### Map Visualization
- Interactive location placement
- Real-time distance calculations
- Route path display
- Distance labels and cost information

### Sidebar
- Mode selection (Setup, Auto, Custom, Compare)
- Algorithm configuration
- Location management
- Results display

### Services
Core services include:
- Transportation problem solving
- Distance matrix calculation
- Route path computation
- Session management

## API Integration
Connects to backend TP module endpoints:
- `/tp/solve` - Solve transportation problems using various algorithms

## Educational Features
- Step-by-step algorithm visualization
- Cost matrix display
- Allocation tracking
- Performance comparison between algorithms

## Performance Considerations
- Efficient Haversine distance calculation
- Optimized rendering for large datasets
- Memory management for location data
- Caching for repeated calculations