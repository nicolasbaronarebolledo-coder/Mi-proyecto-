import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';

export default function TrafficLight({ decibels, threshold = 70, isAlerting = false }) {
  const blinkAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const level = decibels >= 70 ? 'red' : decibels >= 50 ? 'yellow' : 'green';

  useEffect(() => {
    if (isAlerting && level === 'red') {
      const blink = Animated.loop(
        Animated.sequence([
          Animated.timing(blinkAnim, { toValue: 0.15, duration: 300, useNativeDriver: true }),
          Animated.timing(blinkAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        ])
      );
      blink.start();
      return () => blink.stop();
    } else {
      blinkAnim.setValue(1);
    }
  }, [isAlerting, level]);

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: level === 'red' ? 1.08 : 1,
      tension: 100,
      friction: 6,
      useNativeDriver: true,
    }).start();
  }, [level]);

  const circles = [
    { id: 'red', activeColor: COLORS.red, glow: COLORS.redGlow },
    { id: 'yellow', activeColor: COLORS.yellow, glow: COLORS.yellowGlow },
    { id: 'green', activeColor: COLORS.green, glow: COLORS.greenGlow },
  ];

  return (
    <Animated.View style={[styles.housing, { transform: [{ scale: scaleAnim }] }]}>
      {circles.map((circle) => {
        const isActive = circle.id === level;
        const opacity = isActive && circle.id === 'red' ? blinkAnim : 1;
        return (
          <Animated.View
            key={circle.id}
            style={[
              styles.light,
              {
                backgroundColor: isActive ? circle.activeColor : '#1A1A1A',
                opacity: isActive ? opacity : 0.25,
                shadowColor: isActive ? circle.glow : 'transparent',
                shadowOpacity: isActive ? 0.9 : 0,
                shadowRadius: isActive ? 20 : 0,
                elevation: isActive ? 12 : 0,
              },
            ]}
          />
        );
      })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  housing: {
    backgroundColor: '#111',
    borderRadius: 55,
    paddingVertical: 18,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 18,
    borderWidth: 3,
    borderColor: '#2A2A2A',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  light: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
});
