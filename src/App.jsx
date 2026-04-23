import React from 'react';
import MapView from './components/Map/MapView';
import FilterSheet from './components/FilterSheet/FilterSheet';
import RoutePanel from './components/RoutePanel/RoutePanel';
import Legend from './components/Legend/Legend';
import LoadingOverlay from './components/LoadingOverlay/LoadingOverlay';
import { useNavitiaIsochrones } from './hooks/useNavitia';
import useMapStore from './store/useMapStore';
import styles from './App.module.css';

// Component that triggers isochrone fetching reactively
function IsochroneController() {
  useNavitiaIsochrones();
  return null;
}

export default function App() {
  const { origin } = useMapStore();

  return (
    <div className={styles.app}>
      <IsochroneController />

      {/* Floating header */}
      <header className={styles.header}>
        <div className={styles.city}>Paris</div>
        {!origin ? (
          <div className={styles.hint}>
            Double-tapez la carte pour choisir un point de départ
          </div>
        ) : (
          <div className={styles.hint}>
            Touchez un point sur la carte pour voir l'itinéraire
          </div>
        )}
      </header>

      {/* Full screen map */}
      <MapView />

      {/* Overlays */}
      <LoadingOverlay />
      <Legend />

      {/* Bottom sheets */}
      <RoutePanel />
      <FilterSheet />
    </div>
  );
}
