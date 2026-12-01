import { lizhaoQuote } from "../lizhao/rules";
import type { Intent, State } from "../world";
import type { MapSite, StoryRoute } from "./story-routes";

const port = { id: "harbor", name: "离照港", x: 320, y: 370 };
const shore = { id: "away", name: "外海古渡", x: 80, y: 300 };
const bay = { id: "bay", name: "伏潮湾", x: 780, y: 280 };
const north = { id: "north", name: "北侧旧航道", x: 745, y: 104 };
const returnPort = { ...port, id: "return" };

export function lizhaoStoryRoute(s: State, intent: Extract<Intent, { type: "lizhao" }>): StoryRoute | null {
  const { kind } = intent.action;
  const route = (title: string, sites: MapSite[], note: string, distance = 0): StoryRoute => ({
    ...lizhaoQuote(s, intent.action), domain: "lizhao", intent, mode: "sail", title, sites, distance, startProgress: 0, note,
    from: sites[0]!.id, to: sites.at(-1)!.id, path: sites.map(site => site.id),
  });
  switch (kind) {
    case "visit":
    case "leave": {
      const berth = { ...port, name: "离照泊岸" };
      const sites = (kind === "leave" ? [berth, shore] : [shore, berth]).map((site, index) => ({
        ...site, x: index ? 780 : 160, y: index ? 190 : 380,
      }));
      const passage = s.wayfaring.passage;
      return {
        ...route("外海 · 离照潮路", sites, kind === "leave"
          ? "循潮路返回外海古渡，整程六个月；途中若有来信，停舟处理后可续行。"
          : "循潮路赴离照，整程六个月；途中若有来信，停舟处理后可续行。", 36000),
        startProgress: passage ? 1 - passage.remaining / passage.total : 0,
      };
    }
    case "respond":
      return route("离照 · 伏潮湾", [port, bay], intent.action.response === "company"
        ? "与药船修士结伴赴湾，抵达后由你决定如何应对韩砺舟。"
        : "沿浅礁水线进湾，提前辨清回流，抵达后由你决定如何应对韩砺舟。");
    case "bypass":
      return {
        ...route("离照 · 北侧旧航道", [port, north, returnPort], "绕开伏潮湾，在北侧交接药船，再循旧航道回离照港。"),
        roundTripVia: north.id,
      };
    case "withdraw":
    case "negotiate":
    case "expose":
    case "spare":
    case "kill":
      return s.lizhao.location === "bay"
        ? route("离照 · 伏潮湾归港", [bay, port], "循浅礁外的退路回到离照港。")
        : null;
    default:
      return null;
  }
}

export function lizhaoRoundTripArrived(next: State, old: State) {
  return next.status === "alive" && next.lizhao.location === "harbor" &&
    old.lizhao.pursuit === "warned" && next.lizhao.pursuit === "bypassed";
}
