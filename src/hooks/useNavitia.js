import { useEffect, useRef } from 'react';
import axios from 'axios';
import useMapStore from '../store/useMapStore';

const NAVITIA_BASE = 'https://prim.iledefrance-mobilites.fr/marketplace/v2/navitia';
// Free Navitia token — sign up at navitia.io (free, no credit card)
const TOKEN = import.meta.env.VITE_NAVITIA_TOKEN;

// Time bands in seconds → label
export const TIME_BANDS = [
  { duration: 600,  label: '10 min',  color: '#6a0dad' },
  { duration: 1200, label: '20 min',  color: '#9b27af' },
  { duration: 1800, label: '30 min',  color: '#c2185b' },
  { duration: 2400, label: '40 min',  color: '#e65100' },
  { duration: 3000, label: '50 min',  color: '#f9a825' },
  { duration: 3600, label: '60 min',  color: '#76ff03' },
];

function buildForbiddenUris(filters) {
  const forbidden = [];
  const { agencies, modes } = filters;
  if (!agencies.ratp)   forbidden.push('network:OIF:101'); // RATP
  if (!agencies.sncf)   forbidden.push('network:OIF:102'); // SNCF Transilien
  if (!modes.metro)     forbidden.push('physical_mode:Metro');
  if (!modes.bus)       forbidden.push('physical_mode:Bus');
  if (!modes.rer)       forbidden.push('physical_mode:RapidTransit');
  if (!modes.tram)      forbidden.push('physical_mode:Tramway');
  if (!modes.ferry)     forbidden.push('physical_mode:Ferry');
  return forbidden;
}

export function useNavitiaIsochrones() {
  const { origin, filters, setIsochrones, setIsochroneLoading } = useMapStore();
  const abortRef = useRef(null);

  useEffect(() => {
    if (!origin) return;

    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setIsochroneLoading(true);

    const fetchAll = async () => {
      try {
        const forbidden = buildForbiddenUris(filters);
        const results = await Promise.all(
          TIME_BANDS.map(({ duration }) =>
            axios.get(`${NAVITIA_BASE}/isochrones`, {
              headers: { apikey: TOKEN },
              params: {
                from: `${origin.lng};${origin.lat}`,
                max_duration: duration,
                min_duration: 0,
                boundary_duration: duration,
                ...(forbidden.length > 0
                  ? { forbidden_uris: forbidden.join(',') }
                  : {}),
              },
              signal: abortRef.current.signal,
            })
          )
        );

        // Build a GeoJSON FeatureCollection from all bands
        const features = results.flatMap((res, i) => {
          const geojson = res.data?.isochrones?.[0]?.geojson;
          if (!geojson) return [];
          return geojson.features
            ? geojson.features.map((f) => ({
                ...f,
                properties: { ...f.properties, bandIndex: i, duration: TIME_BANDS[i].duration },
              }))
            : [{ type: 'Feature', geometry: geojson, properties: { bandIndex: i, duration: TIME_BANDS[i].duration } }];
        });

        setIsochrones({ type: 'FeatureCollection', features });
      } catch (err) {
        if (err.name !== 'CanceledError' && err.name !== 'AbortError') {
          console.error('Navitia isochrone error:', err);
          if (err.response && err.response.status === 401) {
            alert("Erreur d'authentification Navitia (isochrones). Vérifiez VITE_NAVITIA_TOKEN dans .env");
          }
        }
      } finally {
        setIsochroneLoading(false);
      }
    };

    fetchAll();
    return () => abortRef.current?.abort();
  }, [origin, filters]);
}

export async function fetchRoute(origin, destination) {
  const res = await axios.get(`${NAVITIA_BASE}/journeys`, {
    headers: { apikey: TOKEN },
    params: {
      from: `${origin.lng};${origin.lat}`,
      to: `${destination.lng};${destination.lat}`,
      datetime: new Date().toISOString().replace(/[-:]/g, '').split('.')[0],
      count: 1,
    },
  });
  return res.data?.journeys?.[0] ?? null;
}
