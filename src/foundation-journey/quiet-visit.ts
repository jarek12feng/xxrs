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
  const mapTurns = q.heroine.map === 'public'
    ? ['干道给大家看。', '井口画得太细，拿图的人便会走到人家门前去问。何苦叫人一天指几趟路。']
    : ['绕开住户的路远一点。', '那截小路我只望见个路口。等哪天走过，再来补。'];
  const restSpeech =
    remembered && route === "snow"
      ? choice === "careful"
        ? "缓坡是走得久了些。回来一脱鞋，里头竟没灌雪。"
        : "风口那阵雪，一张嘴就往牙缝里钻。我当时想喊你等等，连嘴都没张开。"
      : remembered && route === "estate"
        ? "药庄那几条水渠，我画到第三遍才对上。后来才想起，水走得响的那道反倒浅。"
        : remembered && route === "frontier"
          ? "古道的石缝难画，鞋底的泥倒带了不少回来。先晾干，明天再收拾。"
          : "坐吧。先喝几口，我也刚歇下来。";
  return {
    intro: q.reunion
      ? "苏婉宁听见脚步，往窗边挪了半个身位。"
      : "苏婉宁坐在窗边。灶上的水刚响，她抬头看了你一眼。",
    choices: [
      {
        id: "map",
        label: "看看她手边的图",
        speech: mapTurns.join(''),
        speechTurns: mapTurns,
        body: q.heroine.map === "public" ? "苏婉宁沿干道把路图抹平，到井口那一带就停了手。" : "苏婉宁压住图角，你顺着她的指尖，看见一条绕过屋舍的细线。",
      },
      {
        id: "rest",
        label: "坐下喝茶",
        speech: restSpeech,
        speechTurns: [restSpeech],
        body: "她也端起杯子，半晌没开口。",
      },
    ],
  };
}
