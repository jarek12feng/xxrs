/** Older rounds start with the number. Newer ones can lead with contact or defeat. */
export function recordedFoundationRound(text: string) {
  const round = Number(/第 (\d+) 合：伤敌 /.exec(text)?.[1]);
  return round >= 1 && round <= 12 ? round : undefined;
}
