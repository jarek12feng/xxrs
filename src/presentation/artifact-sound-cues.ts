import type { CombatArt } from "../combat";

// File effects share these keys with the oscillator fallback.
export const artifactSoundCues = {
  "rift-draw": { notes: [294, 587], wave: "triangle", duration: .13, spacing: .08 },
  "star-pierce": { notes: [1175, 1762], wave: "sine", duration: .22, spacing: .025 },
  "veil-slip": { notes: [1175, 587], wave: "sine", duration: .18, spacing: .11 },
  "ink-rise": { notes: [165, 330], wave: "sine", duration: .17, spacing: .07 },
  "crag-return": { notes: [98, 147], wave: "triangle", duration: .23, spacing: .14 },
  "seal-press": { notes: [146.83, 98, 73.42], wave: "triangle", duration: .42, spacing: .21 },
  "tide-recall": { notes: [392, 294], wave: "sine", duration: .25, spacing: .21 },
  "tide-blade": { notes: [293.66, 587.33, 440], wave: "triangle", duration: .27, spacing: .29 },
  "pearl-reflect": { notes: [392, 587.33, 1174.66], wave: "sine", duration: .26, spacing: .23 },
  "pearl-ward": { notes: [392, 493.88, 392], wave: "sine", duration: .36, spacing: .15 },
  "bell-ward": { notes: [174.61, 349.23, 448], wave: "sine", duration: .57, spacing: .05 },
  "mirror-ray": { notes: [783.99, 1567.98], wave: "sine", duration: .27, spacing: .24 },
  "vial-stream": { notes: [440, 587.33, 523.25, 698.46], wave: "sine", duration: .14, spacing: .15 },
  "wind-cord": { notes: [329.63, 246.94, 164.81], wave: "triangle", duration: .19, spacing: .17 },
} satisfies Record<string, { notes: number[]; wave: OscillatorType; duration: number; spacing: number }>;

export const instruments: Partial<Record<CombatArt, keyof typeof artifactSoundCues>> = {
  sealAnchor: "seal-press", tideCut: "tide-blade", bellWard: "bell-ward",
  mirrorRay: "mirror-ray", vialStream: "vial-stream", windSnare: "wind-cord",
};
