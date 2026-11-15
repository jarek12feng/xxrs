import type { Move } from '../combat';
import type { ArtifactGrowth } from './state';
export type ArtifactDuel = NonNullable<ArtifactGrowth['duel']>;
export type RiteKind = 'seal' | 'pearl';
export function isArtifactRite(d: ArtifactGrowth['duel']): d is ArtifactDuel & {kind: RiteKind} {
  return d?.kind === 'seal' || d?.kind === 'pearl';
}
// The existing exclusive encounter slot also owns non-combat rites. For these
// kinds hp is stability (8), enemy is unresolved nodes (3), never combat power.
export function riteView(d: ArtifactDuel) {
  const seal = d.kind === 'seal', stage = 3 - d.enemy;
  return {
    title: seal ? '镇潮印 · 三处泄流' : '定神珠 · 三重回声',
    item: seal ? 'tideSeal' : 'spiritPearl',
    stage: stage + 1,
    node: (seal ? ['堤脚逆潮', '双流相撞', '阵心回涌'] : ['旧声叩心', '真假雷影', '双念归一'])[stage]!,
    tell: (seal ? [
      '堤脚水纹向内卷，外槽尚有泄口。压印能暂稳潮头，察清去路再开槽则更省力。',
      '两股潮息相撞，强压仍能接住，却会消耗心力。辨出主流后再引流，印纹才不会反噬。',
      '阵心回涌，先前看清的槽路已经改变。最后一处也须重新察流，或以余力镇住。',
    ] : [
      '熟悉的声音催你回头，珠光却慢了半拍。先收束心念，再辨声源，较不易被带走。',
      '两道雷影同时照入识海。强辨可推进，却要承受冲击；稳住心念后也可主动截断外声。',
      '回声已散，只剩两路自己的神念。不可继续斩声；收心后辨清来处，才能合而不混。',
    ])[stage]!,
    options: seal
      ? [{move:'discern' as Move,label:'察看潮路'}, {move:'guard' as Move,label:'压印承潮'}, {move:'strike' as Move,label:'开槽引流'}]
      : [{move:'guard' as Move,label:'收束心念'}, {move:'discern' as Move,label:'辨清回声'}, {move:'strike' as Move,label:'截断外声'}],
  };
}
export function riteStep(d: ArtifactDuel, move: Move) {
  const seal = d.kind === 'seal';
  let cost = 1, progress = 0, text = '';
  if (seal) {
    if (move === 'discern') text = '你沿印纹辨出了泄流去路。下一手可顺势开槽；反复察看仍会消耗心力。';
    if (move === 'guard') {cost = 2; progress = 1; text = '你以印承住反冲，封稳一处镇点，心力也随潮压耗去。';}
    if (move === 'strike') {cost = d.effect === 'discern' ? 0 : 4; progress = 1; text = d.effect === 'discern' ? '沿刚辨明的槽路引潮，镇点顺势稳住。' : '未察槽路便开泄口，虽稳住镇点，反潮却重重撞回识海。';}
  } else {
    if (move === 'guard') text = d.enemy === 1 ? '你将两路神念收稳在珠内。此时须辨清本念，不可再截断自己的声音。' : '你暂不追逐回声，先把心念收回珠内。下一手辨声或截断外声都更稳。';
    if (move === 'discern') {cost = d.effect === 'guard' ? 0 : 3; progress = 1; text = d.effect === 'guard' ? '心念已定，你分清了这一重回声的来处。' : '你强行分辨重叠的声音，虽辨清来处，心神却受到冲击。';}
    if (move === 'strike') {cost = 3; if (d.enemy > 1 && d.effect === 'guard') {cost = 2; progress = 1; text = '你守住本念，截去外声，主动破开这一重回响。';} else text = d.enemy === 1 ? '此时已无外声可斩，强断伤及自身神念；应收心辨清来处。' : '心念未定便追声截断，真假回响反而一同撞来。';}
  }
  const hp = Math.max(0, d.hp - cost), enemy = d.enemy - progress, turn = d.turn + 1;
  // Loss wins ties: spending the last point cannot complete a rite safely.
  const outcome = hp === 0 || turn >= 18 ? 'loss' : enemy === 0 ? 'win' : 'ongoing';
  return {next:{...d,hp,enemy,turn,effect:progress ? 'none' : move},outcome,text,cost,progress};
}
