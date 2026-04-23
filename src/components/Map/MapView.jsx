import React, { useCallback } from 'react';
import Map, { Marker, NavigationControl } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import useMapStore from '../../store/useMapStore';
import { fetchRoute } from '../../hooks/useNavitia';
import IsochroneLayer from './IsochroneLayer';
import RouteLayer from './RouteLayer';
import styles from './MapView.module.css';

// Style de base (Dark) sans bâtiment par défaut
const DARK_STYLE = 'https://tiles.openfreemap.org/styles/dark';

export default function MapView() {
  const { setOrigin, origin, setRouteLoading, setRoute, routeDestination } = useMapStore();

  const handleDblClick = useCallback(
    (evt) => {
      evt.preventDefault();
      setOrigin({ lng: evt.lngLat.lng, lat: evt.lngLat.lat });
    },
    [setOrigin]
  );

  const handleClick = useCallback(
    async (evt) => {
      if (!origin) return;
      // Don't trigger if they clicked on the isochrone directly (it's handled in IsochroneLayer)
      // or if they click near the origin
      const { lng, lat } = evt.lngLat;
      setRouteLoading(true);
      try {
        const journey = await fetchRoute(origin, { lng, lat });
        if (journey) {
          setRoute(journey.sections, { lng, lat });
        } else {
          alert("Aucun itinéraire trouvé.");
        }
      } catch (e) {
        console.error('Route fetch error:', e);
        alert("Erreur lors du calcul de l'itinéraire. Vérifiez votre clé API Navitia dans le fichier .env !");
      } finally {
        setRouteLoading(false);
      }
    },
    [origin, setRoute, setRouteLoading]
  );

  return (
    <div className={styles.mapContainer}>
      <Map
        initialViewState={{
          longitude: 2.3488,
          latitude: 48.8534,
          zoom: 12,
        }}
        style={{ width: '100%', height: '100%' }}
        mapStyle={DARK_STYLE}
        onDblClick={handleDblClick}
        onClick={handleClick}
        doubleClickZoom={false}
        touchZoomRotate={true}
        dragRotate={false}
        attributionControl={false}
      >
        <IsochroneLayer />
        <RouteLayer />

        {origin && (
          <Marker longitude={origin.lng} latitude={origin.lat} anchor="center">
            <div className={styles.originMarker}>
              <div className={styles.originPulse} />
              <div className={styles.originDot} />
            </div>
          </Marker>
        )}

        {routeDestination && (
          <Marker longitude={routeDestination.lng} latitude={routeDestination.lat} anchor="bottom">
            <div className={styles.destMarker}>
              <div className={styles.destDot} />
              <div className={styles.destPin} />
            </div>
          </Marker>
        )}

        <NavigationControl position="top-right" showCompass={false} />
      </Map>
    </div>
  );
}
