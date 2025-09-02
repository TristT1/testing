# TP (Transportation Problem) Module

## Overview
This module provides a complete solution for solving and visualizing Transportation Problems - a classic optimization problem focused on finding the minimum cost way to transport goods from supply points to demand points.

## Features
- Interactive map visualization with real OSM road networks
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
- Real-time cost calculations
- Distance matrix computation using actual road networks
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
import TpPage from './models/tp';

function App() {
  return <TpPage />;
}
```

## Core Concepts

### Transportation Problem
A transportation problem involves:
- **Supply points**: Locations with available goods/resources
- **Demand points**: Locations requiring goods/resources  
- **Cost matrix**: Transportation costs between each supply-demand pair
- **Objective**: Minimize total transportation cost while satisfying supply/demand constraints

### Algorithms
1. **Northwest Corner (NW)**: Simple starting solution, not optimal
2. **Least Cost (LC)**: Greedy approach, better than NW
3. **Vogel's Approximation (VAM)**: More sophisticated heuristic
4. **VAM+MODI**: VAM with optimality testing and improvement
5. **Linear Programming (LP)**: Guaranteed optimal solution

### OSM Integration
- Uses real OpenStreetMap road network data
- Calculates actual driving distances
- Supports different network types (drive, walk, bike)
- Caches network data for performance

## Components

### Map
The map component provides:
- Interactive supply/demand point placement
- Real road network visualization
- Route path display
- Distance labels and cost information
- OSM data integration

### Sidebar
The sidebar includes:
- Mode selection (Setup/Auto/Custom/Compare)
- Algorithm selection and configuration
- Supply/demand management
- Solution results display
- Step-by-step algorithm visualization

### Services
Core services include:
- Transportation problem solving
- OSM distance matrix calculation
- Route path computation
- Session management
- Data import/export

## State Management
Uses React Context for global state management:
- Supply/demand locations
- Cost matrices and allocations
- Algorithm solutions and steps
- Mode settings and UI state
- Map data and visualization state

## API Integration
Connects to backend TP module endpoints:
- `/tp/solve` - Solve transportation problems
- `/tp/osm/distance-matrix` - Calculate distance matrices
- `/tp/osm/solve` - Solve with real road networks

## Educational Features
- Step-by-step algorithm visualization
- Cost comparison between methods
- Interactive problem setup
- Real-world distance calculations
- Performance analysis tools
