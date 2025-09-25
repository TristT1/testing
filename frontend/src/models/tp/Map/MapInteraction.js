// frontend/src/models/tp/Map/MapInteraction.js
import { useEffect, useCallback } from 'react';
import { useTp } from '../context/TpContext';
import { POINTS_CIRCLE_LAYER } from './constants';
import {
  isMapClickAddPointEnabled,
  isPointSelectionEnabled,
} from '../../tp/Services/MapServices/InteractionService';

/**
 * Hooks to bind runtime map interactions:
 * - Setup Points / Map Points: click map to add new Supply/Demand
 * - Custom Path: click existing marker to update custom path (append / undo last)
 */
export default function useMapInteraction() {
  const {
    // map & mode
    mapRef, mapReady, currentMode,

    // for Setup mode (add points by clicking on map)
    addPointType, defaultQuantity, setLocations,

    // for Custom mode (append/remove point ids)
    mapPointSelectCallback,
  } = useTp();

  // --- Setup Points: click anywhere to add a point of current addPointType ---
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const onMapClickAddPoint = (e) => {
      if (!isMapClickAddPointEnabled(currentMode, 'Map Points')) return;
      if (!e?.lngLat) return;

      const { lng, lat } = e.lngLat;
      setLocations((prev) => {
        const type = (addPointType || 'supply').toLowerCase();
        const countOfType = prev.filter(p => (p.tpType || '').toLowerCase() === type).length + 1;
        const id = `tp-${Date.now()}-${Math.round(lng * 1e5)}-${Math.round(lat * 1e5)}`;

        return [
          ...prev,
          {
            id,
            latitude: lat,
            longitude: lng,
            tpType: type,                                   // 'supply' | 'demand'
            quantity: Number(defaultQuantity) || 0,
            name: type === 'supply' ? `Supply ${countOfType}` : `Demand ${countOfType}`,
            number: prev.length + 1,
            type: 'WAYPOINT',
          },
        ];
      });
    };

    map.on('click', onMapClickAddPoint);
    return () => {
      if (map) map.off('click', onMapClickAddPoint);
    };
  }, [mapRef, mapReady, currentMode, addPointType, defaultQuantity, setLocations]);

  // --- Custom Path: click existing marker on POINTS_CIRCLE_LAYER ---
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const onPointClick = (e) => {
      if (!isPointSelectionEnabled(currentMode)) return;
      if (!mapPointSelectCallback) return;
      const feat = e?.features?.[0];
      const id = feat?.properties?.id;
      if (id) {
        try {
          mapPointSelectCallback(id, feat);
        } catch (err) {
          console.error('mapPointSelectCallback error:', err);
        }
      }
    };

    // only bind when useful
    if (isPointSelectionEnabled(currentMode)) {
      map.on('click', POINTS_CIRCLE_LAYER, onPointClick);
    }

    return () => {
      if (map) map.off('click', POINTS_CIRCLE_LAYER, onPointClick);
    };
  }, [mapRef, mapReady, currentMode, mapPointSelectCallback]);
}
