import type { State } from "../world";
import type { Move } from "../combat";
import { shopPassedOn } from "../qi-journey/people";

// Only the first surge reaches the loose foothold. The following rounds keep
// the ordinary array pattern. Previous move and turn survive loading mid-fight.
export function frontierSurge(s: State) {
  const d = s.foundationJourney.duel;
  if (s.realm !== 1 || d?.id !== "frontier" || d.ruleset !== 2) return;
  if (d.turn === 0) return "fork";
  if (d.turn === 1 && d.effect === "guard") return "lift";
  if (d.turn === 1 && d.effect === "discern") return "press";
  if (d.turn === 2 && d.effect === "strike") return "fold";
}
export type Surge = NonNullable<ReturnType<typeof frontierSurge>>;

const responses = {
  fork: ["discern", "guard"],
  lift: ["strike"],
  readJoint: ["strike", "discern"],
  press: ["guard"],
  fold: ["discern", "strike"],
} as const satisfies Record<Surge | "readJoint", readonly Move[]>;

export function frontierResponses(s: State): readonly Move[] | undefined {
  const current = frontierSurge(s);
  if (current === "lift" && s.qiJourney.people.constructLesson) return responses.readJoint;
  return current && responses[current];
}

const footing = {
  careful: { damage: 6, incoming: 2, mark: "铜楔吃住了回流", tell: "两枚铜楔绷紧了绳。" },
  swift: { damage: 10, incoming: 8, mark: "单向裂隙催你直入，身后再无借力处", tell: "裂隙只进不退，回水已漫过止步刻痕。" },
  "": { damage: 6, incoming: 5, mark: "回流托起虎爪，也撞上你的腕脉", tell: "回流直冲腕脉。" },
};
function bank(s: State) {
  return footing[s.foundationJourney.growth.routes.frontier.choice];
}

export function frontierTell(s: State) {
  switch (frontierSurge(s)) {
    case "fork": return "虎尾扫过，两股光纹在爪下交错。一股没入岩缝，另一股擦着你脚边的活石回卷。";
    case "lift": return "踏罡彪抬爪，玉环里露出一截足枢。" + bank(s).tell +
      (s.qiJourney.people.constructLesson ? "你辨过的那种铜齿在空转。" : "");
    case "press": return "亮纹止在空石，暗纹沿两壁绷紧。几条虎尾一齐抽下，劲风贴地压来。";
    case "fold": return "踏罡彪蜷爪护住阵枢，石缝尚未合死，脚下两道倒影却朝相反方向游走。";
  }
}

export function frontierHint(s: State) {
  switch (frontierSurge(s)) {
    case "fork": return "循纹可知下一爪从哪面来。压住活石也能顶偏它的前爪，只怕这一下打不深，进身又要迎着回流。";
    case "lift": return "越过回流能抢到足枢，也会挨一记反震。" +
      (s.qiJourney.people.smithReward === "training"
        ? (shopPassedOn(s) ? "你在器坊拆过的阵枢" : "裴铸与你拆过的阵枢") + "，也有这股反劲。" : "") +
      (s.qiJourney.people.constructLesson ? "你学过辨枢，顺着空转的铜齿也能卸劲。" : "");
    case "press": return "两壁都是它的支点。若能接住这一扫，它就得松开一边。";
    case "fold": return "缝隙还容得一击，逼近要吃回震。两道倒影里，只有一道连着实地。";
  }
}

export function frontierAdjustment(s: State, move: Move) {
  const current = frontierSurge(s);
  if (current === "lift" && move === "strike") {
    const { damage, incoming, mark } = bank(s);
    const trained = s.qiJourney.people.smithReward === "training";
    const recoil = trained ? Math.max(0, incoming - 3) : incoming;
    const unload = trained ? "，你用器坊传下的古傀卸力法化开反震" : "";
    const cost = recoil ? `、承伤 +${recoil}` : "，反震已卸尽";
    return { damage, incoming: recoil, note: `抢入足枢，${mark}${unload}。伤害 +${damage}${cost}。` };
  }
  if (current === "lift" && move === "discern" && s.qiJourney.people.constructLesson)
    return { damage: 0, incoming: -4, note: "辨枢手法拨偏空转的铜齿，承伤 −4。" };
  if (current === "fold" && move === "strike")
    return { damage: 0, incoming: 3, note: "追进将合的石缝，回震承伤 +3。" };
  if (current === "fold" && move === "discern")
    return { damage: 0, incoming: -3, note: "踏实影避开回震，承伤 −3。" };
}

export function frontierContact(s: State, move: Move) {
  switch (frontierSurge(s)) {
    case "fork":
      if (move === "guard") return "你压下活石，回流从虎爪下顶了上去。";
      if (move === "discern") return "你循着岩缝找到了它借力的两处支点。";
      break;
    case "lift":
      if (move === "strike") return s.qiJourney.people.smithReward === "training"
        ? "你击入足枢，照拆阵枢时学的手法卸力撤腕。" : "你抢入足枢。" + bank(s).mark + "。";
      if (move === "discern" && s.qiJourney.people.constructLesson) return "你用辨枢手法拨偏铜齿，反震贴着手背滑开。";
      return "这一息过去了，前爪又沉回石槽。";
    case "fold":
      if (move === "discern") return "你踩住实影，回震擦身而过。";
      if (move === "strike") return "你再抢一击，石缝合拢的劲也传回腕上。";
      return "你留在原处，两道倒影一同散了。";
  }
}
