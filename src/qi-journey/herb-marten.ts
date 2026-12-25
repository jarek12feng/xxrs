import type { Move } from '../combat';

export const herbMarten = {
  name: '逐香灵貂', identity: 'herb-marten', kind: '妖兽',
  image: '/art/qi-people-beasts/herb-marten.webp', realm: 0, stage: 1,
} as const;

const beats = [
  { move: 'discern', tell: '草梢左右晃动，灵貂的真身藏在下风处。', response: '你从草响里找准真身，挡住了它绕向药篓的路' },
  { move: 'guard', tell: '灵貂跃向药篓，前爪即将抓下。', response: '你横身接住扑势，灵貂的前爪擦过篓沿' },
  { move: 'strike', tell: '灵貂落地未稳，露出侧腹。', response: '你趁灵貂落地未稳抢攻，逼它离开药篓' },
] as const;

export const herbMartenPattern: Move[] = beats.map(beat => beat.move);
export const herbMartenTells = beats.map(beat => beat.tell);

export function herbMartenResponse(turn: number, move: string, outcome: 'ongoing' | 'secured' | 'repelled' | 'loss', expected?: Move) {
  if (outcome === 'loss') return '你已无力守住药篓，只得退回山下。';
  const beat = expected ? beats.find(b=>b.move===expected)! : beats[turn % beats.length]!;
  if (move === beat.move) {
    return outcome === 'ongoing'
      ? `${beat.response}，护持推进一次。`
      : `${beat.response}，药篓保住了。`;
  }
  return outcome === 'repelled'
    ? '灵貂已经退开，你趁机收回药篓。'
    : '这一招没拦住灵貂扑向药篓，护持未推进。';
}
