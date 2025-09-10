# LogiSim Frontend

## Tech Stack

- React 18
- Mapbox GL JS (for map visualization)
- React Router DOM (for routing)
- Bootstrap & React-Bootstrap (for UI components)
- Vis-Network (for network visualization)
- Axios (for API communication)

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/         # Page components and routes
├── models/        # Data models and types
│   ├── lab/      # Laboratory module
│   │   └── components/
│   │       └── Sidebar/
│   │           ├── components/
│   │           │   └── ShortestPathHelp.js    # Lab module help component
│   │           │   └── AlgorithmDetails.js      # Algorithm details component
│   │           ├── tsp/     # TSP module
│   │           │   └── Sidebar/
│   │           │   └── modes/
│   │           │   └── AutoMode/
│   │           │   └── hooks/
│   │           │   └── useAlgorithms.js          # Algorithms hook
│   │           │   └── ModeHelpTooltip.js  # TSP auto mode help
│   │           ├── CompareMode/
│   │           │   └── components/
│   │           │   └── ModeHelpTooltip.js  # TSP compare mode help
│   │           └── CustomMode/
│   │               └── components/
│   │                   └── ModeHelpTooltip.js  # TSP custom mode help
│   ├── tp/      # TP (Transportation Problem) module
│   │   ├── context/     # React Context for state management
│   │   ├── Map/         # Map visualization components
│   │   ├── Page/        # Page layout and navigation
│   │   ├── Services/    # Business logic and API services
│   │   ├── Sidebar/     # Control panel components
│   │   │   └── modes/   # Different TP solving modes
│   │   │       ├── AutoMode/     # Algorithm-based solving
│   │   │       ├── CompareMode/  # Solution comparison
│   │   │       ├── CustomMode/   # Manual path creation
│   │   │       └── SetupMode/    # Location point setup
│   │   └── utils/       # Utility functions and helpers
│   └── vrp/     # VRP module
│       └── Sidebar/
│           └── modes/
│               ├── AutoMode/
│               │   └── ModeHelpTooltip.js      # VRP auto mode help
│               │   └── hooks/
│               │   └── useAlgorithms.js          # Algorithms hook
│               ├── CompareMode/
│               │   └── ModeHelpTooltip.js      # VRP compare mode help
│               └── CustomMode/
│                   └── ModeHelpTooltip.js      # VRP custom mode help
└── config.js      # Configuration settings
```

## Development Guide

### Development Guidelines
- Use functional components with hooks
- Keep state local when possible, use context for global state
- Implement proper error handling and loading states

## Help Content
Help tooltips are in `ModeHelpTooltip.js` files within each module's mode directories.

## Algorithm Configuration
Algorithm options are defined in `useAlgorithms.js` hooks within each module. Add new algorithms by updating the algorithms array with matching backend API IDs.


