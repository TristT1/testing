# LogiSim - Interactive Logistics Simulation Platform

## Important Notes

### First-time Setup
- Initial startup may take several minutes due to dependency installation and compilation
- Please be patient during the first launch of both frontend and backend

### Mapbox Integration
- A valid Mapbox API key is **required** for map functionality
- Free API keys can be obtained from [Mapbox](https://www.mapbox.com/)
- Place your key in `frontend/.env` as shown in setup instructions

### Development Strategy
- Each module (TSP, VRP, Lab) is developed independently with minimal shared components
- This approach was chosen because:
  - Shared components often required constant adjustments for different module needs
  - Module-specific adaptations were becoming complex
  - Independent development allows for more focused and stable module implementations
- Trade-offs:
  - Increased code volume
  - Some code duplication between modules
  - Better module stability and maintainability

### Usage Requirements
- In custom route mode, **all** waypoints must be selected to complete a valid route
- Each module supports displaying one route at a time for clarity

### Known Issues
- VRP Module Comparison Mode:
  - Custom path display shows incorrect route visualization
  - Automatic path point count displays incorrectly
  - These issues are currently under investigation

## Quick Start

### Prerequisites

- Node.js (v14.0.0 or higher)
- Python (v3.8 or higher)
- npm (v6.0.0 or higher)

### Frontend Setup

1. Navigate to frontend directory and create `.env`:
   ```bash
   cd frontend
   ```
   ```
   REACT_APP_MAPBOX_ACCESS_TOKEN=your_mapbox_api_key_here
   ```

2. Install and start:
   ```bash
   npm install
   npm start
   ```

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   python -m venv venv
   .\venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn main:app --reload
   ```

## Project Structure

```
LogiSim/
├── frontend/               # React frontend application
│   ├── src/               # Source files
│   ├── public/            # Public assets
│   └── package.json       # Frontend dependencies
└── backend/               # FastAPI backend application
    ├── models/            # Algorithm implementations
    ├── Lab/              # Laboratory module
    ├── storage/          # Data storage module
    └── requirements.txt   # Backend dependencies
```

### Documentation Structure

The project contains detailed documentation in multiple README files:

1. **Root README (This File)**
   - Project overview and setup instructions
   - High-level architecture and module descriptions
   - Common troubleshooting guides

2. **Frontend README (`frontend/README.md`)**
   - Detailed tech stack information
   - Project structure and component organization
   - Development guidelines and best practices
   - Component guidelines for maps and visualizations
   - Module help information management
   - Algorithm modification and addition guide
   - Code style and performance optimization

3. **Backend README (`backend/README.md`)**
   - Algorithm development guidelines
   - Instructions for adding new algorithms
   - Teaching guidelines and documentation structure
   - Visualization implementation examples
   - Common teaching patterns
   - API endpoint documentation
   - Data model specifications
   - Algorithm modification guidelines

## Installation Guide

### Prerequisites

1. **Required Software**
   - Node.js (v14.0.0 or higher)
   - Python (v3.8 or higher)
   - npm (v6.0.0 or higher)
   - Git

2. **Environment Setup**
   - Ensure ports 3000 (frontend) and 8000 (backend) are available
   - Text editor or IDE (VS Code recommended)
   - Terminal or command prompt access

### Step-by-Step Installation

1. **Clone the Repository**
   ```bash
   git clone [repository-url]
   cd LogiSim
   ```

2. **Frontend Setup**
   ```bash
   # Navigate to frontend directory
   cd frontend

   # Create environment file
   echo "REACT_APP_MAPBOX_ACCESS_TOKEN=your_mapbox_api_key_here" > .env

   # Install dependencies
   npm install

   # Start development server
   npm start
   ```

3. **Backend Setup**
   ```bash
   # Navigate to backend directory
   cd backend

   # Create and activate virtual environment
   # For Windows:
   python -m venv venv
   .\venv\Scripts\activate

   # For Linux/Mac:
   python3 -m venv venv
   source venv/bin/activate

   # Install dependencies
   pip install -r requirements.txt

   # Start development server
   uvicorn main:app --reload
   ```

### Verification Steps

1. **Frontend Verification**
   - Open browser and navigate to `http://localhost:3000`
   - Verify map loads correctly (requires Mapbox API key)
   - Check if all modules are accessible

2. **Backend Verification**
   - Navigate to `http://localhost:8000/docs`
   - Verify API documentation is accessible
   - Test a simple API endpoint

### Common Installation Issues

1. **Node.js Issues**
   ```bash
   # Clear npm cache and node_modules
   rm -rf node_modules
   npm cache clean --force
   npm install
   ```

2. **Python Environment Issues**
   ```bash
   # Reset virtual environment
   deactivate
   rm -rf venv
   python -m venv venv
   .\venv\Scripts\activate  # Windows
   source venv/bin/activate # Linux/Mac
   pip install -r requirements.txt
   ```

3. **Port Conflicts**
   - Check if ports 3000 and 8000 are in use
   - Close other applications using these ports
   - Or modify port numbers in configuration files

4. **Mapbox Issues**
   - Verify API key in `.env` file
   - Check if key has correct permissions
   - Ensure internet connectivity

## Available Modules

1. **TSP (Traveling Salesman Problem)**
   - Interactive route creation
   - Multiple algorithm implementations
   - Real-time solution visualization

2. **VRP (Vehicle Routing Problem)**
   - Multiple vehicle support
   - Capacity constraints
   - Route optimization

3. **TP (Transportation Problem)**
   - Optimal cost transportation planning
   - Real OSM road network integration
   - Multiple solution algorithms (NW, LC, VAM, VAM+MODI, LP)
   - Distance matrix calculation
   - Route visualization and optimization

4. **Laboratory Module**
   - Experimental features
   - Advanced algorithm testing
   - Custom problem solving

## Development

### Frontend Development

The frontend is built with:
- React
- Mapbox GL JS
- React Router
- Bootstrap

### Backend Development

The backend is powered by:
- FastAPI
- Uvicorn
- Python optimization libraries

## Troubleshooting

### Common Issues

1. **Map not loading**
   - Verify Mapbox API key in frontend `.env` file
   - Check internet connection

2. **Backend server issues**
   - Ensure Python virtual environment is activated
   - Verify ports 3000 and 8000 are available
   - Check Python dependencies are installed correctly

3. **Frontend issues**
   - Clear npm cache and node_modules:
     ```bash
     rm -rf node_modules
     npm cache clean --force
     npm install
     ```

4. **Python virtual environment issues**
   - Delete and recreate the environment:
     ```bash
     # Windows
     deactivate
     rm -rf venv
     python -m venv venv
     .\venv\Scripts\activate

     # Linux/Mac
     deactivate
     rm -rf venv
     python3 -m venv venv
     source venv/bin/activate
     ``` 