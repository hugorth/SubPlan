import React, { useCallback, useEffect } from 'react';
import { Source, Layer, useMap } from 'react-map-gl/maplibre';
import useMapStore from '../../store/useMapStore';
import { TIME_BANDS, fetchRoute } from '../../hooks/useNavitia';

// MapLibre match expression for band colors
function bandColorExpression() {
  const expr = ['match', ['get', 'bandIndex']];
  TIME_BANDS.forEach((band, i) => {
    expr.push(i, band.color);
  });
  expr.push('#888');
  return expr;
}

export default function IsochroneLayer() {
  const { isochrones, origin, setRoute, setRouteLoading } = useMapStore();
  const { current: map } = useMap();

  // Handle click via map events
  const handleLayerClick = useCallback(
    async (evt) => {
      if (!origin || !evt.features?.length) return;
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

  useEffect(() => {
    if (!map) return;
    map.on('click', 'isochrone-fill', handleLayerClick);
    return () => map.off('click', 'isochrone-fill', handleLayerClick);
  }, [map, handleLayerClick]);

  // Cursor pointer on hover
  useEffect(() => {
    if (!map) return;
    const enter = () => (map.getCanvas().style.cursor = 'pointer');
    const leave = () => (map.getCanvas().style.cursor = '');
    map.on('mouseenter', 'isochrone-fill', enter);
    map.on('mouseleave', 'isochrone-fill', leave);
    return () => {
      map.off('mouseenter', 'isochrone-fill', enter);
      map.off('mouseleave', 'isochrone-fill', leave);
    };
  }, [map]);

  if (!isochrones) return null;

  const sorted = {
    ...isochrones,
    features: [...isochrones.features].sort(
      (a, b) => b.properties.bandIndex - a.properties.bandIndex
    ),
  };

  return (
    <Source id="isochrones" type="geojson" data={sorted}>
      <Layer
        id="isochrone-fill"
        type="fill"
        paint={{
          'fill-color': bandColorExpression(),
          'fill-opacity': 0.42,
        }}
      />
      <Layer
        id="isochrone-outline"
        type="line"
        paint={{
          'line-color': bandColorExpression(),
          'line-width': 0.8,
          'line-opacity': 0.65,
        }}
      />
    </Source>
  );
}
