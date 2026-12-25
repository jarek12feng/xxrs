import { cacheTrail, hasSource } from "./hidden-cache";
import { settleResources } from "../economy";
import type { State } from "../world";
import { activityInterruption, sceneOwner } from "../scene-activity";
import { advanceMonths } from "../timeline";
import { absorb, practiceRoom } from "./field-practice";

import { siteTrial } from "./site-trial";
import { keys, sites, type Key } from "./hidden-site-content";
type Route = "keep" | "drink" | "cache";
export type Discoveries = Partial<Record<Key, Route | "attuned">>;
export type SeekCommand = {
  id: string;
  type: "seekSite";
  site: Key;
  points: number[];
  trial?: number[];
  seal?: number;
  route: Route;
};
const arts = {
  blade: ["引剑开隙", "斩去一处虚象，留下两处真形。"],
  spring: ["以木接脉", "择两处生机，以一根青藤接通。"],
  breath: ["逆息还真", "先听尽三处回音，把空响留在最后。"],
};
export function hiddenSite(s: State) {
  const main = s.journey.main;
  const owner = sceneOwner(s);
  const courtRest =
    owner === "conclave" &&
    s.version >= 146 &&
    s.realm === 2 &&
    s.conclave.location === "court" &&
    s.conclave.stage === 1;
  if (
    s.version < 145 ||
    s.realm > 2 ||
    !main ||
    !Object.hasOwn(arts, main) ||
    s.ascension ||
    s.rift?.phase === "active" ||
    activityInterruption(s) ||
    (owner && !courtRest) ||
    (s.realm === 1 &&
      s.foundationJourney.location !== "home" &&
      !(
        s.foundationJourney.location === "ferry" &&
        s.foundationJourney.cultivation < 200
      )) ||
    (s.realm === 2 && !["home", "ferry"].includes(s.outerSea.location))
  )
    return;
  const key = keys.find(
    (k) =>
      s.realm === sites[k].realm && sites[k].eligible(s) && !s.discoveries?.[k],
  );
  if (!key || (s.version < 148 && practiceRoom(s) <= 0)) return;
  const a = sites[key];
  const previous = keys
    .slice(0, keys.indexOf(key))
    .reverse()
    .find(
      (k) => s.discoveries?.[k] === "keep" || s.discoveries?.[k] === "attuned",
    );
  const focus = s.treasures.artifacts.includes("spiritPearl");
  const months = Math.max(
    1,
    a.months - (previous ? Math.ceil(a.months / 3) : 0) - (focus ? 2 : 0),
  );
  if (s.limit - s.age <= months) return;
  const challenge = siteTrial(s, key, []);
  const gain = (r: Exclude<Route, "cache">, deep = false) =>
    Math.min(
      practiceRoom(s),
      (r === "keep" ? Math.ceil(a.gain * 0.75) : a.gain) +
        (deep ? (challenge?.bonus ?? 0) : 0),
    );
  const benefit =
    main === "blade"
      ? "守后追斩增伤"
      : main === "spring"
        ? "辨后回护减伤"
        : "辨后反击卸力";
  const count = main === "blade" ? 1 : main === "spring" ? 2 : 3;
  function valid(points: number[]) {
    return (
      Array.isArray(points) &&
      points.length === count &&
      new Set(points).size === count &&
      Array.from(points).every((i) => Number.isInteger(i) && i >= 0 && i < 3)
    );
  }
  function solved(points: number[]) {
    return (
      valid(points) &&
      (count === 2
        ? Array.from(points).every((i) => a.pair.includes(i))
        : !a.pair.includes(points[count - 1]!))
    );
  }
  return {
    ...a,
    key,
    benefit,
    main,
    focus,
    months,
    previous: previous && sites[previous].gift,
    gain,
    valid,
    solved,
    count,
    challenge,
    trail: cacheTrail(s, key),
    technique: arts[main as keyof typeof arts],
  };
}
export function runSite(
  s: State,
  c: SeekCommand,
  tick: (s: State) => State,
  log: (s: State, text: string) => void,
) {
  const q = hiddenSite(s);
  if (
    !q ||
    q.key !== c.site ||
    !q.valid(c.points) ||
    (c.route === "drink" && !q.gain("drink")) ||
    !["keep", "drink", "cache"].includes(c.route) ||
    s.seen.includes(c.id)
  )
    return s;
  const won = q.solved(c.points);
  const trial =
    c.trial !== undefined ? siteTrial(s, q.key, c.trial) : undefined;
  if (c.trial !== undefined && (!won || !trial?.solved)) return s;
  if (
    c.route === "cache"
      ? s.version < 150 ||
        !trial ||
        !q.trail.ready ||
        q.trail.error ||
        c.seal !== q.trail.answer
      : c.seal !== undefined
  )
    return s;
  const duration = q.months + (trial?.months ?? 0);
  if (s.limit - s.age <= duration) return s;
  const out = advanceMonths(structuredClone(s), won ? duration : 1, {
    tick,
    interrupt: activityInterruption,
  });
  const n = out.state;
  n.seen = [...s.seen, c.id].slice(-512);
  if (out.remaining || n.status !== "alive" || n.pending || n.social.scene)
    log(n, q.name + " · 行功中断，未取机缘。");
  else if (!won) log(n, q.wrong);
  else {
    if (c.route === "cache") {
      if (settleResources(n, {}, q.trail.reward).error) return s;
      (n.discoveries ??= {})[c.site] = "cache";
      log(n, q.trail.result + "得" + q.trail.text + "。" + q.gift + "已耗尽。");
      return n;
    }
    const gain = q.gain(c.route, !!trial);
    absorb(n, gain);
    const attuned = trial && q.key === "eye" && c.route === "keep";
    (n.discoveries ??= {})[c.site] = attuned ? "attuned" : c.route;
    log(
      n,
      q.reveal +
        (trial ? trial.prize + "。" : "") +
        (attuned ? "雷纹已入火种，离照寻蜕可循纹直达。" : "") +
        (c.route === "keep" ? "留下" + q.gift + "。" : "尽炼" + q.gift + "。") +
        (gain
          ? (s.realm === 2 ? "丹元 +" : "修为 +") + gain
          : "已至瓶颈，机缘仍可带走。") +
        (c.route === "keep" ? q.trail.hint : ""),
    );
  }
  return n;
}
export function validDiscoveries(s: State, version: number) {
  if (!Object.hasOwn(s, "discoveries")) return true;
  const d = s.discoveries;
  if (
    !d ||
    version < 145 ||
    typeof d !== "object" ||
    Array.isArray(d) ||
    !Object.keys(d).length
  )
    return false;
  const minimum = {
    dew: 120,
    vein: 0,
    chamber: 200,
    furnace: 400,
    tide: 0,
    eye: 300,
    shadow: 600,
    husk: 900,
  };
  const level =
    s.realm === 0
      ? s.qi
      : s.realm === 1
        ? s.foundationJourney?.cultivation
        : s.outerSea?.cultivation;
  return Object.entries(d).every(
    ([k, r]) =>
      keys.includes(k as Key) &&
      (["keep", "drink"].includes(r) ||
        (r === "cache" &&
          version >= 150 &&
          hasSource(s, k as Key) &&
          (k !== "tide" || s.outerSea?.cleared >= 1) &&
          (k !== "eye" || s.conclave?.stage >= 1) &&
          (k !== "shadow" || s.conclave?.stage >= 2) &&
          (k !== "husk" || s.conclave?.stage >= 3)) ||
        (r === "attuned" &&
          k === "eye" &&
          version >= 146 &&
          s.conclave?.stage >= 1)) &&
      (sites[k as Key].realm < s.realm ||
        (sites[k as Key].realm === s.realm && level >= minimum[k as Key])),
  );
}
