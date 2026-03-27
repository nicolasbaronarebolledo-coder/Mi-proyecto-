export const DB_LEVELS = {
  SILENT: 0,
  QUIET: 30,
  NORMAL: 50,
  MODERATE: 70,
  LOUD: 85,
  DANGEROUS: 100,
};

export const NOISE_LABELS = [
  { max: 30, label: 'Silencio', color: 'green', icon: '🤫' },
  { max: 50, label: 'Ambiente tranquilo', color: 'green', icon: '😌' },
  { max: 65, label: 'Conversación normal', color: 'yellow', icon: '🗣️' },
  { max: 75, label: 'Tráfico / Música alta', color: 'yellow', icon: '🚗' },
  { max: 85, label: 'Gritos / Maquinaria', color: 'red', icon: '😤' },
  { max: 200, label: 'Ruido peligroso', color: 'red', icon: '🚨' },
];

export const RECOMMENDATIONS = [
  { max: 50, text: 'Nivel seguro para el oído. Ideal para estudiar.', safe: true },
  { max: 65, text: 'Ruido moderado. Adecuado para trabajo y conversación.', safe: true },
  { max: 70, text: 'Ruido moderado-alto. Considera reducir el volumen.', safe: true },
  { max: 80, text: 'Ruido alto. Puede causar fatiga auditiva.', safe: false },
  { max: 85, text: 'Nivel elevado. Limitar la exposición prolongada.', safe: false },
  { max: 200, text: 'Peligroso para exposición prolongada. Protege tu oído.', safe: false },
];

export const getNoiseLabel = (db) => {
  return NOISE_LABELS.find(n => db <= n.max) || NOISE_LABELS[NOISE_LABELS.length - 1];
};

export const getRecommendation = (db) => {
  return RECOMMENDATIONS.find(r => db <= r.max) || RECOMMENDATIONS[RECOMMENDATIONS.length - 1];
};
