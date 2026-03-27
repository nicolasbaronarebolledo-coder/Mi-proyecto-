import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Animated,
} from 'react-native';
import { getGameData, saveGameData } from '../utils/storage';
import { COLORS } from '../constants/colors';
import Header from '../components/Header';

const CHALLENGES = [
  {
    id: 'silence_1min',
    name: 'Reto Silencio 1 min',
    icon: '🤫',
    description: 'Mantén el ruido por debajo de 45 dB durante 60 segundos',
    threshold: 45,
    duration: 60,
    points: 100,
    color: COLORS.green,
  },
  {
    id: 'library_5min',
    name: 'Modo Biblioteca',
    icon: '📚',
    description: 'Silencio total durante 5 minutos (< 45 dB)',
    threshold: 45,
    duration: 300,
    points: 500,
    color: '#9B59B6',
  },
  {
    id: 'quiet_30sec',
    name: 'Reto Rápido',
    icon: '⚡',
    description: 'Ambiente tranquilo por 30 segundos (< 50 dB)',
    threshold: 50,
    duration: 30,
    points: 50,
    color: COLORS.accent,
  },
  {
    id: 'super_silence',
    name: 'Super Silencio',
    icon: '🏆',
    description: 'Silencio absoluto 3 minutos (< 35 dB)',
    threshold: 35,
    duration: 180,
    points: 300,
    color: COLORS.yellow,
  },
];

export default function GameScreen({ currentDecibels = 0 }) {
  const [gameData, setGameData] = useState({ points: 0, completedChallenges: [], sessions: [] });
  const [activeChallenge, setActiveChallenge] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [challengeFailed, setChallengeFailed] = useState(false);
  const [challengeWon, setChallengeWon] = useState(false);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);
  const decibelRef = useRef(currentDecibels);

  useEffect(() => { decibelRef.current = currentDecibels; }, [currentDecibels]);

  useEffect(() => {
    loadGame();
  }, []);

  const loadGame = async () => {
    const data = await getGameData();
    setGameData(data);
  };

  const startChallenge = useCallback((challenge) => {
    setActiveChallenge(challenge);
    setTimeLeft(challenge.duration);
    setChallengeFailed(false);
    setChallengeWon(false);
    progressAnim.setValue(0);

    Animated.timing(progressAnim, {
      toValue: 1,
      duration: challenge.duration * 1000,
      useNativeDriver: false,
    }).start();

    timerRef.current = setInterval(async () => {
      const db = decibelRef.current;
      if (db > challenge.threshold) {
        clearInterval(timerRef.current);
        setChallengeFailed(true);
        setActiveChallenge(null);
        progressAnim.stopAnimation();
        return;
      }

      setTimeLeft(prev => {
        const next = prev - 1;
        if (next <= 0) {
          clearInterval(timerRef.current);
          completeChallengeSuccess(challenge);
          return 0;
        }
        return next;
      });
    }, 1000);
  }, []);

  const completeChallengeSuccess = async (challenge) => {
    setChallengeWon(true);
    setActiveChallenge(null);

    const data = await getGameData();
    const newPoints = data.points + challenge.points;
    const updated = {
      ...data,
      points: newPoints,
      completedChallenges: [...data.completedChallenges, {
        id: challenge.id,
        time: Date.now(),
        points: challenge.points,
      }],
    };
    await saveGameData(updated);
    setGameData(updated);
  };

  const cancelChallenge = () => {
    clearInterval(timerRef.current);
    setActiveChallenge(null);
    progressAnim.stopAnimation();
  };

  const completionsForChallenge = (id) => {
    return gameData.completedChallenges.filter(c => c.id === id).length;
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Header subtitle="Retos de Silencio" />

        {/* Points Display */}
        <View style={styles.pointsCard}>
          <Text style={styles.pointsLabel}>Tus Puntos</Text>
          <Text style={styles.pointsValue}>{gameData.points} pts</Text>
          <Text style={styles.pointsSub}>
            {gameData.completedChallenges.length} retos completados
          </Text>
        </View>

        {/* Active Challenge */}
        {activeChallenge && (
          <View style={[styles.activeCard, { borderColor: activeChallenge.color }]}>
            <Text style={styles.activeIcon}>{activeChallenge.icon}</Text>
            <Text style={[styles.activeName, { color: activeChallenge.color }]}>
              {activeChallenge.name}
            </Text>
            <Text style={styles.activeTimer}>{timeLeft}s restantes</Text>
            <View style={styles.progressTrack}>
              <Animated.View
                style={[
                  styles.progressBar,
                  {
                    width: progressAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', '100%'],
                    }),
                    backgroundColor: activeChallenge.color,
                  },
                ]}
              />
            </View>
            <Text style={styles.activeTip}>
              Mantén el ruido por debajo de {activeChallenge.threshold} dB
            </Text>
            <TouchableOpacity style={styles.cancelBtn} onPress={cancelChallenge}>
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Result messages */}
        {challengeWon && !activeChallenge && (
          <View style={styles.winCard}>
            <Text style={styles.winIcon}>🏆</Text>
            <Text style={styles.winText}>¡Reto completado! Puntos añadidos.</Text>
          </View>
        )}
        {challengeFailed && !activeChallenge && (
          <View style={styles.failCard}>
            <Text style={styles.failIcon}>❌</Text>
            <Text style={styles.failText}>Ruido demasiado alto. ¡Inténtalo de nuevo!</Text>
          </View>
        )}

        {/* Challenge List */}
        {!activeChallenge && (
          <View style={styles.challengeList}>
            <Text style={styles.listTitle}>Retos Disponibles</Text>
            {CHALLENGES.map((challenge) => {
              const completions = completionsForChallenge(challenge.id);
              return (
                <TouchableOpacity
                  key={challenge.id}
                  style={[styles.challengeCard, { borderLeftColor: challenge.color }]}
                  onPress={() => startChallenge(challenge)}
                  activeOpacity={0.75}
                >
                  <View style={styles.challengeLeft}>
                    <Text style={styles.challengeIcon}>{challenge.icon}</Text>
                    <View>
                      <Text style={[styles.challengeName, { color: challenge.color }]}>
                        {challenge.name}
                      </Text>
                      <Text style={styles.challengeDesc}>{challenge.description}</Text>
                      <Text style={styles.challengeDuration}>
                        ⏱ {challenge.duration}s  |  +{challenge.points} pts
                        {completions > 0 && <Text style={styles.completions}>  ✓ {completions}x</Text>}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.startBtn, { backgroundColor: challenge.color + '22', borderColor: challenge.color }]}>
                    <Text style={[styles.startBtnText, { color: challenge.color }]}>▶</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Leaderboard / History */}
        {gameData.completedChallenges.length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.listTitle}>Últimas victorias</Text>
            {[...gameData.completedChallenges].reverse().slice(0, 5).map((c, i) => {
              const ch = CHALLENGES.find(ch => ch.id === c.id);
              const d = new Date(c.time);
              return (
                <View key={i} style={styles.historyRow}>
                  <Text style={styles.historyIcon}>{ch?.icon || '🏅'}</Text>
                  <Text style={styles.historyName}>{ch?.name || c.id}</Text>
                  <Text style={styles.historyTime}>
                    {String(d.getHours()).padStart(2, '0')}:{String(d.getMinutes()).padStart(2, '0')}
                  </Text>
                  <Text style={styles.historyPoints}>+{c.points} pts</Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bgDefault },
  scroll: { paddingTop: 50, paddingBottom: 30, gap: 16 },
  pointsCard: {
    marginHorizontal: 16,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.accent + '44',
  },
  pointsLabel: { color: COLORS.textMuted, fontSize: 12, fontWeight: '600', letterSpacing: 1 },
  pointsValue: { fontSize: 48, fontWeight: '800', color: COLORS.accent, marginVertical: 4 },
  pointsSub: { color: COLORS.textDim, fontSize: 12 },
  activeCard: {
    marginHorizontal: 16,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    gap: 10,
  },
  activeIcon: { fontSize: 40 },
  activeName: { fontSize: 18, fontWeight: '700' },
  activeTimer: { fontSize: 36, fontWeight: '800', color: COLORS.text },
  progressTrack: {
    width: '100%',
    height: 12,
    backgroundColor: '#222',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBar: { height: '100%', borderRadius: 6 },
  activeTip: { color: COLORS.textMuted, fontSize: 12, textAlign: 'center' },
  cancelBtn: {
    backgroundColor: 'rgba(231,76,60,0.15)',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.red,
  },
  cancelBtnText: { color: COLORS.red, fontWeight: '700', fontSize: 13 },
  winCard: {
    marginHorizontal: 16,
    backgroundColor: 'rgba(46,204,113,0.12)',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.green,
  },
  winIcon: { fontSize: 24 },
  winText: { color: COLORS.green, fontWeight: '700', flex: 1 },
  failCard: {
    marginHorizontal: 16,
    backgroundColor: 'rgba(231,76,60,0.12)',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.red,
  },
  failIcon: { fontSize: 24 },
  failText: { color: COLORS.red, fontWeight: '600', flex: 1 },
  challengeList: { paddingHorizontal: 16, gap: 10 },
  listTitle: { color: COLORS.text, fontSize: 15, fontWeight: '700', marginBottom: 4 },
  challengeCard: {
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  challengeLeft: { flex: 1, flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  challengeIcon: { fontSize: 28, marginTop: 2 },
  challengeName: { fontSize: 14, fontWeight: '700' },
  challengeDesc: { fontSize: 11, color: COLORS.textMuted, marginTop: 2, lineHeight: 16 },
  challengeDuration: { fontSize: 11, color: COLORS.textDim, marginTop: 4 },
  completions: { color: COLORS.green },
  startBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  startBtnText: { fontSize: 14, fontWeight: '700' },
  historySection: { paddingHorizontal: 16, gap: 8 },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 10,
    padding: 10,
    gap: 10,
  },
  historyIcon: { fontSize: 18 },
  historyName: { flex: 1, color: COLORS.text, fontSize: 13 },
  historyTime: { color: COLORS.textDim, fontSize: 11 },
  historyPoints: { color: COLORS.accent, fontWeight: '700', fontSize: 13 },
});
