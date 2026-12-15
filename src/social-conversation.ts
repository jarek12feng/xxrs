import { parting } from "./foundation-journey/tide-cliff/record";
import { married, former, unbound } from "./ties/record";
import type { State } from './world';
import { companionPresent } from './foundation-journey/progression';

/** Current company only: keepsakes, letters and contact records retain their own copy. */
export function socialConversation(s: State): readonly string[] {
  if (!s.social.met || !s.social.gender || !companionPresent(s)) return [];
  if (married(s)) {
    const w = s.nascentJourney?.war;
    if (w?.north && !w.feud) return ["贺崇的战帖，你收到了吧。", "他要跟你分胜负，我只求你一件事。把古渡的潮阵撤了，好么？"];
    if (w?.feud === "defeated") return ["洞府已经封了。我收了最后一班船，就回去守关。"];
    if (w?.feud === "exile") return ["船走远了。你要查哪一段水路，我替你从公图里找。"];
    if (s.ties?.loss) return ["他还没下台么？下游的缆都收齐了。"];
    return ["我和贺崇各量了一岸。劳你替我看看，合图时这道浅滩可对得上？"];
  }
  if (parting(s)) return ["公图搁这边。哪处水标不准，你指给我看。"];
  if (former(s)) return ["我刚改完这段山路。老朋友，替我挑挑错？"];
  if (unbound(s)) return ["这一趟走得可远？先坐，让我好好看看你。"];
  if (s.social.gender === 'male') return s.social.bonded
    ? ['回来啦。先坐一会儿，图不急着看。', '这一路走得怎样？说给我听听。']
    : ['这张图还有几处没核准。你走过哪一段，讲给我听听？'];
  return s.social.bonded
    ? ['你回来了。阵盘先搁着，我去添点热茶。', '坐近些，慢慢说。']
    : ['我在核对这段旧阵。你先坐，等我把这根铜线接好。'];
}
