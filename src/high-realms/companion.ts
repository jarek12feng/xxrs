import { gateForce } from "./ordeals";
import { prepareTrial } from "../economy/peers/seasons";
import { get, owns, active } from "../economy/peers/house";
import { past, bought } from "../economy/fortune";
import { cleared, crossings, separated } from "./passage";
import type { State } from "../world";
import {
  companionChronology,
  companionMilestone,
} from "../golden-story/companion";
import { freshVolume } from "../first-volume/state";
import { freshSecond } from "../second-volume/state";
import { freshHigh } from "./state";
import { page } from "./page";
import { formation } from "./formation";
import { combat } from "./combat";

export interface TidePath {
  start: number;
  due: number;
  step: "marrow" | "root" | "brew" | "storm" | "formed";
  attempts: number;
  paid: number;
  cleared: number;
  formed: number;
}
// The lotus is used up when the first cauldron is lit.
function firstLotus(s: State) {
  return ["lotusLost", "pearlPact", "suDew"].some((m) =>
    s.high!.marks.includes(m),
  );
}
type NewCultivator = (seed: number) => State;
// The NPC brings her own inventory to the same three encounters. No player
// gear, imprints, temporary buffs or injury carry over to this second body.
function faceThunder(s: State, make: NewCultivator) {
  const v = s.high!,
    t = v.tide!,
    has = (m: string) => v.marks.includes(m);
  return crossThunder(
    s,
    make,
    ((s.birthSeed ?? s.seed) + t.start + t.attempts) >>> 0,
    companionChronology(s)!.age,
    t,
    (su, h) => {
      su.journey.main = "breath";
      su.journey.known = ["breath"];
      su.foundation = 31;
      su.sense = has("suTrade") ? 54 : 41;
      su.study = 8;
      su.mastery = 9;
      su.herbs = 0;
      su.injury = has("suLoss") && t.attempts === 1 ? 1 : 0;
      su.treasures.artifacts = ["spiritPearl"];
      if (t.attempts === 1 && firstLotus(s)) h.marks.push("leaf");
      if (has("suTrade")) h.marks.push("etched");
      prepareTrial(s, "su", su);
      if (has("suHe") && !has("heDead")) h.marks.push("taughtLamp");
    },
  );
}
export function ownBody(
  s: State,
  make: NewCultivator,
  seed: number,
  age: number,
) {
  const su = make(seed);
  su.month = s.month;
  su.realm = 2;
  su.age = age;
  su.limit = 6000;
  su.qiJourney.volume = freshVolume();
  su.second = freshSecond(su);
  const h = (su.high = freshHigh(su));
  h.scene = "storm1";
  h.power = su.outerSea.cultivation = 1200;
  su.conclave.stage = 3;
  su.conclave.depth = 2;
  su.conclave.attuned = true;
  su.outerSea.seal = su.outerSea.attuned = true;
  su.itemGrowth.golden.blade = "attuned";
  su.conclave.method = "inherit";
  su.outerSea.method = "continue";
  return su;
}
export function crossThunder(
  s: State,
  make: NewCultivator,
  seed: number,
  age: number,
  t: { attempts: number; cleared: number },
  prepare: (body: State, chapter: NonNullable<State["high"]>) => void,
) {
  const su = ownBody(s, make, seed, age),
    h = su.high!;
  prepare(su, h);
  su.nascentSoul.thunder.method = "stillness";
  su.nascentSoul.thunder.practiced = true;
  su.nascentSoul.failures = t.attempts - 1;
  su.nascentSoul.brews = t.attempts;
  // Each wave has a twelve-turn cap in the shared combat engine.
  for (let turn = 0; turn < 39 && h.scene.startsWith("storm"); turn++) {
    const p = page(su);
    formation(p);
    if (h.duel) combat(p);
    const a = p.list.find(
      (a) => a.id === (h.duel ? "auto" : h.scene) && !a.blocked,
    );
    if (!a) throw Error("missing thunder action " + h.scene);
    t.cleared = Number(h.scene.at(-1)) - 1;
    a.run();
  }
  return su.nascentSoul.emerged;
}
export function startTide(s: State) {
  const v = s.high!,
    time = companionChronology(s);
  if (
    !time?.goldenAt ||
    v.tide ||
    v.marks.includes("suLearn") ||
    companionMilestone(s)?.id === 3
  )
    return;
  v.tide = {
    start: s.month,
    due: Math.max(
      time.goldenAt + 360,
      s.month + (v.marks.includes("suLoss") ? 96 : 24),
    ),
    step: "marrow",
    attempts: 0,
    paid: 0,
    formed: 0,
    cleared: 0,
  };
}
export function tideMonth(s: State, make: NewCultivator) {
  const v = s.high!,
    t = v.tide;
  if (
    !t ||
    t.formed ||
    !active(s, "su") ||
    (get(s, "su")?.wound ?? 0) > s.month ||
    s.month < t.due ||
    companionMilestone(s)?.id === 3
  )
    return;
  const has = (k: string) => v.marks.includes(k);
  const price =
    t.step === "marrow"
      ? has("suAid")
        ? 2400
        : 4800
      : t.step === "root"
        ? t.attempts === 0 && firstLotus(s)
          ? 0
          : 3600
        : t.step === "brew"
          ? 4800
          : 0;
  const home = get(s, "su");
  if (v.funds.su < price && home?.upper) {
    home.upper--;
    v.funds.su += 10000;
  }
  if (v.funds.su < price) return;
  v.funds.su -= price;
  t.paid += price;
  if (t.step === "storm") {
    t.attempts++;
    if (faceThunder(s, make)) {
      t.formed = s.month;
      t.cleared = 3;
      t.step = "formed";
      v.marks.push("suLearn");
      return;
    }
    t.due = s.month + 120;
    t.step = "marrow";
    return;
  }
  t.due = s.month + (t.step === "brew" ? 12 : t.step === "root" ? 36 : 24);
  t.step = t.step === "marrow" ? "root" : t.step === "root" ? "brew" : "storm";
}
export function tideNote(s: State) {
  const t = s.high!.tide;
  if (!t) return "";
  if (
    t.formed
      ? s.month >= (s.social.metMonth ?? 0) + 12000 - 288
      : companionMilestone(s)?.id === 3
  )
    return "旧尺封存，勘脉人已逝。";
  if (t.formed)
    return (
      "婉宁于第 " + t.formed + " 月渡过三雷，已历 " + t.attempts + " 次雷劫。"
    );
  return (
    "婉宁" +
    {
      marrow: "另寻灵髓",
      root: "已取灵髓，正寻辅药",
      brew: "两味药已齐，正候炉期",
      storm: "已得凝婴丹，正待渡劫",
      formed: "已结婴",
    }[t.step] +
    "。" +
    (t.attempts ? "上回止于第 " + (t.cleared + 1) + " 雷。" : "")
  );
}

// Qin's forge runs on her own purse and calendar. A missed thunder season
// consumes the ingredients even when the protagonist is away in retreat.
export function bladeMonth(s: State, make: NewCultivator) {
  const v = s.high!,
    t = v.bladeTrial;
  if (
    !t ||
    t.formed ||
    s.month < t.due ||
    t.attempts >= 12 ||
    (get(s, "qin")?.wound ?? 0) > s.month ||
    s.month >= 454 * 12 ||
    v.funds.qin < 9600 ||
    v.marks.some((m) => ["qinDead", "qinCut", "qinDepart"].includes(m))
  )
    return;
  v.funds.qin -= 9600;
  t.paid += 9600;
  t.attempts++;
  const help =
    bought(s, "ore", "qin") ||
    past(s, "yieldFurnace") ||
    v.marks.includes("helpedQin") ||
    v.marks.includes("qinOffer");
  const won = crossThunder(
    s,
    make,
    ((s.birthSeed ?? s.seed) + s.month * 13 + t.attempts) >>> 0,
    s.month + 46 * 12,
    { attempts: t.attempts, cleared: 0 },
    (body, h) => {
      body.journey.main = "blade";
      body.journey.known = ["blade"];
      body.foundation = 31;
      body.study = 8;
      body.sense = 43;
      body.mastery = 9;
      body.treasures.artifacts = ["tideBlade"];
      body.herbs = 0;
      body.injury =
        !help && t.attempts === 1 && v.marks.includes("qinHurt") ? 2 : 0;
      prepareTrial(s, "qin", body);
      if (help || t.attempts > 1) h.marks.push("etched");
      if (v.marks.includes("splitFire")) h.marks.push("flame");
    },
  );
  t.due = won ? s.month : s.month + 120;
  if (won) t.formed = s.month;
  s.log.unshift({
    month: s.month,
    kind: "story",
    text: won
      ? "北岭传来三声刀鸣，秦照晚结婴。"
      : "听雪的刀背裂了一道。秦照晚封炉养伤，十年后再试。",
  });
}

// A saved cursor records only completed exchanges. Rebuild at most twelve
// moves from her own seed, never from the observer's current equipment.
export function companionGate(s: State, make: NewCultivator, single: boolean) {
  const v = s.high!,
    r = v.passage!,
    qin = r.wife === "qin",
    h = (m: string) => v.marks.includes(m);
  const body = ownBody(s, make, r.seed, s.month + (qin ? 552 : 288));
  body.seed = r.seed;
  const c = body.high!;
  body.realm = 3;
  body.limit = 12000;
  body.foundation = 36;
  body.study = 10;
  body.sense = 48;
  body.mastery = 10;
  body.journey.main = qin ? "blade" : "breath";
  body.journey.known = [body.journey.main];
  body.treasures.artifacts = [qin ? "tideBlade" : "spiritPearl"];
  c.formed = qin
    ? v.bladeTrial?.formed || v.formed
    : v.tide?.formed || v.formed;
  c.power = 2400;
  c.destiny = qin ? "force" : "earth";
  c.marks = ["knock"];
  if (qin) {
    if (h("qinThunder")) c.marks.push("thunder");
    if (h("bladePlan")) c.marks.push("sharp");
    if (h("splitFire")) c.marks.push("flame");
    if (h("sharedStone")) c.marks.push("sharedStone");
  } else {
    c.marks.push("atlas");
    if (h("suTrade") || h("joined")) c.marks.push("crystal");
    if (h("pearlPact")) c.marks.push("leaf");
  }

  if (h("starGift")) c.marks.push("sharp");
  c.focus =
    r.training +
    Number(
      (r.step === 1 && !!get(s, r.wife)?.used && !past(s, "giftStone")) ||
        (r.step === 0 && owns(s, r.wife, "fire")),
    ) +
    (r.backed ? 2 : 0) +
    Number(r.wife === v.bond && past(s, "giftStone")) * 2 +
    Number(
      qin &&
        r.step === 0 &&
        (past(s, "giftHorn") ||
          bought(s, "ore", "qin") ||
          past(s, "yieldFurnace")),
    ) +
    Number(!qin && r.step === 2 && bought(s, "map", "su") && h("suOriginal"));
  const [id, name] = crossings[r.step]!;
  c.scene = id;
  c.residual = r.remaining ?? 0;
  let won = false;
  let last = "";
  const observer = page(s);
  for (let turn = 0; turn < 13; turn++) {
    const p = page(body);
    p.fight(
      id,
      name,
      name,
      gateForce(id).hp,
      gateForce(id).attack,
      (w) => {
        won = w;
        if (!w) p.b.last = qin ? "刀势散了。" : "潮声忽断。";
      },
      "",
      "array",
    );
    if (c.duel) combat(p);
    const a = p.list.find((a) => a.id === (c.duel ? "auto" : id) && !a.blocked);
    if (!a) throw Error("missing companion action");
    a.run();
    if (!turn) continue;
    if (turn <= r.turn && c.duel) continue;
    last = p.b.last;
    observer.b.cue = p.b.cue;
    if (c.duel) {
      if (!single) continue;
      r.turn = turn;
      observer.b.last = name + " · 第" + turn + "合　" + p.b.last;
      return;
    }
    r.turn = 0;
    r.seed = body.seed;
    r.backed = false;
    if (won) {
      if (c.residual) r.remaining = c.residual;
      cleared(observer);
    }
    else if (r.helped) {
      separated(observer);
    } else {
      delete r.remaining;
      observer.go(
        "otherGate",
        name +
          "受阻。" +
          (qin
            ? "听雪卡在界缝里，刀背已弯成半月。"
            : "照水盘的光在你脚边碎开了。"),
      );
    }
    const summary = name + " · " + turn + "合　" + last;
    observer.b.last = observer.b.last + "　" + summary;
    return;
  }
  throw Error("companion gate did not settle");
}
