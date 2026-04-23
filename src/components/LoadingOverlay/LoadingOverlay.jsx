import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useMapStore from '../../store/useMapStore';
import styles from './LoadingOverlay.module.css';

export default function LoadingOverlay() {
  const { isochroneLoading } = useMapStore();

  return (
    <AnimatePresence>
      {isochroneLoading && (
        <motion.div
          className={styles.overlay}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className={styles.pill}>
            <span className={styles.spinner} />
            Calcul des isochrones…
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
