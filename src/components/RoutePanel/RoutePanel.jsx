import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useMapStore from '../../store/useMapStore';
import styles from './RoutePanel.module.css';

const MODE_COLORS = {
  walking: '#9ca3af',
  'public_transport': null, // use line color
  transfer: '#6b7280',
  waiting: '#374151',
  street_network: '#9ca3af',
  crow_fly: '#9ca3af',
};

const PHYSICAL_MODE_COLORS = {
  Metro:         '#FF6600',
  RapidTransit:  '#0069B4', // RER
  Bus:           '#5C9E31',
  Tramway:       '#9B59B6',
  Ferry:         '#16A085',
};

function formatDuration(sec) {
  const m = Math.floor(sec / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return `${h}h${rem.toString().padStart(2, '0')}`;
}

function formatDist(meters) {
  return meters >= 1000
    ? `${(meters / 1000).toFixed(1)} km`
    : `${meters} m`;
}

function formatTime(isoStr) {
  if (!isoStr) return '';
  // Navitia returns "20260319T173000" format
  const t = isoStr.replace(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})/, '$4:$5');
  return t;
}

function SectionRow({ section }) {
  const { type, duration, distance, from, to, display_informations, departure_date_time, arrival_date_time } = section;

  if (type === 'waiting') return null;

  if (type === 'walking' || type === 'street_network' || type === 'crow_fly') {
    return (
      <div className={styles.walkRow}>
        <div className={styles.walkIcon}>🚶</div>
        <div className={styles.walkInfo}>
          <span className={styles.walkDur}>{formatDuration(duration)}</span>
          {distance != null && <span className={styles.walkDist}>({formatDist(distance)})</span>}
        </div>
      </div>
    );
  }

  if (type === 'public_transport') {
    const pm = display_informations?.physical_mode ?? '';
    // On utilise la VRAIE couleur de la ligne renvoyée par l'API IDF Mobilités (ex: Violet '#4C3B78' pour la 4)
    const exactHex = display_informations?.color;
    const lineColor = exactHex ? `#${exactHex}` : (PHYSICAL_MODE_COLORS[pm.replace('Physical Mode: ', '')] ?? '#888');
    
    const lineCode = display_informations?.code ?? '';
    const lineName = display_informations?.name ?? '';
    const direction = display_informations?.direction ?? '';

    return (
      <div className={styles.transitRow}>
        <div className={styles.transitBadge} style={{ background: lineColor }}>
          {lineCode}
        </div>
        <div className={styles.transitInfo}>
          <div className={styles.transitLine}>{lineName || direction}</div>
          <div className={styles.transitTimes}>
            {formatTime(departure_date_time)} → {formatTime(arrival_date_time)}
          </div>
          {to?.name && (
            <div className={styles.exitAt}>
              Sortie : <strong>{to.name}</strong>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}

export default function RoutePanel() {
  const { route, routeLoading, clearRoute } = useMapStore();

  const totalDuration = route
    ? route.reduce((acc, s) => acc + (s.duration ?? 0), 0)
    : 0;

  return (
    <AnimatePresence>
      {(route || routeLoading) && (
        <motion.div
          key="routepanel"
          className={styles.panel}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 340, damping: 34 }}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          onDragEnd={(e, info) => {
            if (info.offset.y > 80) clearRoute();
          }}
        >
          <div className={styles.handle} />

          <button className={styles.closeBtn} onClick={clearRoute} aria-label="Fermer">✕</button>

          {routeLoading ? (
            <div className={styles.loading}>
              <span className={styles.spinner} />
              Calcul de l&apos;itinéraire…
            </div>
          ) : (
            <>
              <div className={styles.sections}>
                {route.map((section, i) => (
                  <SectionRow key={i} section={section} />
                ))}
              </div>
              <div className={styles.footer}>
                <span className={styles.totalLabel}>Durée totale</span>
                <span className={styles.totalDur}>{formatDuration(totalDuration)}</span>
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
