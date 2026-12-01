export const POSITION_STEP = 1024;

export function positionAfter(last?: number | null) {
  return last == null ? POSITION_STEP : last + POSITION_STEP;
}

export function positionBetween(prev?: number | null, next?: number | null) {
  if (prev != null && next != null) return (prev + next) / 2;
  if (prev != null) return prev + POSITION_STEP;
  if (next != null) return next - POSITION_STEP;
  return Date.now();
}
