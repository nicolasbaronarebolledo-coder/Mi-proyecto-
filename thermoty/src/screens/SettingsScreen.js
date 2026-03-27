import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Switch, TouchableOpacity, TextInput,
} from 'react-native';
import { getSettings, saveSettings } from '../utils/storage';
import { getModeById } from '../constants/modes';
import { COLORS } from '../constants/colors';
import Header from '../components/Header';

export default function SettingsScreen({ navigation }) {
  const [settings, setSettings] = useState({
    alertEnabled: true,
    vibrationEnabled: true,
    customThreshold: null,
    selectedMode: 'normal',
  });
  const [thresholdInput, setThresholdInput] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadSettings();
    const unsub = navigation.addListener('focus', loadSettings);
    return unsub;
  }, [navigation]);

  const loadSettings = async () => {
    const s = await getSettings();
    setSettings(s);
    setThresholdInput(s.customThreshold ? String(s.customThreshold) : '');
  };

  const updateSetting = async (key, value) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    await saveSettings(updated);
    showSaved();
  };

  const saveCustomThreshold = async () => {
    const val = parseInt(thresholdInput, 10);
    if (!isNaN(val) && val >= 20 && val <= 120) {
      await updateSetting('customThreshold', val);
    } else {
      await updateSetting('customThreshold', null);
      setThresholdInput('');
    }
  };

  const showSaved = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const currentMode = getModeById(settings.selectedMode);
  const effectiveThreshold = settings.customThreshold || currentMode.threshold;

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Header subtitle="Configuración" />

        {saved && (
          <View style={styles.savedBanner}>
            <Text style={styles.savedText}>✅ Guardado</Text>
          </View>
        )}

        {/* Alerts Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔔 Alertas</Text>

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowLabel}>Alerta Sonora</Text>
              <Text style={styles.rowDesc}>Reproducir pitido cuando el ruido supere el umbral</Text>
            </View>
            <Switch
              value={settings.alertEnabled}
              onValueChange={(v) => updateSetting('alertEnabled', v)}
              trackColor={{ false: '#333', true: COLORS.accent + '66' }}
              thumbColor={settings.alertEnabled ? COLORS.accent : '#888'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowLabel}>Vibración</Text>
              <Text style={styles.rowDesc}>Vibrar cuando el ruido sea muy alto</Text>
            </View>
            <Switch
              value={settings.vibrationEnabled}
              onValueChange={(v) => updateSetting('vibrationEnabled', v)}
              trackColor={{ false: '#333', true: COLORS.accent + '66' }}
              thumbColor={settings.vibrationEnabled ? COLORS.accent : '#888'}
            />
          </View>
        </View>

        {/* Threshold Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎚️ Umbral de Alerta</Text>
          <Text style={styles.sectionDesc}>
            Modo actual: {currentMode.icon} {currentMode.name} — umbral por defecto: {currentMode.threshold} dB
          </Text>

          <View style={styles.thresholdRow}>
            <TextInput
              style={styles.input}
              value={thresholdInput}
              onChangeText={setThresholdInput}
              placeholder={`Defecto: ${currentMode.threshold} dB`}
              placeholderTextColor={COLORS.textDim}
              keyboardType="numeric"
              maxLength={3}
            />
            <TouchableOpacity style={styles.saveBtn} onPress={saveCustomThreshold}>
              <Text style={styles.saveBtnText}>Guardar</Text>
            </TouchableOpacity>
            {settings.customThreshold && (
              <TouchableOpacity
                style={styles.resetBtn}
                onPress={() => {
                  setThresholdInput('');
                  updateSetting('customThreshold', null);
                }}
              >
                <Text style={styles.resetBtnText}>Reset</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.thresholdInfo}>
            <Text style={styles.thresholdInfoText}>
              Umbral activo: <Text style={{ color: COLORS.accent, fontWeight: '700' }}>{effectiveThreshold} dB</Text>
            </Text>
          </View>

          {/* Quick presets */}
          <Text style={styles.presetsLabel}>Ajustes rápidos:</Text>
          <View style={styles.presetsRow}>
            {[40, 50, 60, 70, 80, 85].map(val => (
              <TouchableOpacity
                key={val}
                style={[
                  styles.preset,
                  effectiveThreshold === val && styles.presetActive,
                ]}
                onPress={() => {
                  setThresholdInput(String(val));
                  updateSetting('customThreshold', val);
                }}
              >
                <Text style={[
                  styles.presetText,
                  effectiveThreshold === val && styles.presetTextActive,
                ]}>
                  {val}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ️ Acerca de Thermoty</Text>
          <Text style={styles.infoText}>
            Thermoty es una aplicación educativa de medición de ruido ambiental.{'\n\n'}
            Desarrollada para el proyecto escolar de Grado 10-2.{'\n'}
            Presentado por: Nicolás Barona Rebolledo.{'\n\n'}
            Versión 1.0.0
          </Text>
        </View>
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
  savedBanner: {
    marginHorizontal: 16,
    backgroundColor: 'rgba(46,204,113,0.15)',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.green,
  },
  savedText: {
    color: COLORS.green,
    fontWeight: '700',
    fontSize: 13,
  },
  section: {
    marginHorizontal: 16,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  sectionDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowLeft: {
    flex: 1,
  },
  rowLabel: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  rowDesc: {
    fontSize: 11,
    color: COLORS.textDim,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  thresholdRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 10,
    padding: 12,
    color: COLORS.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  saveBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  saveBtnText: {
    color: COLORS.black,
    fontWeight: '700',
    fontSize: 13,
  },
  resetBtn: {
    backgroundColor: 'rgba(231,76,60,0.2)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.red,
  },
  resetBtnText: {
    color: COLORS.red,
    fontWeight: '600',
    fontSize: 12,
  },
  thresholdInfo: {
    backgroundColor: 'rgba(0,212,255,0.08)',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  thresholdInfoText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  presetsLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  preset: {
    backgroundColor: COLORS.card,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  presetActive: {
    backgroundColor: COLORS.accent + '22',
    borderColor: COLORS.accent,
  },
  presetText: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  presetTextActive: {
    color: COLORS.accent,
  },
  infoText: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 22,
  },
});
