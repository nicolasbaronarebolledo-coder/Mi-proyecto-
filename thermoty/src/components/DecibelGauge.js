import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { COLORS, NOISE_COLOR } from '../constants/colors';

export default function DecibelGauge({ decibels }) {
  const barAnim = useRef(new Animated.Value(0)).current;
  const colorAnim = useRef(new Animated.Value(0)).current;

  const clampedDb = Math.max(0, Math.min(100, decibels));
  const percentage = clampedDb / 100;

  useEffect(() => {
    Animated.spring(barAnim, {
      toValue: percentage,
      tension: 80,
      friction: 8,
      useNativeDriver: false,
    }).start();
  }, [decibels]);

  const barColor = NOISE_COLOR(decibels);

  // Build gradient-like segments
  const segments = [
    { threshold: 0.5, color: COLORS.green },
    { threshold: 0.7, color: COLORS.yellow },
    { threshold: 1.0, color: COLORS.red },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>0 dB</Text>
        <Text style={[styles.dbValue, { color: barColor }]}>{decibels} dB</Text>
        <Text style={styles.label}>100 dB</Text>
      </View>

      <View style={styles.track}>
        {/* Segmented background */}
        <View style={[styles.segment, { flex: 0.5, backgroundColor: COLORS.greenDark, opacity: 0.4 }]} />
        <View style={[styles.segment, { flex: 0.2, backgroundColor: COLORS.yellowDark, opacity: 0.4 }]} />
        <View style={[styles.segment, { flex: 0.3, backgroundColor: COLORS.redDark, opacity: 0.4 }]} />

        {/* Active bar */}
        <Animated.View
          style={[
            styles.activeBar,
            {
              width: barAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
              backgroundColor: barColor,
              shadowColor: barColor,
            },
          ]}
        />

        {/* Tick marks */}
        {[25, 50, 70, 85].map(tick => (
          <View
            key={tick}
            style={[styles.tick, { left: `${tick}%` }]}
          />
        ))}
      </View>

      <View style={styles.tickLabels}>
        <Text style={styles.tickLabel}>25</Text>
        <Text style={styles.tickLabel}>50</Text>
        <Text style={styles.tickLabel}>70</Text>
        <Text style={styles.tickLabel}>85</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 16,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    color: COLORS.textDim,
    fontSize: 11,
  },
  dbValue: {
    fontSize: 32,
    fontWeight: '800',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  track: {
    height: 20,
    borderRadius: 10,
    backgroundColor: '#1A1A2E',
    overflow: 'hidden',
    flexDirection: 'row',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  segment: {
    height: '100%',
  },
  activeBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    borderRadius: 10,
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 4,
  },
  tick: {
    position: 'absolute',
    top: 0,
    width: 1,
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  tickLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 4,
    paddingHorizontal: '10%',
  },
  tickLabel: {
    color: COLORS.textDim,
    fontSize: 10,
  },
});
