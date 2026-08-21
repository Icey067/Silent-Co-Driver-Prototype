export const getStressColor = (score: number = 0): string => {
  if (score >= 7) return '#ef4444'; // Red (High Stress)
  if (score >= 4) return '#f59e0b'; // Amber/Yellow (Moderate Stress)
  return '#22c55e'; // Green (Calm/Low Stress)
};
