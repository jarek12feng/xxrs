import { battleLimits } from "../combat";
import { conclaveLessons } from "../conclave/victories";
import type { State } from "../core";
import { foundationPower } from "../foundation-journey/combat";
import { conclaveFoe, conclaveResponse } from "../conclave/rules";
import { seaFoe } from "../outer-sea/rules";
export type GoldenDomain = "sea" | "conclave";
function seaImage(depth:number){return depth===1 ? "/art/puppets/tide-crab.webp":"/art/puppets/pearl-dragon.webp"}
const rivalImages: Record<string, string> = {
  顾沧遥: "/art/conclave/gu-cangyao-v1.webp",
  纪闻霜: "/art/conclave/ji-wenshuang-v1.webp",
  程砚舟: "/art/conclave/cheng-yanzhou-v1.webp",
  叶问苓: "/art/conclave/ye-wenling-v1.webp",
  章行川: "/art/review-fixes/chengyuan-envoy-v1.webp",
  陆寒松: "/art/review-fixes/duty-envoy.webp",
};
export function rivalImage(name: string) {
  return rivalImages[name]!;
}
import { earnedName } from "../techniques/earned";
import {rivalCast} from "../combat/rivals";
export function goldenCombat(s: State, domain: GoldenDomain) {
  const d = domain === "sea" ? s.outerSea.duel : s.conclave.duel;
  if (!d) return null;
  const foe =
    domain === "sea" ? seaFoe(s.outerSea.duel!.depth) : conclaveFoe(s);
  const contest = domain === "conclave" && s.conclave.duel!.kind === "contest";
  const array =
    domain === "conclave" && !contest && s.conclave.duel!.index === 1;
  return {
    id:
      domain === "sea"
        ? `sea-${s.outerSea.duel!.depth}`
        : `conclave-${s.conclave.duel!.kind}-${s.conclave.duel!.index}`,
    tell: domain === "sea" ? foe.pattern[d.turn % foe.pattern.length] : conclaveResponse(s) ?? undefined,
    turn: d.turn,
    player: d.hp,
    enemy: d.enemy,
    ...(d.rival ? {rival:rivalCast(d,foe.name,d.maxEnemy??foe.hp)} : {}),
    enemyName: foe.name,
    enemyImage: contest
      ? rivalImage(foe.name)
      : array
        ? undefined
        : domain==="sea" ? seaImage(s.outerSea.duel!.depth) : "/art/bestiary/pearl.webp",
    effect: d.effect,
    ...(d.turn ? {technique: earnedName(domain==="sea" ? s.outerSea.last : s.conclave.last)} : {}),
    enemyMax: battleLimits(d, foundationPower(s).hp, foe.hp).enemy,
    playerMax: battleLimits(d,
      foundationPower(s).hp +
      (domain === "sea"
        ? s.outerSea.pact === "share"
          ? 12
          : 0
        : s.conclave.duel!.kind === "vault" && s.conclave.route === "shelter"
          ? 16 + conclaveLessons(s).shelterHp
          : 0), foe.hp).player,
    array,
  };
}
export function goldenSnapshot(s: State, domain: GoldenDomain) {
  const o = s.outerSea,
    c = s.conclave;
  return {
    domain,
    life: s.life,
    place: domain === "sea" ? o.location : c.location,
    alive: s.status === "alive",
    pending: !!s.pending,
    combat: !!(domain === "sea" ? o.duel : c.duel),
    wins: c.wins,
    tournamentWins: c.tournament.wins,
    championEdition: c.tournament.championEdition,
    depth: domain === "sea" ? o.cleared : c.depth,
    attuned: domain === "sea" ? o.attuned : c.attuned,
    method: domain === "sea" ? o.method : c.method,
    stage: c.stage,
    injury: s.injury,
    retryAt: c.retryAt,
    prepared: domain === "sea" ? o.prepared : c.supplies,
    last: domain === "sea" ? o.last : c.last,
    seal: o.seal,
    manual: o.manual,
  };
}
export type GoldenSnapshot = ReturnType<typeof goldenSnapshot>;
export function goldenCue(
  before: GoldenSnapshot,
  after: GoldenSnapshot,
): string | null {
  if (
    before.domain !== after.domain ||
    before.life !== after.life ||
    !after.alive ||
    after.pending ||
    after.combat
  )
    return null;
  // Victories return to safety in the same settled command. No inferred animation rewards.
  if (after.depth > before.depth)
    return after.domain === "sea"
      ? "潮阵止息，沿石道回渡"
      : after.depth === 1
        ? "定神珠入手，回谷温养"
        : "传承与灵髓入手，回谷参悟";
  if(after.domain==='conclave' && after.tournamentWins>before.tournamentWins)
    return after.championEdition !== null ? `第${after.championEdition}届诸宗大比夺魁，奖赏已入袋` : '收势下台，大比晋级胜绩已记下';
  if (after.wins > before.wins)
    return after.wins === 2
      ? "收势下台，入境资格已记下"
      : "收势下台，胜绩记入名册";
  if (before.last !== after.last && before.combat && !after.combat) {
    if (after.injury > before.injury || after.retryAt > before.retryAt)
      return after.domain === "conclave" && after.retryAt > before.retryAt
        ? "收势下台，先调息养伤，半年后再试"
        : after.domain === "sea"
          ? "退回古渡，先调息养伤"
          : "退回会谷，先调息养伤";
    return after.domain === "sea"
      ? "循石道撤回，已有所得仍在"
      : "循来路收势，已有胜绩与所得仍在";
  }
  if (before.place !== after.place) {
    if (after.place === "ruins")
      return after.depth
        ? "循旧路入内府，鳞蛟仍盘在断桥后"
        : "踏入退潮外府，先看清铜蟹来势";
    if (after.place === "vault")
      return after.depth
        ? "重返归潮深处，定神珠护住识海"
        : "沿石阶入归潮，蜃母抱珠拦在阵前";
    if (before.place === "ruins" && after.place === "ferry")
      return "循石道撤回，已探明的路仍在";
    if (before.place === "vault" && after.place === "court")
      return "沿石阶回谷，已探明的路仍在";
    return null;
  }
  if (!before.prepared && after.prepared) return "行装已备妥，可以动身";
  if (after.stage > before.stage) return "丹元凝定，气息渐稳";
  if (!before.attuned && after.attuned)
    return after.domain === "sea" ? "镇潮印与灵息相合" : "定神珠融入护体灵光";
  if (before.method !== after.method && after.method !== "none")
    return "合卷调息，新法运转";
  if ((!before.seal && after.seal) || (!before.manual && after.manual))
    return !before.seal && after.seal ? "镇潮印收进行囊" : "澄息篇收进行囊";
  return null;
}

/** A short presentation of an already settled result, never an action queue. */
export function goldenPerformance(
  before: GoldenSnapshot,
  after: GoldenSnapshot,
) {
  const label = goldenCue(before, after);
  if (!label) return null;
  const kind =
    after.depth > before.depth
      ? "return"
      : after.wins > before.wins || after.tournamentWins > before.tournamentWins
        ? "victory"
        : after.stage > before.stage
          ? "breakthrough"
          : !before.attuned && after.attuned
            ? "attune"
            : before.method !== after.method
              ? "method"
              : before.combat && !after.combat && before.last !== after.last
                ? after.injury > before.injury || after.retryAt > before.retryAt
                  ? "defeat"
                  : "retreat"
                : before.place !== after.place
                  ? after.place === "ruins" || after.place === "vault"
                    ? "arrival"
                    : "retreat"
                  : !before.prepared && after.prepared
                    ? "prepare"
                    : "claim";
  return {
    kind,
    label,
    pearl:
      after.domain === "conclave" &&
      after.depth > 0 &&
      ["return", "attune"].includes(kind),
    seal:
      after.domain === "sea" &&
      after.seal &&
      ["return", "attune", "claim"].includes(kind),
    book:
      (after.domain === "sea" ? after.manual : after.depth === 2) &&
      ["return", "method", "claim"].includes(kind),
  };
}

/** Only show the current room's guardian. A cleared room cannot respawn a visual foe. */
export function goldenGuardian(s: State, domain: GoldenDomain) {
  if (s.status !== "alive" || s.pending || goldenCombat(s, domain)) return null;
  if (
    domain === "sea" &&
    s.outerSea.location === "ruins" &&
    s.outerSea.cleared < 2
  )
    return { name: seaFoe(s.outerSea.cleared + 1).name, array: false, image:seaImage(s.outerSea.cleared+1) };
  if (
    domain === "conclave" &&
    s.conclave.location === "vault" &&
    s.conclave.depth < 2
  )
    return { name: conclaveFoe(s).name, array: s.conclave.depth === 1, image:s.conclave.depth===1?undefined:"/art/bestiary/pearl.webp" };
  return null;
}
