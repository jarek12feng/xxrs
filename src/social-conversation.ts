import type { State } from './world';
import { companionPresent } from './foundation-journey/progression';

/** Current company only: keepsakes, letters and contact records retain their own copy. */
export function socialConversation(s: State): readonly string[] {
  if (!s.social.met || !s.social.gender || !companionPresent(s)) return [];
  if (s.social.gender === 'male') return s.social.bonded
    ? ['回来啦。先坐一会儿，图不急着看。', '这一路走得怎样？说给我听听。']
    : ['这张图还有几处没核准。你走过的路，借我听听？'];
  return s.social.bonded
    ? ['你回来了。阵盘先搁着，我去添点热茶。', '坐近些，慢慢说。']
    : ['我在核对这段旧阵。你先坐，等我把这根铜线接好。'];
}
