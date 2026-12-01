import type { State } from '../world';
import type { CombatAdjustment, Move, TurnExchange } from '../combat';

export const springReturn = {
  withdraw: '你收势退出药泉，伤势没有增加。行前整备与沿途选择保留，已用补给不退。',
  loss: '你从药泉败退，伤势 +1。行前整备与沿途选择保留。',
} as const;

export const oldSpringReturn = {
  withdraw: '你收势退出药泉。已经投出的药引留在水里，此前辨泉的功课仍在。',
  loss: '你从药泉败退，伤势 +1。先前辨泉的功课仍在。',
} as const;

export const baitHerbs = 2;

export const valleyActions = ['valley:observe', 'valley:lure', 'valley:harvest'] as const;
export type ValleyAction = typeof valleyActions[number];
export const isValleyAction = (a: string): a is ValleyAction => valleyActions.includes(a as ValleyAction);

// One rhythm drives the visible posture, the reading of the attack and the current carrying bait.
export const springBeats = [
  { move: 'discern', tell: '两道蛇影一齐抬头，只有贴着泉壁的那道荡开了水纹。碎叶在你脚边打转。', downstream: false },
  { move: 'guard', tell: '蛇头贴地，粗尾扫向脚踝。刚才打转的碎叶顺着外湾漂远了。', downstream: true },
  { move: 'strike', tell: '长尾沉进水里，蛇首昂起换气，颈下露出一线白鳞。水面细沫正往下游走。', downstream: true },
  { move: 'guard', tell: '青蟒重新盘紧，尾梢绷成一张弓。石边的浮叶又被回水卷了回来。', downstream: false },
] as const;
export function springBeat(turn: number) {
  return springBeats[turn % springBeats.length]!;
}
export function springStrikeAdjustment(s: State, move: Move): CombatAdjustment | undefined {
  const q = s.qiJourney;
  if (!q.valleyTrial || !q.duel || move !== 'strike' || q.valleyTrial.lured) return;
  const beat = springBeat(q.duel.turn);
  if (beat.move === 'strike') return;
  return { phase: 'exchange', damage: -18, incoming: 4, note: beat.move === 'discern'
    ? '劲力穿过倒影，真身从侧面撞来。' : '鳞甲贴紧，抢攻滑过蛇背，尾梢反卷。' };
}
export function springHarvestRoute(s: State) {
  const { valleyTrial: v, duel } = s.qiJourney;
  if (!v || !duel) return null;
  if (v.lured) return 'lure';
  if (v.observed === 2 && duel.effect === 'guard') return 'steady';
  if (duel.turn > 0 && duel.effect === 'strike' && springBeat(duel.turn - 1).move === 'strike') return 'press';
  return null;
}
export function valleyActionError(s: State, action: ValleyAction) {
  const q = s.qiJourney, v = q.valleyTrial;
  if (!v || !q.duel || q.trial !== 'medicine' || q.gates !== 1) return '此处没有可取药的泉眼';
  if (action === 'valley:observe') return v.observed >= 2 ? '两道水脉都已辨清' : '';
  if (action === 'valley:lure') return v.lured ? '青蟒已离开泉口' : s.herbs < baitHerbs ? `捻药引需要灵草 ${baitHerbs}` : '';
  return springHarvestRoute(s) ? '' : '蛇身遮住草根，脚下也站不稳';
}
export function springBaitDrifts(s: State) {
  return s.qiJourney.valleyTrial!.observed > 0 || springBeat(s.qiJourney.duel!.turn).downstream;
}
export function valleyExchange(s: State, action: ValleyAction): TurnExchange & { note: string } {
  const v = s.qiJourney.valleyTrial!;
  if (action === 'valley:lure') {
    const drifts = springBaitDrifts(s);
    return { damage: 0, incoming: drifts ? 4 : 10, healing: 0, herbs: baitHerbs, note: drifts
      ? '碎草漂过外湾，青蟒掉头追着药叶游向下游。泉石边只剩一圈水纹。'
      : '回水把碎草卷回靴尖，青蟒一口扑向你脚边的药叶。两株药引都冲散了。' };
  }
  const observing = action === 'valley:observe';
  const note = observing
    ? (v.observed ? '泉涌一落，草根就露出半寸，脚下的石头却松了。' : '近岸的落叶兜着圈，外湾那道细流却一直向下游走。蛇吻跟着叶尖轻轻一偏。')
    : springHarvestRoute(s) === 'press' ? '趁蛇首被压在石外，你探手取下了整株药草。' : '你托住根茎，把药草从石缝里完整取出。';
  return { damage: 0, incoming: v.lured ? 0 : observing ? 6 : 3, healing: 0, herbs: 0, note };
}
export function valleyObservation(s: State) {
  const v = s.qiJourney.valleyTrial;
  if (!v) return '';
  const route = springHarvestRoute(s);
  if (route === 'lure') return '青蟒循药香游向下游，泉口空了出来。';
  if (route === 'press') return '蛇首被压在石外，根茎就在你手边。';
  if (route === 'steady') return '脚下石头稳了，根茎从退水里露出来。';
  if (v.observed === 2) return '草根时隐时现，你脚下的石头还在晃。';
  return v.observed ? '外湾有一道长流，蛇吻朝着水里的草叶。' : '你要找的那株药，就在蛇身后的石缝里。';
}
// Call while the duel still holds the turn on which the player cast the bait.
export function applyValleyAction(s: State, action: ValleyAction) {
  const v = s.qiJourney.valleyTrial!;
  if (action === 'valley:observe') v.observed++;
  if (action === 'valley:lure' && springBaitDrifts(s)) {
    v.observed = Math.max(1, v.observed);
    v.lured = true;
  }
}
