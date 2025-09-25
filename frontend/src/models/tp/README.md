# Transportation Problem Module

Solves transportation problems with interactive map visualization.

## What it does
- Supply/demand point management
- Multiple solving algorithms (NW, LC, VAM, LP)
- Real-time cost calculations
- Route visualization

## Quick setup
```jsx
import TpPage from './models/tp';
// Just use <TpPage />
```

## Algorithms
- **NW**: Northwest corner (simple)
- **LC**: Least cost (greedy)  
- **VAM**: Vogel's approximation (better)
- **LP**: Linear programming (optimal)

## Main parts
- `Map/` - interactive visualization
- `Sidebar/` - controls and modes
- `Services/` - API calls and logic
- `context/` - React state

## Backend endpoints
- `/tp/solve` - solve problems
- `/tp/distance-matrix` - calculate distances
