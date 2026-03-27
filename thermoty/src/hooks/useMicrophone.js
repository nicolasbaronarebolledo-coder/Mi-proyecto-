import { useState, useEffect, useRef, useCallback } from 'react';
import { Audio } from 'expo-av';

const SAMPLE_INTERVAL_MS = 250;
const SMOOTHING_WINDOW = 5;

// Convert dBFS (-160..0) to approximate ambient dB (0..100+)
const dbfsToDecibels = (dbfs) => {
  if (dbfs === null || dbfs === undefined || dbfs === -Infinity) return 0;
  // dBFS is negative; -160 = silence, 0 = max
  const normalized = Math.max(0, 100 + dbfs); // shift: -100 dBFS → 0 dB display
  return Math.min(120, normalized);
};

export const useMicrophone = () => {
  const [decibels, setDecibels] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [hasPermission, setHasPermission] = useState(null);
  const [error, setError] = useState(null);

  const recordingRef = useRef(null);
  const intervalRef = useRef(null);
  const windowRef = useRef([]);
  const mountedRef = useRef(true);

  const requestPermission = useCallback(async () => {
    const { status } = await Audio.requestPermissionsAsync();
    setHasPermission(status === 'granted');
    return status === 'granted';
  }, []);

  const startRecording = useCallback(async () => {
    try {
      const granted = await requestPermission();
      if (!granted) {
        setError('Permiso de micrófono denegado');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        staysActiveInBackground: false,
      });

      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync({
        ...Audio.RecordingOptionsPresets.HIGH_QUALITY,
        isMeteringEnabled: true,
      });
      await recording.startAsync();
      recordingRef.current = recording;
      setIsRecording(true);
      setError(null);

      intervalRef.current = setInterval(async () => {
        if (!mountedRef.current || !recordingRef.current) return;
        try {
          const status = await recordingRef.current.getStatusAsync();
          if (status.isRecording && status.metering !== undefined) {
            const db = dbfsToDecibels(status.metering);
            windowRef.current.push(db);
            if (windowRef.current.length > SMOOTHING_WINDOW) {
              windowRef.current.shift();
            }
            const avg = windowRef.current.reduce((a, b) => a + b, 0) / windowRef.current.length;
            if (mountedRef.current) setDecibels(Math.round(avg));
          }
        } catch (e) {}
      }, SAMPLE_INTERVAL_MS);
    } catch (e) {
      setError('Error al iniciar el micrófono: ' + e.message);
      setIsRecording(false);
    }
  }, [requestPermission]);

  const stopRecording = useCallback(async () => {
    clearInterval(intervalRef.current);
    if (recordingRef.current) {
      try {
        await recordingRef.current.stopAndUnloadAsync();
      } catch (e) {}
      recordingRef.current = null;
    }
    if (mountedRef.current) {
      setIsRecording(false);
      setDecibels(0);
      windowRef.current = [];
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    startRecording();
    return () => {
      mountedRef.current = false;
      clearInterval(intervalRef.current);
      if (recordingRef.current) {
        recordingRef.current.stopAndUnloadAsync().catch(() => {});
        recordingRef.current = null;
      }
    };
  }, []);

  return { decibels, isRecording, hasPermission, error, startRecording, stopRecording };
};
