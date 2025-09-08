# Frontend OSM Components (Future Development)

This directory contains OSM (OpenStreetMap) related frontend components that have been temporarily disabled.

## Moved Components

- `components/` - OSM UI components (OSMControls, RoadNetworkLayer)
- `hooks/` - OSM React hooks (useOSMIntegration)
- `services/` - OSM data services (OSMService.js)
- `types/` - OSM type definitions
- `constants/` - OSM constants

## Status

Currently **DISABLED** - Supervisor feedback: "we don't need real network"

## Integration Points Removed

The following files have been cleaned of OSM references:
- `frontend/src/models/tp/Sidebar/modes/AutoMode/index.js` - Simplified to use basic distance calculation
- `frontend/src/models/tp/Services/PathServices/ApiService.js` - Removed OSM API calls
- `frontend/src/models/tp/Sidebar/components/OSMControls.js` - Deleted

## Future Re-integration

When OSM functionality is needed again:
1. Move components back to `frontend/src/models/common/osm/`
2. Update import paths in modules that need OSM
3. Re-enable OSM API endpoints in backend
4. Test integration with current system
