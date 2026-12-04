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
      '堤脚水纹向内卷，外槽一端露着干石，末端却被潮沫盖住。',
      '两股潮息顶在一起。浮沫只在一边堆高，另一边的细线往石阶下延伸。',
      '阵心回涌，先前水声渐远的那道槽，此时又从石阶下响起来。',
    ] : [
      '熟悉的声音催你回头。你心念刚动，珠光才迟了半拍追上来。',
      '两道雷影同时照进珠内。其中一道落到珠壁便折返，另一道与你的心跳齐了一拍。',
      '外沿的回声已经散尽。只剩珠内两股细响，一起一落，都合着你自己的吐息。',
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
    if (move === 'discern') text = '你沿印纹贴近石阶。细流从槽底穿过，只把低处的一线干石打湿。';
    if (move === 'guard') {cost = 2; progress = 1; text = '你以印承住反冲，封稳一处镇点，心力也随潮压耗去。';}
    if (move === 'strike') {cost = d.effect === 'discern' ? 0 : 4; progress = 1; text = d.effect === 'discern' ? '沿刚辨明的槽路引潮，镇点顺势稳住。' : '泄口一开，积在槽底的潮沫反往印下倒灌。镇点是稳住了，回潮却撞得你眼前一白。';}
  } else {
    if (move === 'guard') text = d.enemy === 1 ? '你将两路神念收稳在珠内。一吐一纳，两股细响又轮流亮了一次。' : '你把心念收回珠内。心跳一稳，珠壁上那道回响便与自己的呼吸错开了。';
    if (move === 'discern') {cost = d.effect === 'guard' ? 0 : 3; progress = 1; text = d.effect === 'guard' ? '心念已定，你分清了这一重回声的来处。' : '你贴着两股细响去辨先后。回声的来路刚分开，撞回珠心的那一拍便震得你失了息。';}
    if (move === 'strike') {cost = 3; if (d.enemy > 1 && d.effect === 'guard') {cost = 2; progress = 1; text = '你守住本念，截去外声，主动破开这一重回响。';} else text = d.enemy === 1 ? '你截下一声，自己的呼吸也跟着断了一拍。珠内那两响都是你的神念。' : '你循最响的一声截过去，珠壁折返的雷声却和自己的心跳一齐撞了回来。';}
  }
  const hp = Math.max(0, d.hp - cost), enemy = d.enemy - progress, turn = d.turn + 1;
  // Loss wins ties: spending the last point cannot complete a rite safely.
  const outcome = hp === 0 || turn >= 18 ? 'loss' : enemy === 0 ? 'win' : 'ongoing';
  return {next:{...d,hp,enemy,turn,effect:progress ? 'none' : move},outcome,text,cost,progress};
}
