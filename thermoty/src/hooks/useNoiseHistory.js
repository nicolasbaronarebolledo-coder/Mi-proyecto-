import { useState, useEffect, useRef, useCallback } from 'react';
import { saveNoiseReading, getTodayReadings } from '../utils/storage';

const SAVE_INTERVAL_MS = 10000; // save every 10 seconds

export const useNoiseHistory = (decibels, mode = 'normal') => {
  const [todayReadings, setTodayReadings] = useState([]);
  const intervalRef = useRef(null);
  const decibelRef = useRef(decibels);
  const modeRef = useRef(mode);

  useEffect(() => { decibelRef.current = decibels; }, [decibels]);
  useEffect(() => { modeRef.current = mode; }, [mode]);

  const loadTodayReadings = useCallback(async () => {
    const readings = await getTodayReadings();
    setTodayReadings(readings);
  }, []);

  useEffect(() => {
    loadTodayReadings();

    intervalRef.current = setInterval(async () => {
      if (decibelRef.current > 0) {
        await saveNoiseReading(decibelRef.current, modeRef.current);
        const updated = await getTodayReadings();
        setTodayReadings(updated);
      }
    }, SAVE_INTERVAL_MS);

    return () => clearInterval(intervalRef.current);
  }, [loadTodayReadings]);

  return { todayReadings, refreshReadings: loadTodayReadings };
};
