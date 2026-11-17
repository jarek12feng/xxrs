import type { State } from "../world";
import { sharedJourneyDone } from "./heroine";
import { foundationCompanionPresent } from "./scene-performance";

/** A local conversation, not a new meeting, quest, relationship reward or saved outcome. */
export function quietVisit(s: State) {
  const q = s.foundationJourney;
  if (
    s.realm !== 1 ||
    s.status !== "alive" ||
    s.pending ||
    s.social.scene ||
    s.secretPact.site !== "away" ||
    q.location !== "home" ||
    !sharedJourneyDone(s) ||
    !foundationCompanionPresent(s, "journey")
  )
    return null;
  const route = q.heroine.route;
  const choice = route === "none" ? "" : q.growth.routes[route].choice;
  const remembered =
    route !== "none" && q.growth.routes[route].processed && !!choice;
  const mapSpeech =
    q.heroine.map === "public"
      ? "干道给大家看，井口和住处留给当地人说。要是我来画家门口，也想留点清静。"
      : "绕开住户的路远一点。我在图边留了空白，等走过的人自己添，别把没试过的地方画得太满。";
  const mapTurns = q.heroine.map === 'public'
    ? ['干道给大家看，井口和住处留给当地人说。', '要是我来画家门口，也想留点清静。']
    : ['绕开住户的路远一点。', '我在图边留了空白，等走过的人自己添，别把没试过的地方画得太满。'];
  const restSpeech =
    remembered && route === "snow"
      ? choice === "careful"
        ? "缓坡多走的那一月，倒让我看清了山背后的雪。下次在图上把避风处也标出来。"
        : "风口那段赶得太急，我连山背后的雪都没看清。这回先坐一会儿，图不会跑。"
      : remembered && route === "estate"
        ? "药庄的人知道什么时候该等一等，画图的人也得学。我今天不赶路。"
        : remembered && route === "frontier"
          ? "古道的石缝难画，鞋底的泥倒带了不少回来。先晾干，明天再收拾。"
          : "图还没画完，也不是今天非画完不可。茶还热着，先坐一会儿吧。";
  return {
    intro: q.reunion
      ? "路图和尺绳留在茶案上。这次回来，你们终于有空坐下说说话。"
      : "路图已经交接。苏婉宁坐在窗边，手中拢着尺绳，茶案上留着两只杯子。",
    choices: [
      {
        id: "map",
        label: "看看她手边的图",
        speech: mapSpeech,
        speechTurns: mapTurns,
        body: "桌上的路图还留着折痕，干道之外有几片未落墨的空白。",
      },
      {
        id: "rest",
        label: "坐一会儿，不谈行程",
        speech: restSpeech,
        speechTurns: [restSpeech],
        body: "茶案就在你们之间。窗外是山色，此刻不必急着赶下一段路。",
      },
    ],
  };
}
