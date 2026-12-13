export const styleSoundCues = {
  "blade-pass": { notes: [740, 1109], wave: "triangle", duration: .11, spacing: .045 },
  "blade-ring": { notes: [1479, 987, 1975], wave: "sine", duration: .25, spacing: .018 },
  "spring-return": { notes: [493.88, 659.25, 987.77], wave: "sine", duration: .19, spacing: .075 },
  "breath-draw": { notes: [110, 165, 220], wave: "sine", duration: .18, spacing: .06 },
  "breath-cut": { notes: [220, 110, 55], wave: "triangle", duration: .26, spacing: .021 },
} satisfies Record<string, { notes: number[]; wave: OscillatorType; duration: number; spacing: number }>;
