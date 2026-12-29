import { freeSpring } from "../abode/cycles";
import { lostUse, past } from "../economy/fortune";
import { remember } from "../economy/holdings";
import { cash, transfer, short } from "../economy/holdings";
import { formationCost, type Desk } from "../economy/market";
import { retreatBonus } from "../abode/cycles";
import { built } from "../abode/state";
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
import { cultivationStageIndex } from "../progression/cultivation";
import { deadlines } from "./contested";
import { flags } from "./state";
export type Choice = {
  id: string;
  text: string;
  hint: string;
  blocked: string;
  run: () => void;
  months: number;
  point?: [number, number];
  practice?: number;
  section?: Desk;
  side?: boolean;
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
  const qin =
    !has("qinDead") &&
    !has("qinCut") &&
    !has("qinDepart") &&
    s.month <
      12 *
        ((
          v.bladeTrial
            ? !v.bladeTrial.formed
            : has("qinHurt") && !has("qinOffer")
        )
          ? 454
          : 954);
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
  const deadlinesHere: [number, string][] =
    s.realm === 2
      ? ["pactPort", "pool"].includes(v.scene)
        ? [[v.due, "净莲首采"]]
        : []
      : v.thunderBy !== undefined
        ? [
            [v.thunderBy, "雷眼收网"],
            [v.thunderBy + 420, "旧闸封石"],
          ]
        : ([
            [furnace, "天炉封闭"],
            [valley, "药谷改道"],
            [stele, "碑林封山"],
          ].filter((_, i) => !has(["stars", "spring", "well"][i]!)) as [
            number,
            string,
          ][]);
  function add(
    id: string,
    text: string,
    hint: string,
    run: () => void,
    blocked = "",
    months = 0,
  ) {
    const missed =
      months &&
      deadlinesHere
        .filter(([due]) => s.month <= due && s.month + months > due)
        .map(([, name]) => name);
    const risk =
      v.scene === "auction" &&
      s.month + months > (s.estate?.auction ?? s.month + 6)
        ? " · 铜骨将落槌"
        : v.diveBy && s.month <= v.diveBy && s.month + months > v.diveBy
          ? " · 将误归潮之约"
          : months &&
              qin &&
              s.month + months >=
                12 *
                  ((
                    v.bladeTrial
                      ? !v.bladeTrial.formed
                      : has("qinHurt") && !has("qinOffer")
                  )
                    ? 454
                    : 954)
            ? " · 恐再见不到照晚"
            : months &&
                su &&
                s.month + months >=
                  (s.social.metMonth ?? 0) +
                    (has("suLearn") ? 12000 : 6000) -
                    288
              ? " · 恐再见不到婉宁"
              : months && months >= s.limit - s.age
                ? " · 将耗尽余寿"
                : missed && missed.length
                  ? " · " + missed.join("、")
                  : "";
    const debt = s.estate?.due;
    const late =
      debt && s.month <= debt && s.month + months > debt
        ? " · 将误听雪炉期"
        : "";
    const a: Choice = {
      id,
      text,
      hint: hint + risk + late,
      blocked,
      months,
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
    return add(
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
    hp: number,
    attack: number,
    finish: (win: boolean) => void,
    hint = "败退伤身，可再战",
    kind: Enemy["kind"] = "human",
  ) {
    const foe: Enemy = {
      name,
      hp,
      attack: attack - (s.realm === 3 ? 18 : 12),
      finish,
      kind,
      stage: cultivationStageIndex(s),
      realm: s.realm === 2 ? 2 : 3,
    };
    const a = add(
      id,
      text,
      hint,
      () => {
        const life = readiness(s).hp;
        v.duel = {
          ...startRealmBattle(s, v.residual || life, hp),
          ...openRival(s.version, name),
          name,
          roll: roll(),
          source: id,
          effect: "",
        };
        v.residual = 0;
        b.cue = "guard";
        b.last = kind === "human" ? name + "已起势。" : name + "压了下来。";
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
    const rate =
      (main === "spring" ? 1.65 : main === "blade" ? 1.3 : 1.48) +
      (freeSpring(s) && !["sell", "crystal"].includes(s.abode?.mode ?? "")
        ? 0.32
        : 0) +
      (has("lore") || has("bloodLesson") ? 0.15 : 0) +
      (has("lesson-pear") ? 0.18 : 0);
    const need = Math.max(0, target - v.power);
    const blade =
      main === "blade" && has("windTheory") && !has("witnessName") && !s.injury;
    const spring = main === "spring" && has("root") && !has("rootUsed");
    const breath = main === "breath" && has("map") && !has("splitStudy");
    const local = retreatBonus(s);
    const ordinary = Math.ceil(need / (rate * (1 + local)));
    for (const rapid of [false, true]) {
      const months = rapid
        ? Math.ceil(need / (rate * (built(s, "array") ? 1.3 : 1.2)))
        : ordinary;
      const { coin: price, upper } = rapid
        ? formationCost(s, months)
        : { coin: 0, upper: 0 };
      add(
        rapid ? "fast" : "grow",
        rapid ? "灵阵行功" : "闭关行功",
        (s.realm === 2 ? "丹元" : "婴元") +
          "至 " +
          target +
          (upper
            ? " · 耗" + upper + "上品"
            : price
              ? " · 耗" + cash(price)
              : local
                ? " · 借洞府灵气"
                : ""),
        () => {
          if (rapid) transfer(s, -price, -upper);
          v.power = target;
          if (s.realm === 2) s.outerSea.cultivation = target;
          go(to, "收功出关，已过" + months + "月。");
          b.cue = "routine-cultivate";
        },
        rapid && months >= ordinary ? "洞府行功更合宜" : short(s, price, upper),
        months,
      );
    }
    if (s.realm === 3 && ordinary > 24 && !past(s, "usedRush")) {
      const time = ordinary - Math.min(96, Math.floor(ordinary * 0.32));
      const rush = add(
        "rushCrystal",
        "燃晶破关",
        "耗一极品 · 省" + (ordinary - time) + "月，只此一次",
        () => {
          transfer(s, 0, 0, -1);
          remember(s, "usedRush");
          v.power = target;
          go(to, "玉屑落满双肩。出关时，山中才过了" + time + "月。");
          b.cue = "routine-cultivate";
        },
        short(s, 0, 0, 1),
        time,
      );
      rush.side = true;
      rush.section = "传承";
    }
    if (ordinary > 10 && (blade || spring || breath)) {
      const price = breath ? 7200 : 0;
      const time = ordinary - (blade ? 8 : spring ? 5 : 7);
      add(
        "insight",
        blade
          ? "趁剑意未散，收锋入丹"
          : spring
            ? "炼活根入丹窍"
            : "依潮图开双流",
        blade
          ? "用去夺魁剑意，省八月"
          : spring
            ? "耗唯一活根，省五月"
            : "七十二中品 · 省七月",
        () => {
          mark(blade ? "witnessName" : spring ? "rootUsed" : "splitStudy");
          transfer(s, -price);
          v.power = target;
          if (s.realm === 2) s.outerSea.cultivation = target;
          go(
            to,
            blade
              ? "最后一剑收入心口。"
              : spring
                ? "活根化去，丹窍中涌出一道新绿。"
                : "两股潮息同时归窍。",
          );
          b.cue = "routine-cultivate";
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
