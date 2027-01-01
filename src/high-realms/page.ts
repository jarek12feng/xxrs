import { guardianFor } from "../combat/guardians";
import { lotusWindow } from "./tide-blade";
import { beforeRetreat } from "../abode/seasons";
import { retreatTerms, horizon, schoolRetreat } from "./retreat";
import { lostUse, past } from "../economy/fortune";
import { cash, transfer, short, remember } from "../economy/holdings";
import { formationCost, type Desk } from "../economy/market";
import type { State } from "../world";
import { draw, startRealmBattle, openRival } from "../combat";
import { readiness } from "../combat/game";
import type { MusicCue } from "../local-music";
import {
  artifactReady,
  equipmentControl,
  artifactIds,
} from "../equipment/control";
import { companionMilestone } from "../golden-story/companion";
import { wardHint } from "./ordeals";
import { trialBeat } from "../combat";
import { realmPressure } from "../realm-pressure";
import { opposition } from "./opposition";
import { formatLifeMonths } from "../progression/cultivation";
import { deadlines } from "./contested";
import { flags } from "./state";
export type Flourish = {
  art?: "blade" | "spring" | "breath";
  tool?: import("../economy/holdings").Vessel;
};
export type Choice = {
  flourish?: Flourish;
  schoolForm?: Flourish["art"];
  id: string;
  text: string;
  hint: string;
  prediction?: string;
  travelNotice?: string;
  advice?: string;
  blocked: string;
  run: () => void;
  months: number;
  point?: [number, number];
  practice?: number;
  section?: Desk;
  side?: boolean;
  price?: number;
  quoteOnly?: boolean;
  reserveCrop?: boolean;
  funding?: { work: string; need: number };
  fundWindow?: number;
  foe?: Enemy;
};
export type Enemy = {
  name: string;
  hp: number;
  attack: number;
  kind: "human" | "beast" | "array";
  stage: number;
  realm: 2 | 3;
  finish: (win: boolean) => void;
};
export const items = {
  tideSeal: "镇潮印",
  spiritPearl: "定神珠",
  tideBlade: "潮纹剑",
};
export const arts = { blade: "听松剑经", spring: "长春诀", breath: "归元息" };
export function page(s: State) {
  const v = s.high!,
    b = s.qiJourney.volume!,
    q = s.foundationJourney,
    main = s.journey.main as keyof typeof arts;
  const frame = {
    puzzle: undefined as
      | (import("./puzzles").Board & { help: string; failures: number })
      | undefined,
    art: "",
    title: "",
    story: "",
    actor: "",
    background: "",
    tell: "",
    publicTell: undefined as import("../combat/types").Move | undefined,
    cast: undefined as import("../combat/signs").VisibleCast | undefined,
    reading: "",
    outlook: "",
    tidings: "",
    motion: "",
    music: "home" as MusicCue,
  };
  const list: Choice[] = [];
  const has = (m: string) => v.marks.includes(m);
  function mark(...keys: string[]) {
    for (const k of keys) {
      if (!flags.includes(k)) throw Error(k);
      if (!has(k)) v.marks.push(k);
    }
  }
  const su = has("suLearn")
    ? s.month < (s.social.metMonth ?? 0) + 12000 - 288
    : companionMilestone(s)?.id !== 3;
  const qinEnd =
    12 *
    ((v.bladeTrial ? !v.bladeTrial.formed : has("qinHurt") && !has("qinOffer"))
      ? 454
      : 954);
  const qin =
    !has("qinDead") && !has("qinCut") && !has("qinDepart") && s.month < qinEnd;
  const he =
    !has("heDead") &&
    !has("heClosed") &&
    s.month < 12 * (has("wick") ? 950 : 450);
  function show(
    title: string,
    story: string,
    background: string,
    actor = "",
    music: MusicCue = "home",
  ) {
    Object.assign(frame, { title, story, background, actor, music });
  }
  function go(scene: string, text = "", ...keys: string[]) {
    delete v.trip;
    v.scene = scene;
    b.last = text;
    mark(...keys);
    v.tries = 0;
  }
  const [furnace, valley, stele] = deadlines({ v, has });
  const atPool = s.realm === 2 && ["pactPort", "pool"].includes(v.scene);
  const canTakeBlade = atPool && !has("blade") && v.due - s.month === lotusWindow;
  const deadlinesHere: [number, string][] =
    s.realm === 2
      ? atPool && !has("lotusLost")
        ? [[v.due, "将错过净莲首采"]]
        : []
      : v.thunderBy !== undefined
        ? [
            [v.thunderBy, "雷眼收网"],
            [v.gateBy ?? v.thunderBy + 420, "旧闸封石"],
          ]
        : ([
            [furnace, "天炉封闭"],
            [valley, "药谷改道"],
            [stele, "碑林封山"],
          ].filter((_, i) => !has(["stars", "spring", "well"][i]!)) as [
            number,
            string,
          ][]);
  function workWindow(months: number) {
    const dates: [number, string][] = [...deadlinesHere];
    if (v.scene === "auction") dates.push([s.estate?.auction ?? s.month + 6, "铜骨落槌"]);
    if (v.scene === "assembly" && s.outerSea.notice != null) dates.push([s.outerSea.notice + 600, "诸宗会"]);
    if (v.diveBy) dates.push([v.diveBy, "归潮之约"]);
    if (s.estate?.due) dates.push([s.estate.due, "听雪炉期"]);
    const next = dates.filter(([due]) => due >= s.month).sort(([a], [b]) => a - b)[0];
    if (!next) return "";
    const left = next[0] - s.month - months;
    return left < 0 ? "" : " · 距" + next[1].replace(/^将错过/, "") + "余 " + left + " 月";
  }
  function add(
    id: string,
    text: string,
    hint: string,
    run: () => void,
    blocked = "",
    months = 0,
  ) {
    // For the stele show the full risk before committing. The command still
    // settles only the actual duration. A warning must not reveal the answer.
    const elapsed = months;
    if (id === "verify" && v.scene === "stele" && !v.trip && !v.raid) months = 4;
    const missed =
      months &&
      deadlinesHere
        .filter(([due]) => s.month <= due && s.month + months > due)
        .map(([, name]) => name);
    const end = s.month + months;
    const risk = months
      ? [
          v.scene === "auction" &&
            end > (s.estate?.auction ?? s.month + 6) &&
            "铜骨将落槌",
          v.diveBy && s.month <= v.diveBy && end > v.diveBy && "将误归潮之约",
          qin && end >= qinEnd && "恐再见不到照晚",
          su &&
            end >=
              (s.social.metMonth ?? 0) +
                (has("suLearn") ? 12000 : 6000) -
                288 &&
            "恐再见不到婉宁",
          canTakeBlade && id !== "embryo" && "将错过取剑胚",
          ...(missed || []),
        ]
          .filter(Boolean)
          .map((line) => " · " + line)
          .join("")
      : "";
    const debt = s.estate?.due;
    const late =
      debt && s.month <= debt && s.month + months > debt
        ? " · 将误听雪炉期"
        : "";
    const a: Choice = {
      id,
      text,
      hint: hint + (/^work\d+$/.test(id) ? workWindow(months) : "") + risk + late + (months && months >= s.limit - s.age ? " · 将耗尽余寿" : ""),
      blocked,
      months: elapsed,
      run,
    };
    list.push(a);
    return a;
  }
  function next(
    id: string,
    text: string,
    to: string,
    last = "",
    ...keys: string[]
  ) {
    return add(id, text, "", () => go(to, last, ...keys));
  }
  function cost(price: number) {
    return short(s, price);
  }
  function buy(
    id: string,
    text: string,
    price: number,
    months: number,
    hint: string,
    run: () => void,
  ) {
    const choice = add(
      id,
      text,
      cash(price) + " · " + hint,
      () => {
        transfer(s, -price);
        run();
      },
      cost(price),
      months,
    );
    choice.price = price;
    return choice;
  }
  function roll() {
    const r = draw(s.seed);
    s.seed = r.seed;
    return Math.floor(r.value * 100);
  }
  function fight(
    id: string,
    text: string,
    name: string,
    vigor: number | readonly [current: number, former: number],
    attack: number,
    finish: (win: boolean) => void,
    hint = "败退伤身，可再战",
    kind: Enemy["kind"] = "human",
  ) {
    // In-flight v194 battles keep the exact cap they opened with. Do not
    // accept an arbitrary saved cap or give a fresh opponent the old one.
    const d = v.duel;
    const hp = typeof vigor === "number" ? vigor :
      d?.source === id && d.maxEnemy === vigor[1] * d.enemyScale! ? vigor[1] : vigor[0];
    const foe: Enemy = {
      name,
      hp,
      attack: attack - (s.realm === 3 ? 18 : 12),
      finish,
      kind,
      ...opposition(s, id, name, hp),
    };
    const pressure = realmPressure(s, foe);
    const beat = trialBeat(id, 0);
    const warning = beat && "当心" + beat.name;
    const method = !pressure.uncovered || foe.realm !== s.realm ? "" :
      v.focus >= 2 ? "推演已抵一阶，仍须另寻助力" :
      (v.focus ? "再推演一重" : "推演两重") + "可抵一阶" +
      (pressure.uncovered === 1 && !pressure.methods.includes("二阶灵器") ? "，二阶灵器也可" : "");
    const a = add(
      id,
      text,
      [pressure.gap && pressure.description, method, wardHint(s, id), warning, hint].filter(Boolean).join(" · "),
      () => {
        const life = readiness(s).hp;
        v.duel = {
          ...startRealmBattle(s, v.scene.startsWith("storm") && v.residual ? v.residual : life, hp, foe.realm),
          ...(v.residual && !v.scene.startsWith("storm") ? {hp: Math.min(life,v.residual)} : {}),
          cadence: "",
          flow: "open",
          ...openRival(s.version, name),
          name,
          roll: roll(),
          source: id,
          effect: "",
        };
        v.residual = 0;
        b.cue = "guard";
        b.last = id === "north" && !v.tries ? "水滴离剑，满台潮水悬在半空。贺崇迎着潮头递出一剑。" :
          id === "seals" ? "六印离壁，你的金丹也随之一震。" :
          guardianFor(name, id)?.arrival ?? (kind === "human" ? name + "已起势。" : name + "压了下来。");
      },
      s.injury >= 3 && v.scene !== "rescue" ? "先疗伤" : "",
    );
    a.foe = foe;
    return a;
  }
  function equip(tool: (typeof artifactIds)[number]) {
    const old = s.treasures.artifacts;
    if (lostUse(s, tool) || !artifactReady(s, tool)) return false;
    s.treasures.artifacts = [...new Set([...old, tool])];
    if (equipmentControl(s).error) s.treasures.artifacts = [tool];
    if (equipmentControl(s).error) {
      s.treasures.artifacts = old;
      return false;
    }
    return true;
  }
  function train(target: number, to: string) {
    const { need, mature, sword, local, ordinary, quick, bloom, rapidBloom, study, rapidStudy } =
      retreatTerms(s, target);
    const preview = (time: number, gain = 0, saved = bloom, imprint = study) =>
      (sword ? " · 八胜引剑入阵" : "") +
      (saved ? " · 梨枝省" + saved + "月" : "") +
      (imprint ? " · " + imprint : "") +
      horizon(s, time, mature, gain) +
      beforeRetreat(s, time);
    const settle = (text: string, saved = bloom, imprint = study) => {
      v.power = target;
      if (s.realm === 2) s.outerSea.cultivation = target;
      if (saved) mark("firstBloom");
      go(to, text + (saved ? " 梨枝引路，早了" + saved + "个月出关。" : "") +
        (imprint ? " " + imprint + "。" : ""));
      b.cue = "routine-cultivate";
    };
    const blade =
      main === "blade" && has("windTheory") && !has("witnessName") && !s.injury;
    const spring = main === "spring" && has("root") && !has("rootUsed");
    const breath = main === "breath" && has("map") && !has("splitStudy");
    for (const rapid of [false, true]) {
      const months = rapid ? quick : ordinary;
      const {
        coin: price,
        upper,
        term,
      } = rapid ? formationCost(s, months) : { coin: 0, upper: 0, term: "" };
      const action = add(
        rapid ? "fast" : "grow",
        rapid ? "灵阵行功" : "闭关行功",
        (s.realm === 2 ? "丹元" : "婴元") +
          "至 " +
          target +
          (rapid && ordinary > months
            ? " · 省" + formatLifeMonths(ordinary - months)
            : "") +
          preview(months, 0, rapid ? rapidBloom : bloom, rapid ? rapidStudy : study) +
          (upper
            ? " · 耗" + upper + "上品"
            : price
              ? " · 耗" + cash(price) + term
              : local
                ? " · 借洞府灵气"
                : ""),
        () => {
          if (rapid) transfer(s, -price, -upper);
          settle(
            "收功出关，已过" + formatLifeMonths(months) + "。",
            rapid ? rapidBloom : bloom,
            rapid ? rapidStudy : study,
          );
        },
        rapid && months >= ordinary ? "洞府行功更合宜" : short(s, price, upper),
        months,
      );
      if (price) action.price = price;
    }
    const school = schoolRetreat(s, ordinary, mature);
    if (school) {
      const months = ordinary - school.saved;
      const action = buy(
        "schoolRetreat",
        school.text,
        school.price,
        months,
        "婴元至 " + target + " · " + school.benefit + " · 省" +
          formatLifeMonths(school.saved) + preview(months, school.life),
        () => settle(school.finish()),
      );
      if (main === "spring" && s.abode?.fruit === 1) action.reserveCrop = true;
      if (school.blocked) action.blocked = school.blocked;
      else if (months >= s.limit - s.age) action.blocked = "余寿不足，须先出关";
    }
    if (s.realm === 2 && need > 0 && target >= 899) {
      const time = ordinary + 60 * 12;
      add(
        "nurture",
        target === 899 ? "温火养丹，细演六印" : "温火养丹，静听雷息",
        "多用六十年 · 出关增寿十年，下场推演至四重" + preview(time, 120),
        () => {
          s.limit += 10 * 12;
          v.focus = 4;
          settle(target === 899 ? "六道印痕一一落回掌心，鬓边的白发褪了几缕。" : "你睁开眼。天雷尚未落下，掌心已有一道电光。");
        },
        time >= s.limit - s.age ? "余寿不足，须先出关才能增寿" : "",
        time,
      );
    }
    if (s.realm === 3 && ordinary > mature && ordinary > 24 && !past(s, "usedRush")) {
      const time = Math.max(mature, ordinary - Math.min(96, Math.floor(ordinary * 0.32)));
      const rush = add(
        "rushCrystal",
        "燃晶破关",
        "耗一极品 · 省" + formatLifeMonths(ordinary - time) + "，只此一次" + preview(time),
        () => {
          transfer(s, 0, 0, -1);
          remember(s, "usedRush");
          settle("玉屑落满双肩。出关时，山中已过了" + formatLifeMonths(time) + "。");
        },
        short(s, 0, 0, 1),
        time,
      );
      rush.side = true;
      rush.section = "传承";
    }
    if (ordinary > mature && ordinary > 10 && (blade || spring || breath)) {
      const price = breath ? 7200 : 0;
      const saved = Math.min(ordinary - mature, Math.floor(ordinary * (blade ? 0.3 : spring ? 0.2 : 0.24)));
      const time = ordinary - saved;
      add(
        "insight",
        blade
          ? "趁剑意未散，收锋入丹"
          : spring
            ? "炼活根入丹窍"
            : "依潮图开双流",
        (blade
          ? "用去夺魁剑意"
          : spring
            ? "耗唯一活根"
            : "七十二中品") + " · 省" + formatLifeMonths(saved) + preview(time),
        () => {
          mark(blade ? "witnessName" : spring ? "rootUsed" : "splitStudy");
          transfer(s, -price);
          settle(
            blade
              ? "最后一剑收入心口。"
              : spring
                ? "活根化去，丹窍中涌出一道新绿。"
                : "两股潮息同时归窍。",
          );
        },
        cost(price),
        time,
      );
    }
  }
  return {
    s,
    v,
    b,
    q,
    main,
    frame,
    list,
    show,
    go,
    add,
    next,
    buy,
    cost,
    mark,
    has,
    roll,
    fight,
    train,
    equip,
    su,
    he,
    qin,
  };
}
export type Page = ReturnType<typeof page>;
