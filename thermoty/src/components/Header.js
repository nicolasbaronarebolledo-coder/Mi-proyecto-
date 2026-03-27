import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';

export default function Header({ subtitle }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎵 Thermoty</Text>
      <Text style={styles.subtitle}>Presentado por Nicolás Barona — Grado 10-2</Text>
      {subtitle && <Text style={styles.mode}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.accent,
    letterSpacing: 2,
    textShadowColor: COLORS.accent,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  subtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
    letterSpacing: 0.5,
  },
  mode: {
    fontSize: 12,
    color: COLORS.accent,
    marginTop: 4,
    fontWeight: '600',
    letterSpacing: 1,
  },
});
