import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Animated, TouchableOpacity, StatusBar,
} from 'react-native';
import { useMicrophone } from '../hooks/useMicrophone';
import { useNoiseHistory } from '../hooks/useNoiseHistory';
import { handleNoiseAlert, initAudio } from '../utils/alertManager';
import { getSettings } from '../utils/storage';
import { getModeById } from '../constants/modes';
import { COLORS, NOISE_BG } from '../constants/colors';
import Header from '../components/Header';
import TrafficLight from '../components/TrafficLight';
import SoundWaves from '../components/SoundWaves';
import DecibelGauge from '../components/DecibelGauge';
import NoiseBadge from '../components/NoiseBadge';

export default function HomeScreen({ navigation }) {
  const { decibels, isRecording, hasPermission, error } = useMicrophone();
  const [settings, setSettings] = useState({
    alertEnabled: true,
    vibrationEnabled: true,
    selectedMode: 'normal',
    customThreshold: null,
  });
  const [isAlerting, setIsAlerting] = useState(false);
  const bgAnim = useRef(new Animated.Value(0)).current;
  const prevLevelRef = useRef('green');

  const currentMode = getModeById(settings.selectedMode);
  const threshold = settings.customThreshold || currentMode.threshold;

  const { todayReadings } = useNoiseHistory(decibels, settings.selectedMode);

  // Load settings whenever screen is focused
  useEffect(() => {
    initAudio();
    loadSettings();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadSettings);
    return unsubscribe;
  }, [navigation]);

  const loadSettings = async () => {
    const s = await getSettings();
    setSettings(s);
  };

  // Background color animation based on noise level
  useEffect(() => {
    const level = decibels >= 70 ? 2 : decibels >= 50 ? 1 : 0;
    const prevLevel = prevLevelRef.current === 'red' ? 2 : prevLevelRef.current === 'yellow' ? 1 : 0;
    if (level !== prevLevel) {
      Animated.timing(bgAnim, {
        toValue: level,
        duration: 600,
        useNativeDriver: false,
      }).start();
      prevLevelRef.current = level === 2 ? 'red' : level === 1 ? 'yellow' : 'green';
    }
  }, [decibels]);

  // Handle alerts
  useEffect(() => {
    const alerting = decibels >= threshold;
    setIsAlerting(alerting);
    if (alerting) {
      handleNoiseAlert({
        db: decibels,
        threshold,
        alertEnabled: settings.alertEnabled,
        vibrationEnabled: settings.vibrationEnabled,
      });
    }
  }, [decibels, threshold, settings.alertEnabled, settings.vibrationEnabled]);

  const bgColor = bgAnim.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [COLORS.bgGreen, COLORS.bgYellow, COLORS.bgRed],
  });

  const todayStats = todayReadings.length > 0 ? {
    avg: Math.round(todayReadings.reduce((a, b) => a + b.db, 0) / todayReadings.length),
    max: Math.max(...todayReadings.map(r => r.db)),
    count: todayReadings.length,
  } : null;

  if (hasPermission === false) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionIcon}>🎙️</Text>
        <Text style={styles.permissionTitle}>Permiso de Micrófono Requerido</Text>
        <Text style={styles.permissionText}>
          Thermoty necesita acceso al micrófono para medir los decibeles.{'\n'}
          Por favor, permite el acceso en la configuración del dispositivo.
        </Text>
      </View>
    );
  }

  return (
    <Animated.View style={[styles.root, { backgroundColor: bgColor }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Header subtitle={`Modo: ${currentMode.icon} ${currentMode.name}`} />

        {/* Sound Waves */}
        <View style={styles.wavesContainer}>
          <SoundWaves decibels={decibels} />
        </View>

        {/* Traffic Light */}
        <View style={styles.lightContainer}>
          <TrafficLight
            decibels={decibels}
            threshold={threshold}
            isAlerting={isAlerting}
          />
        </View>

        {/* dB Gauge */}
        <View style={styles.gaugeContainer}>
          <DecibelGauge decibels={decibels} />
        </View>

        {/* Noise Badge */}
        <NoiseBadge decibels={decibels} modeName={currentMode.name} />

        {/* Alert Banner */}
        {isAlerting && (
          <View style={styles.alertBanner}>
            <Text style={styles.alertText}>
              🚨 ALERTA: Ruido supera {threshold} dB
            </Text>
          </View>
        )}

        {/* Quick Stats */}
        {todayStats && (
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{todayStats.avg}</Text>
              <Text style={styles.statLabel}>Prom. Hoy</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: COLORS.red }]}>{todayStats.max}</Text>
              <Text style={styles.statLabel}>Máx. Hoy</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{todayStats.count}</Text>
              <Text style={styles.statLabel}>Lecturas</Text>
            </View>
          </View>
        )}

        {/* Recording status */}
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: isRecording ? COLORS.green : COLORS.red }]} />
          <Text style={styles.statusText}>
            {isRecording ? 'Midiendo en tiempo real' : error || 'Iniciando micrófono...'}
          </Text>
        </View>

        {/* Mode tip */}
        <View style={styles.tipContainer}>
          <Text style={styles.tipText}>💡 {currentMode.tip}</Text>
        </View>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    paddingTop: 50,
    paddingBottom: 30,
    gap: 16,
  },
  wavesContainer: {
    alignItems: 'center',
    marginHorizontal: 16,
  },
  lightContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  gaugeContainer: {
    paddingHorizontal: 8,
  },
  alertBanner: {
    marginHorizontal: 16,
    backgroundColor: 'rgba(231,76,60,0.25)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.red,
    padding: 12,
    alignItems: 'center',
  },
  alertText: {
    color: COLORS.red,
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.accent,
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  tipContainer: {
    marginHorizontal: 16,
    backgroundColor: 'rgba(0,212,255,0.08)',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(0,212,255,0.2)',
  },
  tipText: {
    color: COLORS.accent,
    fontSize: 12,
    textAlign: 'center',
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: COLORS.bgDefault,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  permissionIcon: {
    fontSize: 60,
    marginBottom: 16,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
});
