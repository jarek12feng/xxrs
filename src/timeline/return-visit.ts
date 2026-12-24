import { companionIntimacy } from "../companion-voice";
import { companionContact } from "../nascent-soul/contact";
import { companionPresent, friendOnJourney } from "../friend-journey/presence";
import { married, former } from "../ties/record";
import { withdrew } from "../nascent-journey/fourth/consequence";
import { parting } from "../foundation-journey/tide-cliff/record";
import { activityInterruption, sceneOwner } from "../scene-activity";
import type { State } from "../world";

// A conversation in the courtyard is optional. It neither fulfils a visit
// promised elsewhere nor confirms any news about an absent companion.
export function returnVisit(s: State, months: number) {
  const q = s.foundationJourney;
  if (
    months < 12 ||
    !s.realm ||
    s.social.gender !== "male" ||
    !s.social.met ||
    !q.reunion ||
    s.social.metMonth === null ||
    s.social.metMonth > s.month - months ||
    activityInterruption(s) ||
    sceneOwner(s) ||
    s.wayfaring.trip ||
    s.wayfaring.passage ||
    s.ties?.loss ||
    (s.ties?.choice === "wait" && q.bond !== "covenant") ||
    s.nascentJourney.ending.legacy.pilot === "sailed" ||
    married(s) ||
    former(s) ||
    parting(s) ||
    withdrew(s.nascentJourney.fourth) ||
    !companionPresent(s) ||
    !companionContact(s).present ||
    friendOnJourney(s)
  )
    return;
  const place = s.realm === 1 ? q.location : s.realm === 2 ? s.outerSea.location : s.nascentJourney.location;
  if (place !== "home") return;
  const bond = companionIntimacy(s);
  const old = months >= 120;
  const opening =
    bond === "spouse"
      ? old
        ? "夫君，你又去推左边那扇门了。门轴早换了，来，往我这边推。"
        : "夫君，手给我。指尖还是凉的。来，捂一捂这盏茶。"
      : bond === "beloved"
        ? "还记得院里那块石头么？我把它挪到檐下了。来，坐我旁边。"
        : old
          ? "道友，可还认得这座桥？你入关那年，图上还只画了两个桥墩。"
          : "道友出关了？来得正好，替我压一压这张图。";
  const map =
    q.sister === "reunited"
      ? "郁青替他姐姐留的那条路，我用朱砂点过了。你瞧，两头终于接上了。"
      : s.expedition.cargo === "guarded"
        ? "你护住药车的那个弯，我在图上点了两点。下回走到这里，先听听对面有没有车铃。"
        : "我往水里扔了两截枯枝，一截先到，一截绕了半圈才回来。上回咱们踩过的浅滩，底下还通着一条水道。";
  return {
    opening,
    refill: {
      id: "refill",
      label: "给她添茶",
      speech: bond === "spouse"
        ? "夫君，慢些倒。……你袖口还沾着茶叶呢，手伸过来。"
        : bond === "beloved"
          ? "这回倒得正好。下回你出关，换我替你沏。"
          : "你问船家收了几文？一文也没收。那白鹅叼了我的糕，扭头就跳进水里了。",
    },
    choices: [
      {
        id: "map",
        label: bond === "ordinary" ? "替她摊开图，问起旧路" : "婉宁，这道新画的线通往何处？",
        speech: map,
      },
      {
        id: "tea",
        label: bond === "ordinary" ? "煮一壶茶，听她说说山外" : "把图搁一搁，陪我坐一会儿",
        speech:
          bond === "spouse"
            ? "好。你往里坐点儿，给我也留半张凳子。……再挨近些。"
            : bond === "beloved"
              ? "茶要凉了。……我没催你走，再坐一会儿吧。"
              : "渡口的小船又开了。掌船人养了只白鹅，客人一上船，它倒先伸脖子讨船钱。",
      },
    ],
  };
}
