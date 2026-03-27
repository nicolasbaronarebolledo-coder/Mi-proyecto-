import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { COLORS, NOISE_COLOR } from '../constants/colors';

const BAR_COUNT = 20;

export default function SoundWaves({ decibels }) {
  const anims = useRef(Array.from({ length: BAR_COUNT }, () => new Animated.Value(0.1))).current;
  const animLoops = useRef([]);

  useEffect(() => {
    animLoops.current.forEach(a => a && a.stop());
    animLoops.current = [];

    const intensity = Math.max(0.05, Math.min(1, decibels / 100));

    anims.forEach((anim, i) => {
      const phase = (i / BAR_COUNT) * Math.PI * 2;
      const baseHeight = 0.1 + intensity * 0.5 * Math.abs(Math.sin(phase));
      const maxHeight = 0.15 + intensity * Math.abs(Math.sin(phase + 0.5));
      const duration = 300 + (i % 5) * 100;

      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: baseHeight,
            duration: duration * 0.4,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: maxHeight,
            duration: duration * 0.6,
            useNativeDriver: true,
          }),
        ])
      );
      loop.start();
      animLoops.current.push(loop);
    });

    return () => animLoops.current.forEach(a => a && a.stop());
  }, [Math.round(decibels / 5)]); // update animation when dB changes by 5

  const color = NOISE_COLOR(decibels);

  return (
    <View style={styles.container}>
      {anims.map((anim, i) => (
        <Animated.View
          key={i}
          style={[
            styles.bar,
            {
              backgroundColor: color,
              transform: [{ scaleY: anim }],
              opacity: anim,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 60,
    gap: 3,
    paddingHorizontal: 10,
  },
  bar: {
    flex: 1,
    height: 60,
    borderRadius: 3,
    minWidth: 6,
  },
});
