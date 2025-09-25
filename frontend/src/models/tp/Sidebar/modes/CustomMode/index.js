// frontend/src/models/tp/Sidebar/modes/CustomMode/index.js
import React, { useMemo, useState, useEffect, useRef } from 'react';
import LocationList from '../../LocationList';
import ModeHelpTooltip from './components/ModeHelpTooltip';
import { useTp } from '../../../context/TpContext';
import { computeCustomDistanceKm } from '../../../Services/PathServices/PathCalculationService';
import { API_BASE_URL } from '../../../../../config';
import '../../styles/modes/customMode.css';

const apiBase = API_BASE_URL?.replace(/\/$/, '') || 'http://127.0.0.1:8000';

/** Display labeller: S1 / D2 (Name) for path preview */
function createDisplayLabeller(locations) {
  const counts = { supply: 0, demand: 0 };
  const byId = {};
  locations.forEach((l) => {
    const t = (l.tpType || '').toLowerCase();
    if (t === 'supply' || t === 'demand') {
      counts[t] += 1;
      const tag = t === 'supply' ? `S${counts[t]}` : `D${counts[t]}`;
      byId[l.id] = l.name ? `${tag} (${l.name})` : tag;
    } else {
      byId[l.id] = l.name || l.id || '•';
    }
  });
  return (idOrObj) => {
    const id = typeof idOrObj === 'string' ? idOrObj : idOrObj?.id;
    return byId[id] || id || '•';
  };
}

/** Build a compact signature to avoid redundant distance recomputes */
function buildDistanceSig(locations, path) {
  const locSig = (locations || [])
    .map(l => `${l.id}:${+l.latitude},${+l.longitude}`)
    .join('|');
  const pathSig = (path || [])
    .map(x => (typeof x === 'string' ? x : x?.id))
    .join('>');
  return `${locSig}::${pathSig}`;
}

export default function CustomMode() {
  const {
    locations, setLocations,
    addPointType, toggleAddPointType,
    defaultQuantity, setDefaultQuantity,
    customPath, setPath,
    setMapPointSelect, clearMapPointSelect,
  } = useTp();

  const [showHelp, setShowHelp] = useState(false);
  const [groupId, setGroupId] = useState('demo-tp');

  // options & messages
  const [closeLoop, setCloseLoop] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveOk, setSaveOk] = useState('');

  // header totals (Supply / Demand / Balanced)
  const totals = useMemo(() => {
    const sup = locations
      .filter(l => (l.tpType || '').toLowerCase() === 'supply')
      .reduce((s, l) => s + Number(l.quantity || 0), 0);
    const dem = locations
      .filter(l => (l.tpType || '').toLowerCase() === 'demand')
      .reduce((s, l) => s + Number(l.quantity || 0), 0);
    return { sup, dem, balanced: sup === dem };
  }, [locations]);

  // effective path (optional loop for display/save)
  const effectivePath = useMemo(() => {
    const p = Array.isArray(customPath) ? customPath : [];
    if (p.length < 2 || !closeLoop) return p;
    return [...p, p[0]];
  }, [customPath, closeLoop]);

  // Map click → toggle last / append id
  useEffect(() => {
    setMapPointSelect((idOrObj) => {
      const id = typeof idOrObj === 'string' ? idOrObj : idOrObj?.id;
      if (!id) return;
      const cur = Array.isArray(customPath) ? customPath : [];
      const last = cur[cur.length - 1];
      const lastId = typeof last === 'string' ? last : last?.id;
      if (lastId === id) setPath(cur.slice(0, -1));
      else setPath([...cur, id]); // store only ids
    });
    return () => clearMapPointSelect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customPath]);

  // Live distance calculation (with debounce & latest-only guard)
  const [customDistanceKm, setCustomDistanceKm] = useState(0);
  const [distLoading, setDistLoading] = useState(false);
  const [distError, setDistError] = useState('');
  const distReqIdRef = useRef(0);
  const lastSigRef = useRef('');

  useEffect(() => {
    // If path too short, reset quickly (no request)
    if ((effectivePath?.length || 0) < 2) {
      lastSigRef.current = buildDistanceSig(locations, effectivePath);
      setCustomDistanceKm(0);
      setDistLoading(false);
      setDistError('');
      return;
    }

    const sig = buildDistanceSig(locations, effectivePath);
    if (sig === lastSigRef.current) return; // nothing meaningful changed
    lastSigRef.current = sig;

    const myId = ++distReqIdRef.current;
    setDistError('');
    setDistLoading(true);

    const timer = setTimeout(async () => {
      try {
        const km = await computeCustomDistanceKm(locations, effectivePath);
        if (distReqIdRef.current === myId) {
          setCustomDistanceKm(Number((km || 0).toFixed(2)));
          setDistLoading(false);
        }
      } catch (e) {
        if (distReqIdRef.current === myId) {
          setDistError('Distance calculation failed (is the backend up?).');
          setDistLoading(false);
        }
        console.error('computeCustomDistanceKm error:', e);
      }
    }, 200); // debounce 200ms

    return () => clearTimeout(timer);
  }, [locations, effectivePath]);

  // Path actions
  const onUndo = () => {
    if (!customPath?.length) return;
    setPath(customPath.slice(0, -1));
  };
  const onClear = () => setPath([]);
  const onReverse = () => {
    if ((customPath?.length || 0) < 2) return;
    setPath([...customPath].reverse());
  };

  // Save
  const onSave = async () => {
    setSaveError('');
    setSaveOk('');
    const pathForSave = effectivePath.map(x => (typeof x === 'string' ? x : x?.id)).filter(Boolean);
    if (pathForSave.length < 2) {
      setSaveError('Add at least two points to save a path.');
      return;
    }

    setSaveLoading(true);
    try {
      const resp = await fetch(`${apiBase}/api/storage/paths`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          group_id: groupId || 'demo-tp',
          // storage service keys are shared; we tag module as 'tsp' here
          module: 'tsp',
          path: pathForSave,
          distance: Number(customDistanceKm) || 0,
          metadata: { module: 'tp', closeLoop: !!closeLoop }
        })
      });

      const text = await resp.text();
      let data;
      try { data = JSON.parse(text); }
      catch { throw new Error('Backend returned non-JSON. Check API base URL.'); }

      if (!resp.ok || data?.success === false) {
        throw new Error(data?.error || `Save failed (${resp.status})`);
      }
      setSaveOk('Saved!');
    } catch (e) {
      console.error(e);
      setSaveError(e?.message || 'Save failed');
    } finally {
      setSaveLoading(false);
    }
  };

  // Auto-hide “Saved!”
  useEffect(() => {
    if (!saveOk) return;
    const t = setTimeout(() => setSaveOk(''), 2500);
    return () => clearTimeout(t);
  }, [saveOk]);

  // Keyboard helpers
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Backspace') onUndo();
      else if (e.key === 'Escape') onClear();
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        onSave();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customPath, effectivePath, customDistanceKm, groupId, closeLoop]);

  const labelFor = useMemo(() => createDisplayLabeller(locations), [locations]);

  return (
    <div className="custom-mode-container">
      {/* Header totals */}
      <div className="totals-row">
        <span className="badge pill supply">Supply: {totals.sup}</span>
        <span className="sep">|</span>
        <span className="badge pill demand">Demand: {totals.dem}</span>
        <span className="sep">|</span>
        <span className={`status ${totals.balanced ? 'ok' : 'warn'}`}>
          {totals.balanced ? 'Balanced' : 'Unbalanced'}
        </span>
      </div>

      {/* Title + help */}
      <div className="mode-description">
        <div className="mode-title-container">
          <h3>Custom Path</h3>
          <button className="mode-help-button" onClick={() => setShowHelp(true)} title="Help">?</button>
        </div>
        <p>Click markers to build a sequence. The orange dashed line updates. Distance uses calculation methods.</p>
      </div>
      {showHelp && <ModeHelpTooltip onClose={() => setShowHelp(false)} />}

      {/* Controls */}
      <div className="tp-controls">
        <button
          type="button"
          className={`btn toggle ${addPointType === 'supply' ? 'supply' : 'demand'}`}
          onClick={toggleAddPointType}
          title="Toggle Supply/Demand for Setup Points (map-add)"
        >
          Add: {addPointType === 'supply' ? 'Supply' : 'Demand'}
          <span className="badge tiny">{addPointType === 'supply' ? 'S' : 'D'}</span>
        </button>

        <input
          className="qty-input"
          type="number"
          min={0}
          step={1}
          value={defaultQuantity}
          onChange={(e) => setDefaultQuantity(Number(e.target.value))}
          placeholder="Quantity"
          title="Default quantity for newly added points in Setup"
        />

        <input
          className="group-input"
          type="text"
          value={groupId}
          onChange={(e) => setGroupId(e.target.value)}
          placeholder="group id (e.g. demo-tp)"
          title="Group ID for saving"
        />

        <label className="checkbox">
          <input type="checkbox" checked={closeLoop} onChange={(e) => setCloseLoop(e.target.checked)} />
          Close loop
        </label>
      </div>

      {/* Path info + actions */}
      <div className="custom-path-panel">
        <div className="row">
          <strong>Path sequence:</strong>{' '}
          {effectivePath?.length ? (
            <code>{effectivePath.map(labelFor).join(' → ')}</code>
          ) : (
            <em>click points on the map to start…</em>
          )}
        </div>

        <div className="row">
          <strong>Distance:</strong>{' '}
          {distLoading ? <span className="spinner inline" /> : distError ? distError : `${customDistanceKm} km`}
        </div>

        <div className="path-actions">
          <button type="button" className="btn" onClick={onUndo} disabled={!customPath?.length}>
            Undo last ⌫
          </button>
          <button type="button" className="btn" onClick={onClear} disabled={!customPath?.length}>
            Clear ⎋
          </button>
          <button type="button" className="btn" onClick={onReverse} disabled={(customPath?.length || 0) < 2}>
            Reverse
          </button>
          <button
            type="button"
            className="btn btn-success"
            onClick={onSave}
            disabled={saveLoading || (effectivePath?.length || 0) < 2}
            title="Save to backend storage"
          >
            {saveLoading ? 'Saving…' : 'Save path'}
          </button>
        </div>

        {saveError && <div className="error-message">Save Error: {saveError}</div>}
        {saveOk && <div className="ok-message">Saved!</div>}
      </div>

      {/* Points list */}
      <div className="location-points-card">
        <LocationList
          locations={locations}
          mode="Custom Path"
          readOnly={false}
          showActions={true}
          allowDelete={true}
          onLocationChange={(next) => {
            setLocations(next);
            setSaveOk('');
            setSaveError('');
          }}
        />
      </div>
    </div>
  );
}
