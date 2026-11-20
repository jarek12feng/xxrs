import type { State } from '../world';
import type { QiCultivation } from './state';

type Work = NonNullable<QiCultivation['work']>;

export function crossedSeal(work: Work) {
  return work.kind === 'relic' && (work.progress === 2 || work.progress === 3);
}

function knowsSeal(crossing: State['memories']['crossing']) {
  return crossing === 'decipher' || crossing === 'sense';
}

export function sealClue(work: Work, crossing: State['memories']['crossing']) {
  if (!crossedSeal(work)) return '石匣边缘的纹路依次亮起，灵光沿着凹槽朝同一个方向走。';
  return knowsSeal(crossing)
    ? '两道光在匣角迎头相撞。你在外阵见过这处交叠，底下那道先暗。'
    : '两道光在匣角迎头相撞。上层纹路被顶起，下面露出一线细缝。';
}

export function loosenCrossedSeal(work: Work, action: 'circulate' | 'wash' | 'spread', crossing: State['memories']['crossing']) {
  if (action === 'circulate') {
    work.pressure++;
    work.vigor -= 3;
    return '两股灵息相撞，石匣猛地一震。封纹一重也没松开，阵压反涨。';
  }
  if (action === 'wash') {
    work.progress = 4;
    work.pressure = Math.max(0, work.pressure - 2);
    work.vigor--;
    return '草汁渗入细缝，两道光先后熄下去。你顺势揭开交叠处，石匣也平稳了。';
  }
  work.vigor--;
  if (knowsSeal(crossing)) {
    work.progress = 4;
    return '照着外阵的走向，你从底下抽开暗纹，交叠的封纹一起松开。';
  }
  work.progress++;
  if (work.progress === 4) return '最后一层从细缝里松脱，余下的纹路重新连成一线。';
  return '你沿细缝挑松一层，另一道纹光的位置也看得更清楚了。';
}
