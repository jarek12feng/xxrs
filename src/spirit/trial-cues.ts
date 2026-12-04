import type { SpiritMove, SpiritSource } from "./state";

export const spiritTrialCues = {
  well: [
    '一滴水落下，石壁连响三声。只有最轻的那声从藏纸的深刻里传来。',
    '井水顺槽壁倒涌。原本隔开的响动被压在同一处，腕绳也绷直了。',
    '水面落平，最深的刻痕露了出来。纸角旁的水珠一颗也没动。',
    '水又涨上来，贴着发黄的纸角。最深的那声就快听不见了。',
  ],
  tide: [
    '潮隙里浮着两道白影。一道随浪晃，另一道一直贴着拓本断线所指的石壁。',
    '白沫一齐向缝底倒吸。石壁上的亮纹被水推向同一处。',
    '浪背落下去，卡着玉髓的细缝透出一线青光。缝里的浮沫暂时停了。',
    '白沫重新盖上缝口，贴着玉髓的亮纹只剩最后一截。',
  ],
} as const;

const retreatSignal = {
  well: '井口的归绳接住了你，留下识海创伤1。',
  tide: '你循拓本断线撤回潮隙外，留下识海创伤1。',
} as const;

export function spiritTrialSetback(source: SpiritSource, text: string) {
  return text.includes(retreatSignal[source]);
}

export function spiritTrialContact(source: SpiritSource, turn: number, move: SpiritMove, shortage: boolean) {
  if (shortage) return '探出去的神念没能接成一线。断开的那一截撞回眉心，原来对上的纹路也散了。';
  const well = source === 'well';
  if (move === 'guard') return well ? '腕绳稳了下来，石壁的响动越过掌边。你等到自己的一口气收全。' : '你收住神念，白沫沿石壁过去。呼吸平下来，那道亮纹又接回身前。';
  if (move === 'discern') return well ? '你听出有一声从刻痕深处传来，水递来的余响仍沿着掌心打过。' : '你跟住贴壁的那道光，浪尖那层虚影散去，石壁上的纹路清楚了一截。';
  if (turn === 2) return well ? '你沿着刚露出来的刻痕摸到纸角，手没有被回水推开。' : '神念顺着暂空的细缝探到青光，玉髓边的水纹只颤了一下。';
  return well ? '你探向纸角，槽里尚未退去的水却反撞回来，腕绳一下绷直。' : '你探向缝里的青光，未退的白沫沿原路反冲，震得眼前一晃。';
}

export function spiritTrialFailure(source: SpiritSource, stability: number, progress: number) {
  const cause = stability === 0 ? '最后一缕护持也断了。' : `缝口已经重新合拢，还有${6 - progress}重纹路没能解开。`;
  return cause + retreatSignal[source] + '可免费调息三月恢复，也可用养神药疗复，之后重试。';
}
