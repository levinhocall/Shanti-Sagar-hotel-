// Both the illustrated menu and local IK calibration use the same dwell threshold.
export const HOST_TIMING = {
  dwell: 650,
  observe: 140,
  reach: 360,
  present: 1750,
  return: 300,
  scrollSettle: 150,
} as const;
