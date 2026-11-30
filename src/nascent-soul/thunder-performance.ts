import type { State } from '../core';
import { growthPower } from '../growth-feedback';
import type { SoundCue } from '../sound-cues';

/** Snapshot only presentation facts; never retain a mutable game draft. */
export function thunderMoment(game: State) {
  const t = game.nascentSoul.thunder;
  return {
    kind: t.battle?.kind, wave: t.battle?.wave ?? 0,
    channelingPhase: game.nascentSoul.attempt?.phase,
    serial: t.last?.serial ?? 0, outcome: t.last?.outcome,
    cleared: t.cleared, emerged: game.nascentSoul.emerged, month: game.month, alive: game.status === 'alive',
    hero: game.social.gender, realm: game.realm, power: growthPower(game), limit: game.limit,
  };
}
export type ThunderMoment = ReturnType<typeof thunderMoment>;
export interface ThunderBeat {
  stage: 'film' | 'gather' | 'body' | 'mind' | 'unity' | 'silence' | 'dawn' | 'rise' | 'withdraw';
  title: string;
  text: string;
  durationMs: number;
}
export function thunderSequence(before: ThunderMoment, after: ThunderMoment): ThunderBeat[] {
  if (!after.alive) return []; // The mortality scene owns lethal endings.
  if (before.kind !== 'tribulation' && after.kind === 'tribulation') {
    if (before.channelingPhase !== 2 || after.month !== before.month + 6 || after.wave !== 0) return [];
    return [
      {stage:'gather',title:'劫云将至',text:'风压低了云层，雷光向渡劫台汇聚。',durationMs:1600},
      {stage:'body',title:'青霆洗身',text:'你在台心站定，迎向第一重天雷。',durationMs:1400},
    ];
  }
  if (before.kind !== 'tribulation') return [];
  if (!before.cleared && after.cleared) {
    if (after.emerged || after.month !== before.month || after.serial !== before.serial + 1 || after.outcome !== 'win') return [];
    return [
      {stage:'silence',title:'雷声渐歇',text:'最后一缕余电散入石台。',durationMs:1500},
      {stage:'dawn',title:'云开见天',text:'云隙透下天光，紊乱的灵流渐渐归一。',durationMs:2300},
      {stage:'rise',title:'元婴初成',text:'你收拢气息。三重天劫已过，前路仍待亲行。',durationMs:2200},
    ];
  }
  if (!after.kind) return [{stage:'withdraw',title:after.serial !== before.serial && after.outcome === 'loss' ? '雷势未尽 · 暂退养伤' : '撤阵退劫',text:'你收回护持，退出雷势笼罩的石台。此番未成，待养伤重备。',durationMs:2200}];
  if (after.wave !== before.wave) return after.wave === 1
    ? [{stage:'mind',title:'第二重 · 紫电照神',text:'青霆散去，紫电在云中分出明暗雷影。凝神看清眼前雷兆。',durationMs:2000}]
    : [{stage:'unity',title:'第三重 · 合劫归一',text:'四方雷脉向中央合拢，台上只余你与未尽的雷势。',durationMs:2400}];
  return [];
}

/** Actual saved before/after values; never infer rewards from a realm label. */
export function thunderGrowth(before: ThunderMoment, after: ThunderMoment) {
  if (before.cleared || !after.cleared || !after.alive || after.realm <= before.realm) return [];
  return [
    {label:'下场交锋气势', before:before.power.hp, after:after.power.hp},
    {label:'基础伤害', before:before.power.damage, after:after.power.damage},
    {label:'基础减伤', before:before.power.armor, after:after.power.armor},
    {label:'寿元上限（年）', before:before.limit/12, after:after.limit/12},
  ].filter(row=>row.before!==row.after);
}
export function thunderBeatSound(stage: ThunderBeat['stage']): SoundCue | undefined {
  // The last channeling command already plays the cultivation cue as the clouds gather.
  return ({body:'strike',mind:'discern',unity:'guard',dawn:'nascent-breakthrough'} as Partial<Record<ThunderBeat['stage'],SoundCue>>)[stage];
}
