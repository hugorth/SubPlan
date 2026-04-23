import React from 'react';
import { TIME_BANDS } from '../../hooks/useNavitia';
import styles from './Legend.module.css';

export default function Legend() {
  return (
    <div className={styles.legend}>
      <div className={styles.title}>Durée du trajet (hh:mm)</div>
      <div className={styles.bar} />
      <div className={styles.labels}>
        <span>0:00</span>
        <span>0:30</span>
        <span>1:00</span>
      </div>
    </div>
  );
}
