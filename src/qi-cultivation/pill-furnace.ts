import type { QiCultivation } from './state';

type Work = NonNullable<QiCultivation['work']>;
const phases = [
  { action:'extract', heat:2, name:'玉髓芝', cold:'芝片还硬，乳白的药髓藏在切面里。', ready:'芝片边缘舒展开，一缕白髓浮出水面。', hot:'白髓被翻滚的气泡打散，碎沫贴上炉沿。', success:'你引出一缕完整的白髓，将辅药送入炉中。' },
  { action:'blend', heat:1, name:'主辅药液', cold:'白髓凝在炉边，两股药液几乎不动。', ready:'两股药液缓缓绕在一起，交界处细得像一根丝。', hot:'两股药液才一碰面，就被炉心的热浪冲开。', success:'你顺着细丝合拢两股药液，炉底只余一汪金液。' },
  { action:'condense', heat:3, name:'凝丹', cold:'金液勉强聚起，一滴滚过，身后还拖着长尾。', ready:'金珠贴着炉沿滚过一圈，珠后干净，没留下一丝液尾。', hot:'金珠在炉壁上急跳，圆壳发皱，边缘泛起焦沫。', success:'你将丹瓶移到药匙下。' },
] as const;
const fires = ['只剩暗炭','火舌贴底','火苗齐腰','火尖托腹','火焰已舔上炉沿，再添即焦'];

export function furnaceSigns(w: Work) {
  const phase = phases[w.progress]!;
  const surface = w.pressure < phase.heat ? 'cold' : w.pressure > phase.heat ? 'hot' : 'ready';
  return { surface, liquid:phase[surface], fire:fires[w.pressure], name:phase.name };
}

export function tendFurnace(w: Work, action: string) {
  w.vigor--;
  if (action === 'heat') {
    w.pressure++;
    return w.pressure >= 5 ? '火焰越过炉沿，焦烟一下盖住了药香。' : '你拨入一块炭，火舌往上窜了一截。';
  }
  if (action === 'coolFire') {
    w.pressure = Math.max(0, w.pressure - 1);
    return '你收小风口，火焰低了下去。';
  }
  const phase = phases[w.progress]!;
  if (action !== phase.action) {
    w.vigor -= 3;
    return ['勺子探下去，只捞起芝片，药髓还留在主药里。','白髓和辅药分作两股，勺中留不住完整药性。','药液已经合为一色，再去拨弄只会散开。'][w.progress] + ' 炉中余力 −4。';
  }
  if (w.pressure !== phase.heat) {
    const loss = Math.abs(w.pressure - phase.heat) === 1 ? 2 : 4;
    w.vigor -= loss - 1;
    const sign = w.pressure < phase.heat
      ? ['芝片只挤出一点冷汁，药髓还没松动。','两股药液凝滞在勺底，推不开。','勺一抬，长尾就断了，半成的丹珠滑回炉底。']
      : ['浮沫扑上药勺，捞起的白髓碎成数截。','药液被滚泡推开，各自挂在勺的两边。','金珠碰在勺口，皱起的丹衣裂开，化回金液。'];
    return sign[w.progress] + ` 炉中余力 −${loss}。`;
  }
  w.progress++;
  return phase.success;
}
