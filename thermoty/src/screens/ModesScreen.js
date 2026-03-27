import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
} from 'react-native';
import { MODES } from '../constants/modes';
import { getSettings, saveSettings } from '../utils/storage';
import { COLORS } from '../constants/colors';
import Header from '../components/Header';

export default function ModesScreen({ navigation }) {
  const [selectedMode, setSelectedMode] = useState('normal');

  useEffect(() => {
    loadSettings();
    const unsub = navigation.addListener('focus', loadSettings);
    return unsub;
  }, [navigation]);

  const loadSettings = async () => {
    const s = await getSettings();
    setSelectedMode(s.selectedMode || 'normal');
  };

  const selectMode = async (modeId) => {
    setSelectedMode(modeId);
    const s = await getSettings();
    await saveSettings({ ...s, selectedMode: modeId, customThreshold: null });
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Header subtitle="Selecciona tu Modo" />

        <Text style={styles.intro}>
          Cada modo ajusta el umbral de alerta y la sensibilidad según el entorno.
        </Text>

        <View style={styles.grid}>
          {MODES.map((mode) => {
            const isActive = selectedMode === mode.id;
            return (
              <TouchableOpacity
                key={mode.id}
                style={[
                  styles.modeCard,
                  isActive && [styles.modeCardActive, { borderColor: mode.color }],
                ]}
                onPress={() => selectMode(mode.id)}
                activeOpacity={0.75}
              >
                <Text style={styles.modeIcon}>{mode.icon}</Text>
                <Text style={[styles.modeName, isActive && { color: mode.color }]}>
                  {mode.name}
                </Text>
                <Text style={styles.modeThreshold}>Umbral: {mode.threshold} dB</Text>
                <Text style={styles.modeDesc}>{mode.description}</Text>
                {isActive && (
                  <View style={[styles.activeBadge, { backgroundColor: mode.color + '22', borderColor: mode.color }]}>
                    <Text style={[styles.activeBadgeText, { color: mode.color }]}>ACTIVO</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Mode tip */}
        {(() => {
          const mode = MODES.find(m => m.id === selectedMode);
          if (!mode) return null;
          return (
            <View style={[styles.tipBox, { borderColor: mode.color + '44' }]}>
              <Text style={styles.tipTitle}>{mode.icon} {mode.name} activado</Text>
              <Text style={styles.tipText}>{mode.tip}</Text>
              <Text style={styles.tipThreshold}>
                Alerta cuando el ruido supere <Text style={{ color: mode.color, fontWeight: '700' }}>{mode.threshold} dB</Text>
              </Text>
            </View>
          );
        })()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgDefault,
  },
  scroll: {
    paddingTop: 50,
    paddingBottom: 30,
    gap: 16,
  },
  intro: {
    color: COLORS.textMuted,
    fontSize: 13,
    textAlign: 'center',
    marginHorizontal: 24,
    lineHeight: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    gap: 12,
    justifyContent: 'center',
  },
  modeCard: {
    width: '44%',
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: 4,
  },
  modeCardActive: {
    backgroundColor: COLORS.card,
  },
  modeIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  modeName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  modeThreshold: {
    fontSize: 11,
    color: COLORS.accent,
    fontWeight: '600',
  },
  modeDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 16,
    marginTop: 4,
  },
  activeBadge: {
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 6,
  },
  activeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  tipBox: {
    marginHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  tipText: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 20,
  },
  tipThreshold: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
});
