import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';

let soundObject = null;
let lastAlertTime = 0;
const ALERT_COOLDOWN_MS = 3000;

export const playAlertBeep = async () => {
  const now = Date.now();
  if (now - lastAlertTime < ALERT_COOLDOWN_MS) return;
  lastAlertTime = now;

  try {
    if (soundObject) {
      await soundObject.unloadAsync();
      soundObject = null;
    }
    const { sound } = await Audio.Sound.createAsync(
      require('../../assets/beep.mp3'),
      { shouldPlay: true, volume: 0.8 }
    );
    soundObject = sound;
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.didJustFinish) {
        sound.unloadAsync();
        if (soundObject === sound) soundObject = null;
      }
    });
  } catch (e) {
    // Fallback: just vibrate if audio fails
    triggerVibration();
  }
};

export const stopAlertBeep = async () => {
  if (soundObject) {
    try {
      await soundObject.stopAsync();
      await soundObject.unloadAsync();
    } catch (e) {}
    soundObject = null;
  }
};

export const triggerVibration = async () => {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  } catch (e) {}
};

export const handleNoiseAlert = async ({
  db,
  threshold,
  alertEnabled,
  vibrationEnabled,
}) => {
  if (db < threshold) return false;

  if (alertEnabled) {
    await playAlertBeep();
  }
  if (vibrationEnabled) {
    await triggerVibration();
  }
  return true;
};

export const initAudio = async () => {
  try {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });
  } catch (e) {}
};
