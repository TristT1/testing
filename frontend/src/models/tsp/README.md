# TSP (Traveling Salesman Problem) Module

## Overview
This module provides a complete solution for solving and visualizing Traveling Salesman Problems.

## Features
- Interactive map visualization with Mapbox GL
- Multiple solving modes:
  - Setup: Add and manage location points
  - Custom: Manually create routes
  - Auto: Algorithm-based path optimization
  - Compare: Compare different solutions
- Real-time path optimization
- Distance calculations and display
- Session management
- Path history

## Directory Structure
```
tsp/
├── context/      # React Context for state management
├── Map/          # Map visualization components
├── Page/         # Page layout and navigation
├── Services/     # Business logic and utilities
└── Sidebar/      # Control panel components
```

## Usage
```jsx
import TspPage from './models/tsp';

function App() {
  return <TspPage />;
}
```

## Components

### Map
The map component provides:
- Interactive point placement
- Path visualization
- Distance labels
- Custom controls

### Sidebar
The sidebar includes:
- Mode selection
- Algorithm controls
- Path management
- Results display

### Services
Core services include:
- Path calculation
- Distance computation
- Session management
- Data persistence

## State Management
Uses React Context for global state management:
- Location points
- Paths (auto & custom)
- Mode settings
- UI state
