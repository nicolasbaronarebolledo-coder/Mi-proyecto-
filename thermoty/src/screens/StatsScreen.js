import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions,
} from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { getTodayReadings } from '../utils/storage';
import { getHourlyStats, getDayStats } from '../utils/noiseClassifier';
import { COLORS } from '../constants/colors';
import Header from '../components/Header';

const SCREEN_WIDTH = Dimensions.get('window').width;

export default function StatsScreen({ navigation }) {
  const [readings, setReadings] = useState([]);
  const [hourlyData, setHourlyData] = useState([]);
  const [dayStats, setDayStats] = useState(null);
  const [activeTab, setActiveTab] = useState('chart');

  const loadData = useCallback(async () => {
    const r = await getTodayReadings();
    setReadings(r);
    setHourlyData(getHourlyStats(r));
    setDayStats(getDayStats(r));
  }, []);

  useEffect(() => {
    loadData();
    const unsub = navigation.addListener('focus', loadData);
    return unsub;
  }, [navigation, loadData]);

  const activeHours = hourlyData.filter(h => h.count > 0);
  const chartLabels = activeHours.length > 0
    ? activeHours.map(h => `${h.hour}h`)
    : ['--'];
  const chartData = activeHours.length > 0
    ? activeHours.map(h => h.avg)
    : [0];

  const exceedReadings = readings.filter(r => r.db >= 70).slice(-20);

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Header subtitle="Estadísticas del Día" />

        {/* Day Summary Cards */}
        {dayStats ? (
          <View style={styles.cardsRow}>
            {[
              { label: 'Promedio', value: `${dayStats.avg} dB`, color: COLORS.accent },
              { label: 'Máximo', value: `${dayStats.max} dB`, color: COLORS.red },
              { label: 'Alertas', value: dayStats.exceedances, color: COLORS.yellow },
              { label: 'Lecturas', value: dayStats.total, color: COLORS.green },
            ].map((card) => (
              <View key={card.label} style={styles.card}>
                <Text style={[styles.cardValue, { color: card.color }]}>{card.value}</Text>
                <Text style={styles.cardLabel}>{card.label}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📊</Text>
            <Text style={styles.emptyText}>Sin datos por ahora.{'\n'}Inicia la medición en la pantalla principal.</Text>
          </View>
        )}

        {/* Tab Selector */}
        <View style={styles.tabRow}>
          {['chart', 'history'].map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'chart' ? '📈 Gráfica por Horas' : '📋 Historial de Alertas'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === 'chart' && activeHours.length > 0 && (
          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Promedio de dB por hora (hoy)</Text>
            <LineChart
              data={{
                labels: chartLabels.slice(-8),
                datasets: [{ data: chartData.slice(-8), strokeWidth: 2 }],
              }}
              width={SCREEN_WIDTH - 32}
              height={200}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
              withDots
              withInnerLines
              withOuterLines={false}
              fromZero
            />

            {/* Hour bars */}
            <Text style={[styles.chartTitle, { marginTop: 16 }]}>Máximo por hora</Text>
            <BarChart
              data={{
                labels: activeHours.slice(-6).map(h => `${h.hour}h`),
                datasets: [{ data: activeHours.slice(-6).map(h => h.max) }],
              }}
              width={SCREEN_WIDTH - 32}
              height={180}
              chartConfig={{ ...chartConfig, color: (opacity = 1) => `rgba(231,76,60,${opacity})` }}
              style={styles.chart}
              fromZero
            />
          </View>
        )}

        {activeTab === 'chart' && activeHours.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📈</Text>
            <Text style={styles.emptyText}>La gráfica aparecerá cuando haya datos suficientes.</Text>
          </View>
        )}

        {activeTab === 'history' && (
          <View style={styles.historyContainer}>
            <Text style={styles.sectionTitle}>
              Últimos momentos con ruido alto ({exceedReadings.length})
            </Text>
            {exceedReadings.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>🎉</Text>
                <Text style={styles.emptyText}>Sin alertas registradas hoy.</Text>
              </View>
            ) : (
              exceedReadings.reverse().map((r, i) => {
                const d = new Date(r.time);
                const timeStr = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
                const dbColor = r.db >= 85 ? COLORS.red : r.db >= 70 ? COLORS.yellow : COLORS.green;
                return (
                  <View key={i} style={styles.historyRow}>
                    <Text style={styles.historyTime}>{timeStr}</Text>
                    <View style={[styles.dbChip, { backgroundColor: dbColor + '22', borderColor: dbColor }]}>
                      <Text style={[styles.dbChipText, { color: dbColor }]}>{r.db} dB</Text>
                    </View>
                    <Text style={styles.historyMode}>{r.mode}</Text>
                  </View>
                );
              })
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const chartConfig = {
  backgroundGradientFrom: '#0F3460',
  backgroundGradientTo: '#16213E',
  color: (opacity = 1) => `rgba(0, 212, 255, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(200, 220, 255, ${opacity})`,
  strokeWidth: 2,
  barPercentage: 0.7,
  propsForDots: {
    r: '4',
    strokeWidth: '2',
    stroke: '#00D4FF',
  },
};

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
  cardsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    gap: 8,
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  cardValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  cardLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    padding: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: COLORS.card,
  },
  tabText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  tabTextActive: {
    color: COLORS.accent,
  },
  chartContainer: {
    paddingHorizontal: 16,
    gap: 4,
  },
  chart: {
    borderRadius: 12,
    marginTop: 8,
  },
  chartTitle: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  historyContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 10,
    padding: 12,
    gap: 10,
  },
  historyTime: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontFamily: 'monospace',
    width: 80,
  },
  dbChip: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  dbChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  historyMode: {
    color: COLORS.textDim,
    fontSize: 11,
    flex: 1,
    textAlign: 'right',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },
});
