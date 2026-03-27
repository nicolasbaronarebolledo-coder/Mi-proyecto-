import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, NOISE_COLOR } from '../constants/colors';
import { classifyNoise } from '../utils/noiseClassifier';

export default function NoiseBadge({ decibels, modeName }) {
  const info = classifyNoise(decibels);
  const color = NOISE_COLOR(decibels);

  return (
    <View style={[styles.container, { borderColor: color }]}>
      <Text style={styles.icon}>{info.icon}</Text>
      <View style={styles.textGroup}>
        <Text style={[styles.label, { color }]}>{info.label}</Text>
        <Text style={styles.recommendation}>{info.recommendation}</Text>
        {modeName && (
          <Text style={styles.mode}>Modo activo: {modeName}</Text>
        )}
      </View>
      {!info.isSafe && (
        <View style={styles.warningBadge}>
          <Text style={styles.warningText}>⚠️</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginHorizontal: 16,
    gap: 12,
  },
  icon: {
    fontSize: 28,
  },
  textGroup: {
    flex: 1,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
  },
  recommendation: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
    lineHeight: 16,
  },
  mode: {
    fontSize: 11,
    color: COLORS.accent,
    marginTop: 4,
    fontWeight: '600',
  },
  warningBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(231,76,60,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  warningText: {
    fontSize: 16,
  },
});
