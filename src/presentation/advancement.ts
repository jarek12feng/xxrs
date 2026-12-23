import type { State } from '../core';
import { cultivationStageIndex, realmStageLabel, qiCap, foundationCap, goldenCap } from '../progression';
import { nascentCap } from '../nascent-journey/growth';
import { growthPower } from '../growth-feedback';
import { senseLimit } from '../spirit';
import { advancementChanges } from '../recognition/view';
import { advancementMoment, newlyAvailable, practiceValue } from './advancement-moments';
import { orbitPath, orbitPrice } from "../qi-journey/orbit-path";
import { heroArt, characterArt } from './art';

export interface AdvancementStat { label: string; before: number; after: number; capacity: boolean }
export interface AdvancementPresentation {
  from: string; to: string; meditate: string; awaken: string; standing: string;
  moment: ReturnType<typeof advancementMoment>;
  stats: AdvancementStat[]; use: string; completionScene?: string; orbitLesson?: string;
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
  const cap = (s: State) => s.realm === 3 ? nascentCap(s.nascentJourney.growth.cultivation) : s.realm === 0 ? qiCap(s) : s.realm === 1 ? foundationCap(s) : goldenCap(s);
  const completed = after.realm === 3 && after.nascentJourney.growth.cultivation === 2400;
  const moment = advancementMoment(before, after);
  add(moment.label, practiceValue(before), moment.value);
  if (!completed) add(after.realm === 3 ? '婴元上限' : '修行上限', cap(before), cap(after), true);
  const project = after.nascentJourney.works.plan;
  const completionScene = completed && project !== 'none' ? ({
    lamp:'/art/foundation-journey/herb-estate.webp',
    locks: after.nascentJourney.voyage.bank === 'ridge' ? '/art/nascent-journey/ridge-bank.webp' : '/art/nascent-journey/orchard-bank.webp',
    beacon:'/art/nascent-journey/cloud-forge.webp',
  })[project] : undefined;
  const hero = heroArt(after);
  const path = orbitPath(after);
  return { from: realmStageLabel(before), to: realmStageLabel(after),
    meditate: characterArt(hero, 'meditate'), awaken: characterArt(hero, 'awaken'), standing: characterArt(hero, 'idle'),
    stats, moment, completionScene,
    orbitLesson: path && path.name + (after.qiJourney.preparations[0]![path.route]
      ? " · 施展需一月、" + orbitPrice(path) : " · 初试不耗月与物资"),
    use: newlyAvailable(after, advancementChanges(before, after)[1] ?? '收拢灵息，继续向前。') };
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
  return delta ? `${delta > 0 ? '+' : ''}${delta}%` : '';
}
