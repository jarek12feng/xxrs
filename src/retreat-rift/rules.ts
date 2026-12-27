import {roadInfo,roadReward} from "./old-roads";
import { learnVictoryArt,newVictoryText } from "../equipment/victory-arts";
import { passageKind } from "./passages";
import {sealEffect,seals} from "./tempering";
import { recoveryReads, recoveryInsight } from "../nascent-journey/lesson-effects";
import { isEscort } from "./tactics";
import { cartOpening } from "../nascent-journey/cart-legacy";
import { closerWin, validCloseCall, recall, type CloseCall } from "./close-call";
import { hiddenCache, ventureStake } from "./wonders";
import { collect } from "../treasures/rare";
import type { State } from "../world";
import { rareRelics, draw, signNames, learnedForm, type Sign } from "../combat";
import { insightOf } from "../field-signs/signs";
import { formReading } from "../field-signs/reading";
import { activityInterruption } from "../scene-activity";
import { foundationCap, goldenCap } from "../progression/caps";
import { nascentCap, nascentRetreatAvailable } from "../nascent-journey/growth";
import { harvestMaterials, materialText, materialStock, realmFactor } from "../economy/realm";
import { formatStones, stoneBalanceLimit } from "../economy/stones";
import { ferryInsight, ferrySkill, needsSwordRules, grounds, replay, turnLimit, type Realm, type Run, type Step } from "./encounter";

interface Base {
  realm: Realm;
  mark: number;
  seed: number;
  signs: Sign[];
  closest?: CloseCall;
}
export type Rift = Base & ({ phase: "taken" | "lost" } | { phase: "active"; personal?: true; rules?: 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13; path: Step[]; initial: number });
export type RiftAction =
  | { step: Step | "leave" | "take"; index: number }
  | { step: "burn"; index: number; confirm: true };
export const riftLife = 20 * 12;
const prizes = { blade: "bell", spring: "lamp", breath: "mirror" } as const;
export function lifePrize(s: State) {
  if (s.realm < 2 || s.limit - s.age <= riftLife || s.rift?.phase !== "active") return;
  const main = s.journey.main;
  if (main !== "blade" && main !== "spring" && main !== "breath") return;
  const key = prizes[main];
  return !s.treasures.rare?.found.includes(key) ? key : undefined;
}
const thresholds = { 1: 36, 2: 54, 3: 108 };
const level = (s: State) =>
  s.realm === 1
    ? s.foundationJourney?.cultivation
    : s.realm === 2
      ? s.outerSea?.cultivation
      : s.nascentJourney?.growth?.cultivation;
function limit(s: State) {
  if (s.realm === 1) return foundationCap(s);
  // The outer-sea ledger opens only after meeting the guide at the ferry.
  if (s.realm === 2) return s.outerSea.met ? goldenCap(s) : 0;
  return nascentCap(level(s));
}
export function riftReady(s: State) {
  return (
    !!s.realm &&
    s.adventure.step === "done" &&
    !s.shortLoops.work &&
    !s.ascension &&
    !s.adventure.rescue &&
    !activityInterruption(s) &&
    (s.realm !== 3 || nascentRetreatAvailable(s))
  );
}
function nextMark(rift: Base) {
  return rift.mark + thresholds[rift.realm];
}

/** A taken site's next threshold is public. Never inspect its next seed or cache. */
export function riftTarget(s: State) {
  const r = s.rift;
  if (!r || r.realm !== s.realm || r.phase !== "taken" || !riftReady(s)) return;
  const target = nextMark(r);
  const missing = target - level(s);
  if (missing <= 0 || target > limit(s)) return;
  return { target, missing, ground: grounds[r.realm] };
}

export function opening(s: State) {
  if (!riftReady(s)) return;
  const realm = s.realm as Realm,
    old = s.rift;
  const current = level(s);
  const gap = old?.realm === realm ? nextMark(old) - current : 0;
  const fresh = !old || old.realm !== realm || gap <= 0;
  if (!fresh && old.phase === "taken") return;
  const seed = fresh ? draw(s.seed).seed : old.seed;
  return { realm, seed, fresh, ground: grounds[realm], retry: !fresh && old.phase === "lost" };
}
export function resume(s: State) {
  const site = opening(s);
  if (!site) return;
  const a = s.rift;
  const active = a?.phase === "active" ? a : null;
  const run = replay(s, site.realm, site.seed, active?.path ?? [], active?.initial ?? s.herbs);
  return run && { ...site, run, active };
}
export function refreshedAt(s: State) {
  const v = s.rift;
  if (!v || v.phase !== "taken") return "";
  const next = nextMark(v);
  return next > [0, 600, 1200, 2400][v.realm]
    ? v.realm === 3
      ? "劫云已散，此生不再重聚。"
      : "破境后再探异象。"
    : (v.realm === 3 ? "婴元" : "修行") + "达到 " + next + " 时再现异象。";
}
// The cache is revealed only after its guardian falls. No roll on inspection or cash-out.
export function spoils(s: State, realm: Realm, seed: number, layer: number, run?: Pick<Run, "answered" | "clean" | "consecutive" | "layer" | "outcome"> & Partial<Pick<Run,"crucible"|"crossing">>) {
  const found = draw((seed ^ 0x735a6d21) >>> 0).seed;
  const spent = s.rift?.phase === "active" && s.rift.path.includes("restore");
  const cache =
    layer > 0 && s.rift?.phase === "active" && s.rift.path.includes("venture")
      ? hiddenCache(s, realm, seed)
      : undefined;
  const passage=layer>0 && s.rift?.phase==="active" ? passageKind(s.rift.path) : undefined;
  const crossing=layer>0 && run?.outcome==="win" && run.layer===layer ? run.crossing:undefined;
  const prize=crossing?.met && !spent ? roadReward(crossing.key,realm):undefined;
  const kind = spent || crossing ? -1 : passage ?? found % 3;
  const choices: Sign[] = ["edge", "rain", "root"];
  const insight = insightOf(s);
  const wanted = learnedForm(s.journey.main, s.journey.equipped ?? "", { edge: 1, rain: 1, root: 1 })?.sign;
  const sign =
    layer === 2
      ? wanted && !insight[wanted]
        ? wanted
        : choices.map((_, i) => choices[(i + found) % 3]).find((k) => !insight[k])
      : undefined;
  const amount = ([3, 8, 15][layer] + (kind===2 && passage===2 ? 4 : 0)) * realm + (prize?.cultivation??0);
  // A recovery pays only on cashing out. It cannot trigger a skill or
  // create a reserve during battle. The streak is rebuilt from the path.
  const skill = realm === 3 && layer > 0 && run?.outcome === "win" && run.layer === layer ? ferrySkill(s) : undefined;
  const full = run?.answered || run?.clean;
  const bonus = !skill ? 0 : full ? ferryInsight :
    run && run.consecutive >= recoveryReads ? recoveryInsight : 0;
  const source = run?.answered ? skill?.name : run?.clean ? "观劫悟道" : "连破三招";
  const gain = Math.max(0, Math.min(amount + bonus, limit(s) - level(s)));
  const credit = skill && gain > amount ? "（含" + source + " " + (gain - amount) + "）" : "";
  const ore = layer > 0 && kind === 0;
  const stake = cache && s.rift?.phase === "active" ? ventureStake(realm, cache.risk, s.rift.rules) : 0;
  const stones = Math.min(
    stoneBalanceLimit - s.stones,
    realmFactor(realm) * ([2, 6, 12][layer] + (ore ? 6 : 0)) - stake + (prize?.stones??0),
  );
  const baseStock = layer + (prize?.stock??0) + (layer > 0 && kind === 1 ? 3 : layer > 0 && kind === 2 && realm >= 2 ? 2 : 0);
  const room = 1e9 - materialStock(s, realm);
  const extraStock = Math.min(cache?.bonus ?? 0, Math.max(0, room - baseStock));
  const stock = Math.min(room, baseStock + extraStock + (gain < amount ? 1 : 0));
  const herbs = realm === 1 && layer > 0 && kind === 2 && !run?.crucible ? Math.min(4, 1e9 - s.herbs) : 0;
  const finding=crossing && !spent ? roadInfo(crossing.key)[crossing.met?"success":"miss"] : "";
  const discovery = finding || (realm === 3
    ? layer === 0 ? "雷光熄灭，散在云中的灵气凝成一串灵石。"
      : layer === 2 ? sign ? "劫雷在掌心烙下一道灵纹。" : "罅隙合拢前，最后一缕雷光落入你手中。"
      : ["雷珠碎开，一捧晶砂悬在云中。", "焦木裂开，紫蕴灵草在雷火里舒开叶片。", "劫云里浮出一只封着避雷符的药囊。"][kind]
    : layer === 2
      ? sign
        ? "石壁上亮起一道从未见过的灵纹。"
        : "最深处的石匣开了。"
      : layer === 0
        ? "石隙里落下一把碎灵石。"
        : [
            "石壳裂开，里头还裹着一窝晶砂。",
            "枯根下竟有新芽，药香顺袖而上。",
            "一只旧药囊浮出，封口的蜡还在。",
          ][kind]);
  const extra = crossing && !spent && crossing.met ? roadInfo(crossing.key).name : ["晶砂", "新芽", "药囊"][kind];
  const reward = [
    finding.replace(/。$/, ""),
    gain ? (realm === 3 ? "婴元" : "修行") + " +" + gain + credit : "",
    stones ? "灵石 +" + formatStones(stones) + (stake ? "（已扣护路 " + formatStones(stake) + "）" : "") : "",
    stock
      ? materialText(realm, stock) + " 株" + (stock > baseStock + extraStock ? "（含余韵化草 1 株）" : "")
      : "",
    herbs ? "灵草 +" + herbs : "",
    cache?.prize ? "灵器「" + rareRelics[cache.prize].name + "」" : "",
    sign ? "悟得「" + signNames[sign] + "」" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return { gain, stones, stock, herbs, sign, discovery, reward, extra, cache, extraStock };
}
function record(s: State, id: string, text: string) {
  s.seen = [...s.seen, id].slice(-512);
  if (text) {
    s.log.unshift({ month: s.month, kind: "story", text });
    s.log = s.log.slice(0, 180);
  }
  return s;
}
function riftLabel(realm: Realm, layer: number) {
  return grounds[realm].name + " · 第" + (layer + 1) + "重";
}

// A lineage unlock can prepend its own entry to the same action's settlement.
export function riftReport(s: State, realm: Realm, layer: number) {
  const label = riftLabel(realm, layer);
  const end = s.log.findIndex(entry => entry.month === s.month && entry.text.startsWith(label));
  return end < 0 ? s.log[0]?.text ?? "已收功" : s.log.slice(0, end + 1).reverse().map(entry => entry.text).join(" ");
}

export function actRift(input: State, a: RiftAction, id: string) {
  const site = opening(input);
  if (!a || !site || typeof a.step !== "string" || input.injury) return input;
  const { realm, seed } = site;
  const prev = input.rift;
  const active = prev?.phase === "active" ? prev : null;
  const path = active?.path ?? [];
  if (a.index !== path.length) return input;
  const initial = active?.initial ?? input.herbs;
  const move = a.step === "take" || a.step === "leave" || a.step === "burn" ? null : a.step;
  const steps = move !== null ? [...path, move] : path;
  const r = replay(input, realm, seed, steps, initial);
  if (!r || (move === null && (!active || (a.step !== "leave") !== (r.outcome === "win")))) return input;
  const s = structuredClone(input);
  if (site.fresh) s.seed = seed;
  s.herbs = r.herbs;
  const base: Base = { realm, seed, mark: level(s), signs: [...(prev?.signs ?? [])] };
  if (s.rift?.closest) base.closest = s.rift.closest;
  const label = riftLabel(realm, r.layer);
  if (a.step === "burn") {
    const prize = lifePrize(input);
    if (!prize || a.confirm !== true || r.layer !== 0) return input;
    s.limit -= riftLife;
    s.treasures.rare = collect(s.treasures.rare, prize);
    s.rift = { ...base, phase: "taken" };
    return record(s, id, label + " · 你以二十年寿元照穿石壁，隔空摄出" + rareRelics[prize].name + "。身后石门落下，其余所得留在了里面。");
  }
  if (a.step === "take") {
    const loot = spoils(s, realm, seed, r.layer, r);
    learnVictoryArt(s,r.battle,"rift");
    if (loot.cache) s.treasures.rare = collect(s.treasures.rare, loot.cache.prize);
    s.stones += loot.stones;
    s.herbs += loot.herbs;
    if (loot.stock) harvestMaterials(s, loot.stock);
    if (realm === 1) s.foundationJourney.cultivation += loot.gain;
    if (realm === 2) s.outerSea.cultivation += loot.gain;
    if (realm === 3) {
      const g = s.nascentJourney.growth;
      g.cultivation += loot.gain;
      if (g.cultivation === nascentCap(g.cultivation)) g.remainder = 0;
    }
    if (loot.sign) base.signs.push(loot.sign);
    if (r.crucible?.twin) s.thunderSeal=r.crucible.twin.form;
    if (r.crucible) s.riftSeals = [...(s.riftSeals ?? []), realm];
    const feat = closerWin(base.closest, r, s.month, realm, seed);
    if (feat) base.closest = feat;
    s.rift = { ...base, phase: "taken", mark: level(s) };
    const form =
      loot.sign &&
      learnedForm(s.journey.main, s.journey.equipped ?? "", insightOf(s))?.sign === loot.sign &&
      formReading(s, s.journey.equipped ?? "");
    return record(
      s,
      id,
      label + " · " + (r.layer === 2 ? "三重尽破" : "收功而返") + "。" + loot.reward + "。" + (r.crucible ? "逆炼成「"+seals[realm].name+"」。"+sealEffect(realm,s.thunderSeal)+"。" : "") + newVictoryText(input,s) + (form || "") + (feat ? " 记入见闻 · " + recall(feat).line : ""),
    );
  }
  if (a.step === "leave" || r.outcome === "loss") {
    const lost = r.outcome === "loss";
    if (lost) s.injury++;
    s.rift = { ...base, phase: "lost" };
    return record(
      s,
      id,
      label +
        " · " +
        (lost
          ? (r.crucible?.twin ? "双雷未尽。趁两路同式，以术法同时接引。" : r.crucible && r.crucible.opened.length < 3 ? "三窍未全，须在图示的逆引时机换招。" : "") + (r.battle.hp ? (r.limit === 6 ? "六回合已过" : r.limit+"合已过，退路合拢") : "气势耗尽") +
            "，伤势 +1。调养后可再战。"
          : "撤出异象，可整备再战。") +
        "未带出所得。" +
        (initial - r.herbs ? "耗草 " + (initial - r.herbs) + "。" : ""),
    );
  }
  // Never switch an active expedition's replay rules during a save upgrade.
  const rules = active ? active.rules : input.version >= 164 ? 13 : input.version>=154 && realm>=2 ? 12 : input.version>=153 && realm>=2 ? 11 : input.version >= 152 && realm >= 2 ? 10 : input.version >= 151 ? 9 : input.version >= 145 ? 8 : input.version >= 144 && realm===3 ? 7 : input.version >= 143 ? 6 : realm === 3 ? 5 : 2;
  const personal = active ? active.personal : input.version >= 142 && !!input.resonance;
  s.rift = { ...base, phase: "active", ...(personal ? { personal } : {}), ...(rules ? { rules } : {}), initial, path: steps };
  return record(s, id, "");
}
export function validRift(s: State, version:number = s.version) {
  const v = s.rift;
  if (
    !v ||
    typeof v !== "object" ||
    Array.isArray(v) ||
    !Number.isInteger(v.realm) ||
    v.realm < 1 ||
    v.realm > 3 ||
    v.realm > s.realm ||
    !Number.isInteger(v.mark) ||
    v.mark < 0 ||
    v.mark > [0, 600, 1200, 2400][v.realm] ||
    !Number.isInteger(v.seed) ||
    v.seed < 1 ||
    v.seed > 0xffffffff ||
    !Array.isArray(v.signs) ||
    v.signs.length > 3 ||
    !v.signs.every((x) => typeof x === "string" && Object.hasOwn(signNames, x)) ||
    new Set(v.signs).size !== v.signs.length
  )
    return false;
  const extra = Object.hasOwn(v, "closest") ? 1 : 0;
  if (extra && (!v.closest || !validCloseCall(v.closest, s.month, v.realm))) return false;
  if (v.closest && isEscort(v.closest.last) &&
      (version < 137 || v.closest.realm !== 3 || cartOpening(s) !== v.closest.last)) return false;
  if (v.realm === s.realm && !(level(s) >= v.mark)) return false;
  if (v.phase !== "active") return (v.phase === "lost" || v.phase === "taken") && Object.keys(v).length === 5 + extra;
  const personal = Object.hasOwn(v,"personal");
  if (personal && (v.personal !== true || !s.resonance || version < 142)) return false;
  const marked = Object.hasOwn(v,"rules");
  if (
    (marked && !(v.rules === 13 && version >= 164 || v.rules===12 && version>=154 && v.realm>=2 || v.rules===11 && version>=153 && v.realm>=2 || v.rules === 10 && version>=152 && v.realm>=2 || v.rules === 9 && version >= 151 || v.rules===8 && version>=145 || v.rules === 7 && version >= 144 && v.realm===3 || v.rules === 6 && version >= 143 || v.rules === 2 && version >= 131 || v.rules === 3 && version >= 138 && v.realm === 3 || v.rules === 4 && version >= 139 && v.realm === 3 || v.rules === 5 && version >= 140 && v.realm === 3)) ||
    Object.keys(v).length !== 7 + extra + Number(marked) + Number(personal) ||
    s.realm !== v.realm ||
    s.injury !== 0 ||
    !Number.isSafeInteger(v.initial) ||
    v.initial < s.herbs ||
    v.initial > 1e9 ||
    !Array.isArray(v.path) ||
    !v.path.length || (version < 141 && v.path.includes("temper")) ||
    v.path.length > turnLimit * 3 + 2 ||
    v.initial - s.herbs > v.path.length + (v.path.includes("venture") ? 1 : 0)
  )
    return false;
  try {
    if (v.mark !== level(s) || !riftReady(s)) return false;
    if (v.rules === 3 && !needsSwordRules(s)) return false;
    const r = replay(s, v.realm, v.seed, v.path, v.initial);
    return !!r && r.outcome !== "loss" && s.herbs === r.herbs;
  } catch {
    return false;
  }
}
