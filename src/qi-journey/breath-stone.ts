import type { State } from "../world";
import type { MessageDraft } from "../correspondence/sources";
import { raceOwner } from "../arena/pei-path";
import { qiEnd } from "../arena/peer-dates";
import { floodMonth, floodOpening } from "./high-water";

const ways = ["stone:clinic", "stone:cart", "stone:clay"] as const;
export type StoneAction = (typeof ways)[number];
export type BreathStone = { action: StoneAction; month: number };
export const isStoneAction = (a: string): a is StoneAction =>
  ways.some((k) => k === a);

export const stoneLessons = {
  "stone:clinic": {
    label: "温蘅 · 缓息护心",
    recovery: 18,
    lead: 0,
    effect: "guard",
    cost: "回气至多 18，守势入阵",
    result:
      "你托起听息石，温蘅用药囊垫住篓底。她隔着衣袖按住你的腕脉，等那声长鸣落尽，才轻轻松手。胸口那股逆劲也随之散了。",
    echo: "小徒弟头一回自己背篓上山，过风口时停了一会儿。我以为他又喘不过气了。他回头喊了一声，师父，你走慢些，后头的人跟不上啦。",
  },
  "stone:cart": {
    label: "巩砚 · 并肩催劲",
    recovery: 6,
    lead: 12,
    effect: "strike",
    cost: "回气至多 6，先削势 12，攻势入阵",
    result:
      "你将听息石系上头车。巩砚往肩上绕了两匝粗绳。「等末车那口气。」石声一落，你与他同时发力，陷在泥里的车轮一跃而出。",
    echo: "这趟车回得早。巩砚把石头解下来，叫我带徒弟去听。小的那个一路学着车上的长鸣，竟一口气上了坡。",
  },
  "stone:clay": {
    label: "旧石座 · 听隙回元",
    recovery: 14,
    lead: 0,
    effect: "discern",
    cost: "回气至多 14，辨清首合虚实",
    result:
      "一缕气沿着旧掌印兜回来。你在两声之间松开掌根，空座竟也响了。温蘅取出一块湿泥，照着石上的气槽细细压过去。",
    echo: "照着你按过的气槽，我烧了两只陶哨。头一只摔碎了，另一只倒响。巩砚拿真石来换，小徒弟两手捂紧了，没给。",
  },
} as const;

// The first returning caravan at least three months after the flood.
// Only a spring already taken before the letter can shorten the wait.
function dates(flood: number, s: State) {
  const start = Math.ceil((flood + 3 - 6) / 9) * 9 + 6;
  const spring = s.social?.arena?.races?.spring;
  const early =
    spring && spring.month < start && raceOwner(s, "spring") === "peer";
  return { start, end: start + (early ? 9 : 18) };
}
function invitation(s: State) {
  const flood = floodOpening(s);
  if (flood === undefined) return;
  const period = dates(flood, s);
  if (
    period.end >= qiEnd ||
    !s.correspondence.letters.some(
      (l) =>
        l?.id === "stone:ask" &&
        l.received === period.start &&
        l.expires === period.end &&
        l.sender === "温蘅" &&
        l.kind === "request" &&
        l.destination === "story",
    )
  )
    return;
  return period;
}
export function hasStone(s: State) {
  return (
    Object.hasOwn(s.qiJourney ?? {}, "breathStone") ||
    Object.hasOwn(s.qiJourney?.duel ?? {}, "stoneEntry")
  );
}
export function validStone(s: State) {
  if (!hasStone(s)) return true;
  const work = s.qiJourney.breathStone;
  const { duel, node, gates, trial } = s.qiJourney;
  if (
    duel &&
    Object.hasOwn(duel, "stoneEntry") &&
    (duel.stoneEntry !== true ||
      node !== 3 ||
      gates !== 1 ||
      trial ||
      !work ||
      !isStoneAction(work.action) ||
      (duel.turn === 0 && duel.effect !== stoneLessons[work.action].effect))
  )
    return false;
  const period = invitation(s);
  return (
    !!period &&
    !!work &&
    typeof work === "object" &&
    !Array.isArray(work) &&
    Object.keys(work).length === 2 &&
    isStoneAction(work.action) &&
    Number.isSafeInteger(work.month) &&
    work.month >= period.start &&
    work.month <= s.month &&
    !s.correspondence.letters.some(
      (l) =>
        (l?.id === "stone:gone" && l.received !== period.end) ||
        (l?.id === "stone:echo" && l.received !== work.month + 3),
    ) &&
    work.month < qiEnd &&
    (work.action === "stone:clay"
      ? work.month >= period.end
      : work.month < period.end &&
        !s.correspondence.letters.some((l) => l?.id === "stone:gone"))
  );
}
export function pastStone(s: State) {
  const q = s.qiJourney;
  return (
    !!s.realm ||
    s.month >= qiEnd ||
    q.gates >= 2 ||
    (q.gates === 1 && q.essence)
  );
}
export function stoneVisit(s: State) {
  const q = s.qiJourney;
  if (
    pastStone(s) ||
    q.node ||
    q.cultivation.work ||
    s.adventure.step !== "done" ||
    s.qi < 120
  )
    return;
  const period = invitation(s);
  if (!period || period.start > s.month) return;
  const work = q.breathStone;
  const late = (work?.month ?? s.month) >= period.end;
  return {
    late,
    remaining: Math.max(0, period.end - s.month),
    title: work ? "听息石旧事" : late ? "温蘅留下的泥样" : "温蘅的急信",
    lesson: work && stoneLessons[work.action],
  };
}
// The stone remains with its recipient even if the player later learns from the seat.
export function stoneOnCart(s: State) {
  const work = s.qiJourney.breathStone;
  if (work) return work.action !== "stone:clinic";
  return s.correspondence.letters.some((l) => l.id === "stone:gone");
}
export function stoneError(s: State, action: StoneAction) {
  const visit = stoneVisit(s);
  if (!visit || visit.lesson) return "此处已无待取的听息石";
  if (visit.late !== (action === "stone:clay"))
    return visit.late ? "巩砚已经取走听息石" : "石座尚被压住";
  return "";
}
export function stoneMail(
  s: State,
  before: State | undefined,
  floodArriving: boolean,
): MessageDraft[] {
  if (
    !before ||
    before.life !== s.life ||
    before.month >= s.month ||
    before.realm ||
    s.realm ||
    s.status !== "alive" ||
    !before.qiJourney.cultivation.middle
  )
    return [];
  const base = {
    sender: "温蘅",
    destination: "story",
    reliability: "personal",
  } as const;
  const crossed = (month: number) => before.month < month && month <= s.month;
  const work = before.qiJourney.breathStone;
  if (work) {
    const received = work.month + 3;
    return crossed(received) && received < qiEnd
      ? [
          {
            ...base,
            id: "stone:echo",
            received,
            expires: null,
            kind: "reply",
            title: "药童捎来的回音",
            body: stoneLessons[work.action].echo,
          },
        ]
      : [];
  }
  if (pastStone(before)) return [];
  const flood = floodArriving ? floodMonth(before) : floodOpening(before);
  if (flood === undefined) return [];
  const { start, end } = dates(flood, s);
  if (end >= qiEnd) return [];
  const out: MessageDraft[] = [];
  if (crossed(start)) {
    const old =
      before.adventure.rescueChoice === "roots"
        ? "上回你护住的细根，已经抽芽了。"
        : before.qiJourney.commissions.includes("herbs")
          ? "你送来的草，两个小家伙都养活了。"
          : "还记得药庐门前那两个小的么？";
    out.push({
      ...base,
      id: "stone:ask",
      received: start,
      expires: end,
      kind: "request",
      title: "涧边有块石头，劳你托一把",
      body:
        old +
        "小徒弟一上坡就乱了气。我想借山洪冲出来的听息石教他吐纳，独自搬不动。来听松山下药车旁找我吧。" +
        (end - start === 9
          ? "巩砚拿春眼的药草雇了人，下趟车回坊就要取石。"
          : "再过两趟车，巩砚就要把石头运走了。"),
    });
  }
  if (crossed(end) && (out.length || invitation(before)))
    out.push({
      ...base,
      id: "stone:gone",
      received: end,
      expires: null,
      kind: "news",
      title: "头车上多了一声长鸣",
      body: "巩砚先把听息石运走了。倒是石头底下，竟有一双手印，石面都磨亮了。我按了块泥样留在听松山下药车旁。你听，风一过，它也响。",
    });
  return out;
}
