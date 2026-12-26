import type { State } from "../world";
import { sharedJourneyDone } from "./heroine";
import { foundationCompanionPresent } from "./scene-performance";
import { companionIntimacy, surveyTerms } from "../companion-voice";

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
  const terms = surveyTerms(s);
  const intimacy = companionIntimacy(s);
  const greeting = terms === "unsettled" ? "坐吧。副图的事，咱们还得说清楚。"
    : terms === "formal" ? "道友请坐。图在这边，茶还热。"
    : intimacy === "spouse" ? "夫君，过来坐。我把你那杯搁在窗边了。"
    : intimacy === "beloved" ? "来，坐我这边。让我看看，手还凉不凉？"
    : q.reunion ? "回来了？这边，茶还是热的。"
    : "来了？坐吧，窗边还有地方。";
  const mapTurns = q.heroine.map === 'public'
    ? ['你看，公图上只留了干道。', '井口和果树都刮去了。到了岔路，问当值的药工就好。']
    : ['绕开住户的路远一点。', '咱们试过的路标就在这儿。沿着它走，不用再穿过人家的院子了。'];
  const restSpeech = terms !== "familiar" ? "请用茶。图看完，搁在桌上就好。"
    : remembered && route === "snow"
      ? choice === "careful"
        ? "缓坡是走得久了些。回来一脱鞋，里头竟没灌雪。"
        : "还记得那道风口么？我想喊你慢些，一张嘴，倒先吃了一口雪。"
      : remembered && route === "estate"
        ? "药庄那几条水渠，我画到第三遍才对上。后来才想起，水走得响的那道反倒浅。"
        : remembered && route === "frontier"
          ? "古道的石缝难画，鞋底的泥倒带了不少回来。先晾干，明天再收拾。"
          : "坐吧。先喝几口，我也刚歇下来。";
  return {
    greeting,
    intro: terms !== "familiar" ? "苏婉宁把图摊在桌子正中，指了指对面的空凳。"
      : q.reunion
      ? "苏婉宁听见脚步，往窗边挪了半个身位。"
      : "苏婉宁坐在窗边。灶上的水刚响，她抬头看了你一眼。",
    choices: [
      {
        id: "map",
        label: "看看她手边的图",
        speech: mapTurns.join(''),
        speechTurns: mapTurns,
        body: q.heroine.map === "public" ? "苏婉宁沿干道抹平路图。岔路旁原先画着井口的地方，纸面微微起了毛。" : "苏婉宁压住图角，你顺着她的指尖，看见一条绕过屋舍的细线。",
      },
      {
        id: "rest",
        label: "坐下喝茶",
        speech: restSpeech,
        speechTurns: [restSpeech],
        body: terms === "familiar" ? "她端起杯子，两只杯沿轻轻碰了一下。" : "她替你添过茶，收回手，低头理起尺绳。",
      },
    ],
  };
}
