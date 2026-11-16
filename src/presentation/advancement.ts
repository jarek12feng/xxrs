import type { State } from '../core';
import { cultivationStageIndex, realmStageLabel, qiCap, foundationCap, goldenCap } from '../progression';
import { growthPower } from '../growth-feedback';
import { senseLimit } from '../spirit';
import { advancementChanges } from '../recognition/view';
import { heroArt, characterArt } from './art';

export interface AdvancementStat { label: string; before: number; after: number; capacity: boolean }
export interface AdvancementPresentation {
  from: string; to: string; meditate: string; awaken: string; standing: string;
  stats: AdvancementStat[]; use: string;
}
/** Saved transition only: unlocking room to cultivate is not itself a promotion. */
export function minorAdvancement(before: State, after: State): AdvancementPresentation | undefined {
  if (before.life !== after.life || before.status !== 'alive' || after.status !== 'alive' ||
      before.realm !== after.realm || cultivationStageIndex(after) <= cultivationStageIndex(before)) return;
  const stats: AdvancementStat[] = [];
  const add = (label: string, a: number, b: number, capacity = false) => {
    if (a !== b) stats.push({ label, before: a, after: b, capacity });
  };
  const a = growthPower(before), b = growthPower(after);
  add('交锋初始气势', a.hp, b.hp);
  add('基础伤害', a.damage, b.damage);
  add('基础减伤', a.armor, b.armor);
  add('根基', before.foundation, after.foundation);
  add('神识', before.sense, after.sense);
  add('神识上限', senseLimit(before.realm, before.spirit), senseLimit(after.realm, after.spirit), true);
  const cap = (s: State) => s.realm === 0 ? qiCap(s) : s.realm === 1 ? foundationCap(s) : goldenCap(s);
  add('修行上限', cap(before), cap(after), true);
  const hero = heroArt(after.social.gender, after.realm);
  return { from: realmStageLabel(before), to: realmStageLabel(after),
    meditate: characterArt(hero, 'meditate'), awaken: characterArt(hero, 'awaken'), standing: characterArt(hero, 'idle'),
    stats, use: advancementChanges(before, after)[1] ?? '收拢灵息，继续向前。' };
}

export const advancementDuration = 3600;
export const advancementFrames = () => Array.from({length: 73}, (_, i) => ({value: i / 72, durationMs: advancementDuration / 73}));
export function advancementStatProgress(progress: number, index: number, count = 7) {
  const stagger = .36 / Math.max(1, count - 1);
  return Math.max(0, Math.min(1, (progress - .36 - index * stagger) / .18));
}
export function advancementValue(stat: AdvancementStat, progress: number, index: number, count = 7) {
  const fraction = advancementStatProgress(progress, index, count);
  return Math.round(stat.before + (stat.after - stat.before) * (1 - (1 - fraction) ** 3));
}

/** One shared clock for the pose, reveal, and short file-based sound accents. */
export const advancementSoundBeats = [
  { at: 0, cue: 'minor-gather' },
  { at: .32, cue: 'minor-break' },
  { at: .9, cue: 'minor-settle' },
] as const;
export function advancementPercent(stat: AdvancementStat) {
  if (stat.capacity || stat.before <= 0) return '';
  const delta = Math.round((stat.after / stat.before - 1) * 1000) / 10;
  return `${delta > 0 ? '+' : ''}${delta}%`;
}
