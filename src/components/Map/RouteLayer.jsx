import React, { useEffect, useState, useMemo } from 'react';
import { Source, Layer } from 'react-map-gl/maplibre';
import useMapStore from '../../store/useMapStore';

export default function RouteLayer() {
  const { route } = useMapStore();
  const [progress, setProgress] = useState(0);

  // Animation qui simule le tracé progressif du chemin (0 à 1)
  useEffect(() => {
    if (!route) {
      setProgress(0);
      return;
    }

    setProgress(0);
    let start = null;
    let animationFrame;
    const duration = 1800; // Animation de 1.8 secondes

    const animate = (timestamp) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const p = Math.min(elapsed / duration, 1);
      
      // On utilise une courbe "ease-out" pour que ça ralentisse à la fin
      const easeOut = 1 - Math.pow(1 - p, 3);
      setProgress(easeOut);

      if (p < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
    };
  }, [route]);

  const { lineData, pointData } = useMemo(() => {
    if (!route) return { lineData: null, pointData: null };

    const allSegments = [];
    const pointFeatures = [];

    // Parse chaque section du trajet depuis Navitia
    route.forEach((sec) => {
      if (sec.geojson && sec.geojson.coordinates) {
        const isTransit = sec.type === 'public_transport';
        
        // On récupère la VRAIE couleur de la ligne (RATP/SNCF) fournie par l'API
        const color = (isTransit && sec.display_informations?.color)
          ? `#${sec.display_informations.color}`
          : '#9ca3af'; // Gris pour la marche
          
        const isDashed = !isTransit;

        // Normalise les coordonnées en cas d'imbrication (MultiLineString -> LineString)
        let coords = sec.geojson.coordinates;
        if (sec.geojson.type === 'MultiLineString') {
          coords = coords.flat();
        }

        // Ajoute des petits points colorés aux stations de départ/arrivée (Connexions)
        if (isTransit && coords.length > 0) {
          pointFeatures.push({
            type: 'Feature',
            properties: { color },
            geometry: { type: 'Point', coordinates: coords[0] }
          });
          pointFeatures.push({
            type: 'Feature',
            properties: { color },
            geometry: { type: 'Point', coordinates: coords[coords.length - 1] }
          });
        }

        allSegments.push({ color, isDashed, coords });
      }
    });

    const totalCoords = allSegments.reduce((acc, seg) => acc + seg.coords.length, 0);
    // Le nombre de coordonnées à afficher en fonction de la progression de l'animation
    let coordsToShow = Math.floor(totalCoords * progress);

    const lineFeatures = [];
    for (const seg of allSegments) {
      if (coordsToShow <= 0) break;
      
      const sliceEnd = Math.min(seg.coords.length, coordsToShow);
      if (sliceEnd > 1) { // Il faut au moins 2 points pour tracer une ligne
        const slicedCoords = seg.coords.slice(0, sliceEnd);
        lineFeatures.push({
          type: 'Feature',
          properties: {
            color: seg.color,
            isDashed: seg.isDashed ? 'true' : 'false',
          },
          geometry: {
            type: 'LineString',
            coordinates: slicedCoords,
          },
        });
      }
      coordsToShow -= sliceEnd;
    }

    return {
      lineData: { type: 'FeatureCollection', features: lineFeatures },
      pointData: { type: 'FeatureCollection', features: pointFeatures },
    };
  }, [route, progress]);

  if (!route || !lineData) return null;

  return (
    <>
      {/* Source et Calque pour tracer les lignes de l'itinéraire sur la carte */}
      <Source id="route-line-source" type="geojson" data={lineData}>
        
        {/* === EFFET NÉON : Lueur (Glow) externe très large et floue === */}
        <Layer
          id="route-transit-glow-outer"
          type="line"
          filter={['!=', 'isDashed', 'true']}
          paint={{
            'line-color': ['get', 'color'],
            'line-width': 24,
            'line-blur': 16,
            'line-opacity': 0.35,
          }}
          layout={{
            'line-join': 'round',
            'line-cap': 'round',
          }}
        />
        
        {/* === EFFET NÉON : Lueur intermédiaire plus condensée === */}
        <Layer
          id="route-transit-glow-inner"
          type="line"
          filter={['!=', 'isDashed', 'true']}
          paint={{
            'line-color': ['get', 'color'],
            'line-width': 12,
            'line-blur': 6,
            'line-opacity': 0.65,
          }}
          layout={{
            'line-join': 'round',
            'line-cap': 'round',
          }}
        />

        {/* === EFFET NÉON : Cœur de la ligne (brillant, couleur pure) === */}
        <Layer
          id="route-transit-core"
          type="line"
          filter={['!=', 'isDashed', 'true']}
          paint={{
            'line-color': ['get', 'color'],
            'line-width': 4.5,
            'line-opacity': 0.9,
          }}
          layout={{
            'line-join': 'round',
            'line-cap': 'round',
          }}
        />

        {/* === EFFET NÉON : Tube incandescent (centre très fin et blanc/lumineux) === */}
        <Layer
          id="route-transit-hot-center"
          type="line"
          filter={['!=', 'isDashed', 'true']}
          paint={{
            'line-color': '#FFFFFF',
            'line-width': 1.5,
            'line-opacity': 0.5,
          }}
          layout={{
            'line-join': 'round',
            'line-cap': 'round',
          }}
        />

        {/* --- Ligne pointillée fine pour le trajet réalisé à pied avec un mini glow --- */}
        <Layer
          id="route-walk-glow"
          type="line"
          filter={['==', 'isDashed', 'true']}
          paint={{
            'line-color': ['get', 'color'],
            'line-width': 8,
            'line-blur': 5,
            'line-opacity': 0.4,
          }}
          layout={{
            'line-join': 'round',
            'line-cap': 'round',
          }}
        />

        <Layer
          id="route-walk"
          type="line"
          filter={['==', 'isDashed', 'true']}
          paint={{
            'line-color': ['get', 'color'],
            'line-width': 3,
            'line-dasharray': [1, 2], // Motif de tirets (dash, gap)
          }}
          layout={{
            'line-join': 'round',
            'line-cap': 'round',
          }}
        />
      </Source>

      {/* Affiche les points de station (correspondances) une fois l'animation terminée */}
      {progress > 0.99 && pointData && (
        <Source id="route-points-source" type="geojson" data={pointData}>
          <Layer
            id="route-points-outline"
            type="circle"
            paint={{
              'circle-radius': 7,
              'circle-color': '#000',
            }}
          />
          <Layer
            id="route-points-inner"
            type="circle"
            paint={{
              'circle-radius': 5,
              'circle-color': '#fff',
            }}
          />
          <Layer
            id="route-points-core"
            type="circle"
            paint={{
              'circle-radius': 3,
              'circle-color': ['get', 'color'],
            }}
          />
        </Source>
      )}
    </>
  );
}