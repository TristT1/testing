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

### Code Style

We follow these conventions:
- Use functional components with hooks
- Follow React best practices
- Use CSS modules for styling
- Implement responsive design

### Best Practices

1. **State Management**
   - Use React hooks appropriately
   - Keep state as local as possible
   - Use context for global state when necessary

2. **Performance**
   - Implement React.memo() for expensive renders
   - Use useMemo and useCallback where appropriate
   - Lazy load components when possible

3. **Error Handling**
   - Implement error boundaries
   - Handle API errors gracefully
   - Show user-friendly error messages

## Component Guidelines

1. **Map Components**
   - Initialize Mapbox with proper viewport settings
   - Handle map interactions efficiently
   - Implement proper cleanup in useEffect

2. **Visualization Components**
   - Use appropriate data structures
   - Implement smooth animations
   - Handle large datasets efficiently

3. **Form Components**
   - Implement proper validation
   - Show loading states
   - Handle submission errors

## Module Help Information

### Modifying Help Content

Each module's help information (displayed when clicking the "?" button) can be found in dedicated help components:

1. **Laboratory Module**
   - Path: `src/models/lab/components/Sidebar/components/`
   - Files:
     - `ShortestPathHelp.js` - Algorithm and path finding help
     - `ComparisonHelp.js` - Path comparison help
     - `ManualPathHelp.js` - Manual path creation help
     - `AlgorithmDetails.js` - Algorithm details

2. **TSP Module**
   - Path: `src/models/tsp/Sidebar/modes/*/components/`
   - Files:
     - `ModeHelpTooltip.js` in each mode directory:
       - `AutoMode/` - Automatic solving help
       - `CompareMode/` - Solution comparison help
       - `CustomMode/` - Custom route creation help
       - `SetupMode/` - Initial setup help

3. **VRP Module**
   - Path: `src/models/vrp/Sidebar/modes/*/`
   - Files:
     - `ModeHelpTooltip.js` in each mode directory:
       - `AutoMode/` - Vehicle routing help
       - `CompareMode/` - Route comparison help
       - `CustomMode/` - Manual route creation help
       - `SetupMode/` - Configuration help

### Help Content Guidelines

When modifying help content:
1. Maintain consistent structure within each help component:
   - Description section
   - How-to-use steps
   - Key features/concepts
   - Tips and best practices

2. Use appropriate HTML elements:
   ```jsx
   <div className="help-text">
     <p><strong>Description:</strong> Module description here</p>
     
     <p><strong>How to use:</strong></p>
     <ol>
       <li>Step 1 description</li>
       <li>Step 2 description</li>
     </ol>
     
     <p><strong>Key Features:</strong></p>
     <ul>
       <li><strong>Feature Name:</strong> Feature description</li>
     </ul>
     
     <p><strong>Tips:</strong></p>
     <ul>
       <li>Helpful tip 1</li>
       <li>Helpful tip 2</li>
     </ul>
   </div>
   ```

## Modifying and Adding Algorithm Options

### Algorithm Locations

1. **Lab Module**
   - Path: `src/models/lab/components/Sidebar/components/AlgorithmDetails.js`
   - Algorithm options are defined in the `algorithms` constant

2. **TSP Module**
   - Path: `src/models/tsp/Sidebar/AutoMode/hooks/useAlgorithms.js`
   - Algorithm options are defined in the `getAvailableAlgorithms` function

3. **VRP Module**
   - Path: `src/models/vrp/Sidebar/AutoMode/hooks/useAlgorithms.js`
   - Algorithm options are defined in the `getAvailableAlgorithms` function

### Adding New Algorithm Options

1. **After adding a new algorithm in the backend, make the following frontend changes:**
   ```jsx
   // Add the new algorithm in the corresponding module's algorithm options file
   const algorithms = [
     // ... existing algorithms ...
     {
       id: "new_algorithm",           // Algorithm ID matching the backend API
       name: "New Algorithm Name",    // Algorithm name displayed in UI
       description: "Algorithm description here", // Algorithm description
       parameters: [                  // Algorithm parameters (if needed)
         {
           name: "paramName",
           type: "number",
           default: 0,
           description: "Parameter description"
         }
       ]
     }
   ];
   ```

2. **Add Algorithm Help Information:**
   - Add algorithm explanation in the corresponding module's `ModeHelpTooltip.js`
   - Include algorithm purpose, characteristics, and usage recommendations

3. **Add Parameter Validation (if needed):**
   ```jsx
   // Add parameter validation for the new algorithm in the validation function
   const validateAlgorithmParams = (params) => {
     if (params.algorithm === "new_algorithm") {
       // Add parameter validation logic
       if (params.paramName < 0) {
         return "Parameter must be positive";
       }
     }
     return null; // Validation passed
   };
   ```

### Modifying Existing Algorithm Options

1. **Update Algorithm Information:**
   - Update object properties when modifying algorithm name, description, or parameters
   - Ensure algorithm ID matches the backend API
   - Maintain backward compatibility, avoid breaking changes

2. **Update Help Documentation:**
   - Update algorithm explanation in the corresponding `ModeHelpTooltip.js`
   - Ensure documentation reflects the latest algorithm behavior and parameters

3. **Update Parameter Validation:**
   - Update validation logic if algorithm parameters are modified
   - Ensure new parameter validation rules are correct and reasonable

### Important Considerations

1. **API Compatibility**
   - Ensure frontend algorithm IDs match backend API
   - Update API call code when changing algorithm parameters
   - Test API integration after changes


