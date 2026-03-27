import { getNoiseLabel, getRecommendation } from '../constants/thresholds';

export const classifyNoise = (db) => {
  const label = getNoiseLabel(db);
  const recommendation = getRecommendation(db);

  let trafficLightLevel = 'green';
  if (db >= 70) trafficLightLevel = 'red';
  else if (db >= 50) trafficLightLevel = 'yellow';

  return {
    db: Math.round(db),
    level: trafficLightLevel,
    label: label.label,
    icon: label.icon,
    recommendation: recommendation.text,
    isSafe: recommendation.safe,
  };
};

export const getHourlyStats = (readings) => {
  const hourMap = {};
  readings.forEach(({ time, db }) => {
    const hour = new Date(time).getHours();
    if (!hourMap[hour]) hourMap[hour] = [];
    hourMap[hour].push(db);
  });

  return Array.from({ length: 24 }, (_, h) => ({
    hour: h,
    avg: hourMap[h] ? Math.round(hourMap[h].reduce((a, b) => a + b, 0) / hourMap[h].length) : 0,
    max: hourMap[h] ? Math.max(...hourMap[h]) : 0,
    count: hourMap[h] ? hourMap[h].length : 0,
  }));
};

export const getDayStats = (readings) => {
  if (!readings.length) return { avg: 0, max: 0, min: 0, exceedances: 0 };
  const dbs = readings.map(r => r.db);
  const sum = dbs.reduce((a, b) => a + b, 0);
  return {
    avg: Math.round(sum / dbs.length),
    max: Math.max(...dbs),
    min: Math.min(...dbs),
    exceedances: readings.filter(r => r.db >= 70).length,
    total: readings.length,
  };
};
