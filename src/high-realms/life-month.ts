import { prepareTrial } from "../economy/peers/seasons";
import { get, burn } from "../economy/peers/house";
import { draw } from "../combat";
import { breakthroughDetails, goldenChance } from "../progression/breakthrough";
import type { State } from "../world";
import { page } from "./page";
import { combat } from "./combat";
import { ownBody, crossThunder } from "./companion";
import { life, type Life, type Pupil, type Lives } from "./lives";
type Make = (seed: number) => State;
type Frost = NonNullable<Lives["frost"]>;
type Lamp = NonNullable<Lives["lamp"]>;

// Different private streams. Closing a menu or changing the player's next
// combat draw cannot reroll a breakthrough that is already scheduled.
function seed(s: State, r: Life, salt: number) {
  return draw(
    ((s.birthSeed ?? s.seed) ^
      Math.imul(r.since + salt, 2654435761) ^
      Math.imul(r.attempts + 1, 2246822519)) >>>
      0,
  ).seed;
}
function gold(
  foundation: number,
  training: number,
  attempts: number,
  main: string,
) {
  return goldenChance({
    foundation,
    injury: 0,
    journey: { main },
    growth: { training: { [main]: training } },
    goldenCore: {
      site: "repaired",
      guard: false,
      attempts,
      champion: "none",
      pills: 1,
    },
    foundationJourney: {
      cultivation: 600,
      condensation: true,
      epilogue: true,
      won: ["culmination"],
    },
  });
}
function pay(r: Life, n: number) {
  if (r.cash < n) return false;
  r.cash -= n;
  r.spent += n;
  return true;
}
function wait(s: State, r: Life, stage: Life["stage"], months: number) {
  r.stage = stage;
  r.due = s.month + months;
}
function lampMonth(s: State, r: Lamp) {
  if (r.stage === "retreat") {
    const chance = gold(8, 1, r.attempts, "breath");
    r.medicine = "used";
    r.attempts++;
    if (draw(seed(s, r, 19)).value * 100 < chance) {
      r.made = s.month;
      r.end = 4920;
      r.stage = "settled";
      return "古渡传来丹鸣。罗敬川已凝丹，药瓶空了。";
    }
    wait(s, r, "recovery", 36);
    return "罗敬川炉火忽熄，主药化尽。他把验脉灯押给了丹师。";
  }
  if (r.stage === "recovery") {
    wait(s, r, "seeking", 12);
    return "";
  }
  if (!pay(r, 1200)) {
    r.cash += 240;
    wait(s, r, "seeking", 12);
    return "";
  }
  r.medicine = "held";
  wait(s, r, "retreat", 18);
  return "古渡丹师又为罗敬川开了一炉。";
}
function trainBody(body: State, r: Frost | Pupil) {
  const pupil = "art" in r;
  body.name = pupil ? "沈砚舟" : "骆清商";
  body.social.gender = pupil ? "male" : "female";
  body.path = pupil && r.art === "blade" ? "sword" : "wood";
  body.journey.main = pupil ? r.art : "breath";
  body.journey.known = [body.journey.main];
  body.foundation = pupil ? 18 + r.gift + (r.instruction ? 5 : 0) : 26;
  body.mastery = pupil ? 6 + r.gift : 9;
  body.study = 8;
  body.herbs = 0;
  body.sense = pupil ? 34 + 2 * r.gift : r.copper ? 54 : 38;
  body.treasures.artifacts = [
    pupil && r.art === "blade" ? "tideBlade" : "spiritPearl",
  ];
  const v = body.high!;
  if (pupil ? r.instruction : r.copper) v.marks.push("etched");
  if (pupil ? r.mission === "returned" : r.spring) v.marks.push("taughtLamp");
}
// The disciple has six months to reach the ford and take its formation.
function contestFord(s: State, r: Pupil, make: Make) {
  const body = ownBody(s, make, seed(s, r, 79), s.month - r.since + 192);
  trainBody(body, r);
  const chapter = body.high!;
  chapter.scene = "seals";
  chapter.power = body.outerSea.cultivation = Math.min(
    1200,
    300 + Math.floor((s.month - r.golden) * 1.4),
  );
  if (r.made) {
    body.realm = 3;
    body.limit += 6000;
    chapter.power = 0;
    chapter.scene = "lands";
  }
  let outcome: boolean | undefined;
  for (let i = 0; i < 13 && outcome === undefined; i++) {
    const p = page(body);
    const a = p.fight(
      "ford",
      "截住回潮",
      "照霜门渡阵",
      435,
      54,
      (w) => {
        outcome = w;
      },
      "",
      "array",
    );
    if (!chapter.duel) a.run();
    else {
      combat(p);
      const auto = p.list.find((x) => x.id === "auto");
      if (!auto) throw Error("missing ford action");
      auto.run();
    }
  }
  if (outcome === undefined) throw Error("unsettled ford");
  return outcome;
}
function tribulation(s: State, r: Frost | Pupil, make: Make) {
  const pupil = "art" in r;
  const trial = { attempts: ++r.attempts, cleared: 0 };
  const won = crossThunder(
    s,
    make,
    seed(s, r, pupil ? 23 : 37),
    pupil ? s.month - r.since + 192 : 2040 + s.month,
    trial,
    (body, v) => {
      trainBody(body, r);
      v.focus = Math.min(4, r.attempts - 1);
      const id = pupil ? "student" : "sect";
      prepareTrial(s, id, body);
      if (burn(s, id)) v.focus += 2;
    },
  );
  r.waves = won ? 3 : trial.cleared;
  const name = pupil ? "沈砚舟" : "骆清商";
  if (won) {
    r.made = s.month;
    r.end += 6000;
    r.stage = "settled";
    return name + "渡过三雷，婴成出窍。";
  }
  wait(s, r, "recovery", 120);
  return name + "止于第" + (1 + r.waves) + "雷，丹力散尽，须养伤十年。";
}
function frostMonth(s: State, r: Frost, make: Make) {
  if (r.stage === "retreat") return tribulation(s, r, make);
  if (r.stage === "recovery") {
    wait(s, r, "seeking", 12);
    return "";
  }
  if (!r.lastNeedle) {
    wait(s, r, "seeking", 12);
    return "";
  }
  const cost = r.stage === "brewing" ? 4800 : 8400;
  if (!pay(r, cost)) {
    r.cash += 1200;
    wait(s, r, r.stage, 12);
    return "";
  }
  if (r.stage === "brewing") {
    wait(s, r, "retreat", 18);
    return "照霜门丹烟起。骆清商封了炉室，门前只留一根针。";
  }
  wait(s, r, "brewing", 36);
  return "骆清商买下灵髓与辅药，撤去讲席，闭门炼丹。";
}
function studentMonth(s: State, r: Pupil, make: Make) {
  if (
    r.stage === "seeking" &&
    r.golden &&
    !r.legacy &&
    s.month - r.golden >= 120
  ) {
    r.legacy = s.month;
    r.due = s.month + 12;
    return "无名渡寄来两张手印。砚舟在小的那张旁边写着：“我也收徒了。”";
  }
  if (r.stage === "retreat") {
    if (r.golden) return tribulation(s, r, make);
    const core = !!r.foundation;
    const chance = core
      ? gold(9 + r.gift, r.instruction ? 3 : 1, r.goldenAttempts, r.art)
      : breakthroughDetails(
          {
            foundation: r.gift + 3 + (r.instruction ? 7 : 0),
            mastery: r.gift,
            injury: 0,
            story: { luchi: "", trust: 0 },
          },
          true,
        ).chance;
    const num = core ? ++r.goldenAttempts : ++r.foundationAttempts;
    if (draw(seed(s, r, (core ? 200 : 100) + num)).value * 100 >= chance) {
      wait(s, r, "recovery", core ? 48 : 18);
      return (
        "砚舟第" +
        num +
        "次" +
        (core ? "凝丹" : "筑基") +
        "未成。“师父，药用完了。我养好伤再来。”"
      );
    }
    if (core) {
      r.golden = s.month;
      r.end += 3600;
    } else {
      r.foundation = s.month;
      r.end += 1200;
    }
    wait(s, r, "seeking", 12);
    return core
      ? "古渡丹霞落水。砚舟送来第一道丹火，正是你教的起手式。"
      : "砚舟筑基了。信上洇着一圈水痕。“师父，今日渡水肯听我了。”";
  }
  if (r.stage === "recovery") {
    wait(s, r, "seeking", 12);
    return "";
  }
  const level = r.golden ? 2 : r.foundation ? 1 : 0;
  const price = [240, 2400, 13200][level]!;
  const period = [132, 468, 744][level]!;
  const pace =
    (r.art === "spring" ? 0.8 : r.art === "blade" ? 1.06 : 0.94) -
    r.gift * 0.025 -
    (r.instruction ? 0.09 : 0);
  const ready =
    (r.golden || r.foundation || r.since) + Math.round(period * pace);
  if (s.month < ready || r.cash < price) {
    const income = [28, 120, 480][level]!;
    r.cash += r.art === "blade" ? income - 8 : income;
    wait(s, r, "seeking", 12);
    return "";
  }
  pay(r, price);
  wait(s, r, "retreat", level === 2 ? 54 : 12);
  return (
    "砚舟备齐" + ["筑基丹", "凝丹主药", "化婴灵材"][level] + "，封了洞府。"
  );
}
export function advanceLives(s: State, make: Make) {
  const l = s.high!.lives;
  if (!l) return;
  for (const k of ["lamp", "frost", "student"] as const) {
    const r = l[k];
    if (!r || r.passed || r.stage === "executed") continue;
    const name =
      k === "student" ? "沈砚舟" : k === "lamp" ? "罗敬川" : "骆清商";
    let text = "";
    if (s.month >= r.end) {
      r.passed = s.month;
      r.stage = "dead";
      if ("mission" in r && r.mission === "away") r.mission = "missed";
      text =
        name +
        "寿尽。" +
        (k === "student"
          ? "渡口送回了那卷旧经。"
          : k === "lamp"
            ? "灯下只余一段旧影。"
            : "照霜门封起了她的针匣。");
    } else if ("mission" in r && r.mission === "away") {
      if (s.month >= r.back) {
        const won = contestFord(s, r, make);
        r.mission = won ? "returned" : "missed";
        text = won
          ? "砚舟抢在封渡前定住了回潮，给同门留下护婴的阵眼。"
          : "照霜门封住了阵眼。砚舟把折断的旗杆放下。“最后那道潮，我没能拦住。”";
      }
    } else if (
      r.due <= s.month &&
      (get(s, k === "frost" ? "sect" : k)?.wound ?? 0) <= s.month &&
      !["settled", "held", "disabled", "exiled"].includes(r.stage)
    ) {
      text =
        k === "lamp"
          ? lampMonth(s, l.lamp!)
          : k === "frost"
            ? frostMonth(s, l.frost!, make)
            : studentMonth(s, l.student!, make);
    }
    if (text) s.log.unshift({ month: s.month, kind: "story", text });
  }
}
export function beginLives(s: State, old: State) {
  const v = s.high!,
    has = (k: string) => v.marks.includes(k);
  if (
    old.high!.scene === "chase" &&
    v.scene === "ash" &&
    s.month < 1320 &&
    !v.lives?.lamp
  ) {
    const caught = has("lamp"),
      paid = !caught && !has("print");
    const l = (v.lives ??= {});
    l.lamp = {
      ...life(s, 240, 1320),
      stage: caught ? "held" : paid ? "retreat" : "seeking",
      medicine: paid ? "held" : "none",
      evidence: false,
    };
    if (paid) l.lamp.due = s.month + 24;
  }
  const a = v.lives?.lamp;
  if (a?.stage === "held" && v.scene !== "ash") {
    a.stage = "exiled";
    a.evidence = true;
  }
  if (
    (v.scene === "trade" || old.high!.scene === "trade") &&
    !v.lives?.frost &&
    s.month < 3960
  ) {
    const l = (v.lives ??= {});
    const r = (l.frost = {
      ...life(s, v.funds.sect, 3960),
      lastNeedle: 0,
      copper: has("debt") && v.rival === "sect",
      payment: 0,
      spring: false,
    });
    v.funds.sect = 0;
    if (!has("print") && pay(r, 2400)) r.payment = 2400;
  }
  const f = v.lives?.frost;
  if (f && !f.passed) {
    if (!f.lastNeedle && (has("tradedShell") || has("sharedDraft"))) {
      f.lastNeedle = s.month;
      wait(s, f, "seeking", 12);
    }
    if (
      old.high!.scene === "valley" &&
      v.scene === "lands" &&
      has("widow") &&
      !f.spring &&
      f.stage !== "retreat" &&
      f.stage !== "brewing" &&
      pay(f, 3600)
    )
      f.spring = true;
  }
}
