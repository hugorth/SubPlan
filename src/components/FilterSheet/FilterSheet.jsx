import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useMapStore from '../../store/useMapStore';
import styles from './FilterSheet.module.css';

const AGENCIES = [
  { key: 'ratp', label: 'RATP', color: '#009AA6' },
  { key: 'sncf', label: 'SNCF Transilien', color: '#8C0F3A' },
  { key: 'optile', label: 'OPTILE (Bus)', color: '#5C9E31' },
];

const MODES = [
  { key: 'metro',  label: 'Métro',           color: '#FF6600', icon: 'M' },
  { key: 'rer',    label: 'RER',             color: '#0069B4', icon: 'R' },
  { key: 'bus',    label: 'Bus',             color: '#5C9E31', icon: 'B' },
  { key: 'tram',   label: 'Tramway',         color: '#9B59B6', icon: 'T' },
  { key: 'ferry',  label: 'Navette fluviale',color: '#16A085', icon: 'F' },
];

export default function FilterSheet() {
  const [open, setOpen] = useState(false);
  const { filters, toggleAgency, toggleMode } = useMapStore();

  return (
    <>
      {/* Pull handle pill */}
      <button className={styles.handle} onClick={() => setOpen((v) => !v)} aria-label="Filtres">
        <span className={styles.pill} />
        <span className={styles.handleLabel}>Filtres &amp; Agences</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className={styles.arrow}
        >
          ▲
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="sheet"
            className={styles.sheet}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          >
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Agences</h3>
              {AGENCIES.map(({ key, label, color }) => (
                <label key={key} className={styles.row}>
                  <span className={styles.dot} style={{ background: color }} />
                  <span className={styles.label}>{label}</span>
                  <input
                    type="checkbox"
                    checked={filters.agencies[key]}
                    onChange={() => toggleAgency(key)}
                    className={styles.checkbox}
                  />
                </label>
              ))}
            </section>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Modes</h3>
              {MODES.map(({ key, label, color, icon }) => (
                <label key={key} className={styles.row}>
                  <span className={styles.badge} style={{ background: color }}>
                    {icon}
                  </span>
                  <span className={styles.label}>{label}</span>
                  <input
                    type="checkbox"
                    checked={filters.modes[key]}
                    onChange={() => toggleMode(key)}
                    className={styles.checkbox}
                  />
                </label>
              ))}
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
