import { weakestGate } from "./ending-legacy";
import { pulseInBody } from "./guard-pulse";
import type { NascentJourney } from "./state";

const recipients = {
  disciple: {
    name: "守关弟子", cast: "ferry-guard", facing: -1,
    place: "/art/nascent-journey/ridge-bank.webp", when: "数十年后 · 关外夜渡",
    open: "师弟的灯熄了。师兄从怀里摸出师父留下的那页纸。",
    close: "翻回这一页，纸上多了个湿漉漉的拇指印。",
  },
  estate: {
    name: "晴川药庄的采药人", cast: "healer-sister", facing: 1,
    place: "/art/nascent-journey/springless-valley.webp", when: "数十年后 · 入山接药",
    open: "师弟滑进山隙。师姐拆开药袋夹层，抖出一页旧纸。",
    close: "天擦黑时，两只药篓都进了庄门。",
  },
  archive: {
    name: "藏院抄书人", cast: "qu-heir", facing: -1,
    place: "/art/foundation-journey/journey-fork.webp", when: "数十年后 · 雾中山道",
    open: "雾散了一角，师弟还在路那头。借卷人摊开手，看掌心的旧批注。",
    close: "后来，藏院的归还簿上添了两个小字。「人齐」。",
  },
} as const;

function lesson(journey: NascentJourney) {
  const { snapshot, rounds } = journey.ending;
  switch (weakestGate(journey)) {
    case 0: return { sign: "seam", line: "刃透亮脊就停。那一掌宽的缝，刚够师弟侧身回来。" };
    case 1:
      if (snapshot?.guardPulse && rounds[0] && pulseInBody(snapshot, rounds[0]))
        return { sign: "pulse", line: "婴影贴着肩，鞋底的砂还在跳。按住本脉，等最后一粒砂落地。" };
      return { sign: "spirit", line: "风里那缕神念收回眉心，接卷人才腾出手，稳稳托住师弟的婴影。" };
    default:
      if (snapshot?.projectAnchor === "mirror")
        return { sign: "mirror", line: "翻到图背，半寸错刻正好对上门石。师弟踩着暗星一步步回来。" };
      if (snapshot?.projectAnchor === "near" || snapshot?.projectAnchor === "far")
        return { sign: snapshot.projectAnchor, line: (snapshot.projectAnchor === "near" ? "近渠" : "远渠") + "的泥先干。水沿着白根流进去，师弟脚下露出了石阶。" };
      return { sign: "star", line: "遮住主灯，亮处的假岸散了。师弟攥着绳，循暗标踏上实地。" };
  }
}

export function teachEndingMoment(journey: NascentJourney) {
  const { outcome, legacy } = journey.ending;
  if (outcome !== "teach" || legacy.recipient === "none") return null;
  return { ...recipients[legacy.recipient], ...lesson(journey) };
}
