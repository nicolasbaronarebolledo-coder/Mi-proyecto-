import AsyncStorage from '@react-native-async-storage/async-storage';

const getTodayKey = () => {
  const d = new Date();
  return `noise_${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const saveNoiseReading = async (db, mode = 'normal') => {
  try {
    const key = getTodayKey();
    const existing = await AsyncStorage.getItem(key);
    const readings = existing ? JSON.parse(existing) : [];
    readings.push({ time: Date.now(), db: Math.round(db), mode });
    // Keep max 1000 readings per day
    if (readings.length > 1000) readings.splice(0, readings.length - 1000);
    await AsyncStorage.setItem(key, JSON.stringify(readings));
  } catch (e) {
    // silently fail to not interrupt main functionality
  }
};

export const getTodayReadings = async () => {
  try {
    const key = getTodayKey();
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

export const getReadingsByDate = async (dateStr) => {
  try {
    const data = await AsyncStorage.getItem(`noise_${dateStr}`);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

export const getSettings = async () => {
  try {
    const data = await AsyncStorage.getItem('thermoty_settings');
    return data ? JSON.parse(data) : {
      alertEnabled: true,
      vibrationEnabled: true,
      customThreshold: null,
      selectedMode: 'normal',
    };
  } catch (e) {
    return {
      alertEnabled: true,
      vibrationEnabled: true,
      customThreshold: null,
      selectedMode: 'normal',
    };
  }
};

export const saveSettings = async (settings) => {
  try {
    await AsyncStorage.setItem('thermoty_settings', JSON.stringify(settings));
  } catch (e) {}
};

export const getGameData = async () => {
  try {
    const data = await AsyncStorage.getItem('thermoty_game');
    return data ? JSON.parse(data) : { points: 0, completedChallenges: [], sessions: [] };
  } catch (e) {
    return { points: 0, completedChallenges: [], sessions: [] };
  }
};

export const saveGameData = async (gameData) => {
  try {
    await AsyncStorage.setItem('thermoty_game', JSON.stringify(gameData));
  } catch (e) {}
};
