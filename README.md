# LogiSim - Interactive Logistics Simulation Platform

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

## Available Modules

1. **TSP (Traveling Salesman Problem)**
   - Interactive route creation
   - Multiple algorithm implementations
   - Real-time solution visualization

2. **VRP (Vehicle Routing Problem)**
   - Multiple vehicle support
   - Capacity constraints
   - Route optimization

3. **Laboratory Module**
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


