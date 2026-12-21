import { flowMistakeDamage } from './values';
import type { SecretPact } from './state';

const currents = {
  tether: { expected:'readFlow', text:'阵钉吃住了绳。风里的浮尘拖出一条细线，一直钻进石门底下。', success:'阵钉替你承住正面的逆流。你循着细线摸到了门缝，一次越过两段。' },
  surge: { expected:'guardFlow', text:'绳腹突然向你鼓起，碎石从门里倒飞出来，迎面打在护体上。', success:'你用肩顶住绳腹，替两人扛过第一股逆流。护体 −15。' },
  fork: { expected:'readFlow', text:'阶前的尘痕分成两股。宽的绕回了脚边，窄的一股贴着台阶往门里走。', success:'你沿窄流送进归绳，绳头碰到了石门后面的门槛。' },
  recoil: { expected:'guardFlow', text:'绳头刚触到门槛，松绳就猛地弹了回来，横在贺崇膝前。', success:'你压住弹回的绳头，贺崇跨了过去，顺手撑住门边。' },
  wedge: { expected:'breakFlow', text:'第一股风撞散了，石门被顶开半掌，又在慢慢往回合。', success:'你抢在石门合拢前抵住门缝，给后面两人留了条路。' },
  guide: { expected:'readFlow', text:'门撑开了，绳尾却在两道尘痕之间摆荡。只有贴着门槛的那道一直往里走。', success:'你把绳尾送进贴着门槛的细流，叶照和贺崇循绳跟了上来。' },
  gap: { expected:'breakFlow', text:'两股逆流同时退下。石门露出一道窄缝，门边的碎石落了地。', success:'你趁门缝露出推开阵门。' },
} as const;

export function entranceCurrent(p: SecretPact) {
  const h = p.hazard;
  if (p.site !== 'zhaoxuan' || p.trial !== 'crossing' || !h) return null;
  if (h.progress === 0) return p.preparation === 'anchor' ? currents.tether : currents.surge;
  if (h.progress === 1 && (h.turn - h.progress) % 2 === 1) return currents.recoil;
  if (p.preparation === 'light' && h.turn === h.progress) return h.progress === 1 ? currents.wedge : currents.guide;
  if (h.progress === 1) return currents.fork;
  return currents.gap;
}

export function crossEntrance(p: SecretPact, action:string) {
  const current = entranceCurrent(p);
  if (!current) return null;
  if (current === currents.tether && action === 'guardFlow')
    return {advance:1, damage:0, text:'你按稳阵钉，等第一股回流自己过去。浮尘还贴着石阶打转。'};
  if (current.expected === action)
    return {advance:current === currents.tether ? 2 : 1, damage:current === currents.surge ? 15 : 0, text:current.success};
  return {advance:0, damage:flowMistakeDamage(p),
    text: action === 'breakFlow' ? '你劈进尚未退开的逆流，回劲沿腕打穿一层护体。'
      : action === 'readFlow' ? '你低头寻流，回弹的绳头先撞上了护体。' : '你稳住脚下，门前那道空隙却从身边滑了过去，乱流撞上护体。'};
}
