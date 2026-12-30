import { omenText, readOmen, rememberOmen } from "./omens";
import type { State } from "../world";
import type { Page } from "../high-realms/page";
import { book } from "../economy/market";
import { active } from "../economy/peers/house";
import { short, transfer } from "../economy/holdings";
import { senseLimit } from "../spirit/profile";
import { built } from "../abode/state";
import {
  homestead,
  household,
  plants,
  hasSeed,
  years,
  done,
  hasAct,
  type Bed,
} from "./record";
export const cropName = {
  sedge: "剑心草",
  star: "凝神花",
  root: "紫纹灵参",
  frost: "玄霜果",
};
const origin = {
  sedge: "雪岭剑冢的断剑下",
  star: "天衡剑图背面",
  root: "晴川灵药谷的老参旁",
  frost: "归潮深殿的寒莲下",
};
const signs = {
  sedge: "剑叶交鸣，最细的叶尖已有一线白芒。",
  star: "星光留在花心，直到日上三竿也不曾散。",
  root: "细根轻轻搭在腕上，像个孩子在试你的脉。",
  frost: "果壳浮起三道银纹，水面结了一层薄霜。",
};
const methods = { warm: "地火焙根", dew: "寒泉催芽", stars: "引星照叶" };
const match = {
  sedge: "warm",
  star: "stars",
  root: "dew",
  frost: "dew",
} as const;
function rate(s: State, b: Bed) {
  return (
    1 +
    Number(s.journey.main === "spring") +
    Number(b.tended === match[b.kind]) +
    Number(hasAct(s, "rain"))
  );
}
function remaining(s: State, b: Bed) {
  return Math.ceil((years[b.kind] * 12 - b.age) / rate(s, b));
}
export function plotNote(s: State) {
  const b = homestead(s)?.bed;
  if (!b) return "";
  if (b.omen === "open") return cropName[b.kind] + " · " + omenText(b);
  const n = remaining(s, b);
  return (
    cropName[b.kind] +
    (n
      ? s.abode?.mode === "crop"
        ? " · 再引泉" + n + "月"
        : " · 停长，须引泉育药"
      : " · " + signs[b.kind]) +
    (b.tended ? " · 已" + methods[b.tended] : "")
  );
}
export function growPlot(s: State, months: number) {
  const b = homestead(s)?.bed;
  if (!b || s.abode?.mode !== "crop" || !months || !remaining(s, b)) return "";
  const cap = years[b.kind] * 12;
  b.age = Math.min(cap, b.age + months * rate(s, b));
  return b.age === cap ? cropName[b.kind] + "已熟。" + signs[b.kind] : "";
}
export function gardenPreview(s: State, months: number) {
  if (s.abode?.mode !== "crop") return "";
  const b = homestead(s)?.bed;
  const period = s.journey.main === "spring" ? 96 : 120;
  const available = 3 - s.abode.fruit;
  const count = Math.floor((s.month + months - s.abode.since) / period);
  return (
    (available === 0
      ? " · 药匣已满"
      : count
        ? " · 园药可收" + Math.min(count, available) + "株"
        : "") +
    (b && remaining(s, b) > 0 && remaining(s, b) <= months
      ? " · " + cropName[b.kind] + "将熟"
      : "")
  );
}
export function plantings(p: Page) {
  const { s, b, v } = p,
    a = s.abode;
  if (!a?.built.includes("garden")) return;
  const add = book(p, "洞府"),
    ledger = homestead(s),
    bed = ledger?.bed;
  if (!bed) {
    for (const k of plants) {
      const second = ledger?.kept === k;
      if (!second && ledger?.picked.includes(k)) continue;
      const ready = second || hasSeed(s, k);
      const hint = second
        ? "留种再栽"
        : k === "root" && hasAct(s, "gift")
          ? "温蘅留下的参须"
          : hasAct(s, "schoolSeed") &&
              k === (s.journey.branch === "dan" ? "root" : "sedge")
            ? "师门送来的幼苗"
            : origin[k];
      add(
        "plant-" + k,
        "栽" + cropName[k],
        ready
          ? hint +
              " · 同畦择一，" +
              years[k] +
              "年药力成熟 · 宜" +
              methods[match[k]]
          : hint + "可寻种",
        () => {
          const h = household(s);
          if (second) {
            delete h.kept;
            done(s, "cutting");
          }
          h.bed = { kind: k, age: 0 };
          b.last =
            (second ? "泥里又有了新芽。" : "你把种子安放在引泉石畦里。") +
            plotNote(s);
          b.cue = "water-drop";
        },
        ready ? "" : "还缺种苗",
        1,
      );
    }
    return;
  }
  const k = bed.kind,
    name = cropName[k],
    n = remaining(s, bed),
    student = v.lives?.student;
  if (n > 0) {
    if (!bed.tended) {
      for (const t of ["dew", "warm", "stars"] as const) {
        const ok =
          t === "dew"
            ? a.mode === "crop"
            : built(s, t === "warm" ? "forge" : "stars");
        if (t !== match[k] && !ok) continue;
        const right = t === match[k];
        add(
          "nurse-" + t,
          methods[t] + " · " + name,
          (right ? "药性相合 · 每月多长一月" : "能催长一年，但不能再换法") +
            " · 只选一次",
          () => {
            bed.tended = t;
            if (!right) bed.age = Math.min(years[k] * 12, bed.age + 12);
            b.last =
              (right
                ? "叶脉一点点亮起来。"
                : "一片老叶落在石上，新芽钻了出来。") + plotNote(s);
          },
          ok
            ? ""
            : t === "dew"
              ? "先引泉育药"
              : t === "warm"
                ? "须有地火炉"
                : "须有观星台",
          1,
        );
      }
    }
    if (
      student &&
      !student.passed &&
      student.stage === "seeking" &&
      student.mission !== "away" &&
      student.mission !== "refused" &&
      !p.has("scar") &&
      !bed.keeper &&
      a.mode === "crop" &&
      student.due + 12 < student.end
    ) {
      add(
        "nurse-disciple",
        "请砚舟照管" + name,
        "推迟他下次修行十二月 · 补足两年药力",
        () => {
          student.due += 12;
          bed.keeper = true;
          bed.age = Math.min(bed.age + 24, years[k] * 12);
          b.last =
            "沈砚舟卷起阵旗。“师父，我晚一年渡水。您瞧，这儿得换块石头，免得压根。”" +
            plotNote(s);
        },
      );
    }
    return;
  }
  if (readOmen(p, bed)) return;
  const end = (text: string) => {
    rememberOmen(s, bed);
    const h = household(s);
    if (!h.picked.includes(k)) h.picked.push(k);
    delete h.bed;
    b.cue = "minor-break";
    b.last = text;
  };
  if (!ledger?.picked.includes(k) && !ledger?.kept && !hasAct(s, "cutting"))
    add(
      "seedAgain",
      "分株留种 · " + name,
      "只得三草，另留一株幼苗 · 此畦仅可分株一次",
      () => {
        household(s).kept = k;
        s.herbs += 3;
        end("截下的幼根裹进湿苔。来年还能栽一次。");
      },
    );
  if (k === "sedge")
    add(
      "gather-sedge",
      "以剑心草淬剑",
      "养剑池留一线剑芒 · 首合抢攻增威",
      () => {
        done(s, "sheath");
        end("草叶化作一道极细的白痕。剑未出鞘，水面先分成了两半。");
      },
      built(s, "pool") ? "" : "须建养剑池",
    );
  if (k === "star")
    add(
      "gather-star",
      "凝神花入识海",
      "神识增二，至本境上限 · 观星首合减伤",
      () => {
        s.sense = Math.min(senseLimit(s.realm, s.spirit), s.sense + 2);
        done(s, "spirit");
        end("花影沉入识海。你闭着眼，仍看得清池底的星。");
      },
    );
  if (k === "frost")
    add("gather-frost", "服玄霜果护脉", "试雷与渡劫的头两合减伤", () => {
      done(s, "frostWard");
      end("霜痕沿手腕结成一圈。远处雷声滚过，脉息竟未乱。");
    });
  if (k === "root") {
    add(
      "gather-root",
      "以紫参炼定脉丹",
      "下场推演添二重，伤势尽消 · 可留待渡劫",
      () => {
        v.focus += 2;
        s.injury = 0;
        end("丹火映着掌心。你原来最怕失手的两处关窍，都已推演了一遍。");
      },
      v.focus > 2 ? "推演将溢出，先留在畦中" : "",
    );
    if (active(s, "wen") && p.has("wen"))
      add(
        "root-Wen",
        "把整株紫参送去药庐",
        "温蘅延寿八年，不能再用它炼丹",
        () => {
          done(s, "wenRoot");
          end(
            hasAct(s, "gift")
              ? "温蘅把那截枯须翻过来，认出了当年的刀痕。“竟真叫你养活了。八年……还够我再带一班孩子。”"
              : "温蘅把参匣推回来，你又推了过去。她终于笑了。“八年，够我再带一班孩子了。”",
          );
        },
      );
  }
  add("gather-market", "整株交给药行", "得一上品 · 不留种", () => {
    transfer(s, 0, 1);
    end("药师连泥托起" + name + "，郑重封好。你收下一上品。");
  });
}
export function deepen(p: Page) {
  const { s, b } = p,
    a = s.abode;
  if (!a) return;
  const add = book(p, "洞府");
  for (const [id, flag, text, hint] of [
    ["garden", "rain", "刻聚雨纹", "珍畦每月多长一月药力"],
    ["pool", "bladePool", "以地火重铸剑池", "借剑意出手时额外增威"],
    ["stars", "starDial", "重排观星台", "借星位辨招时多卸一重力"],
  ] as const) {
    if (!built(s, id) || hasAct(s, flag)) continue;
    add(
      "deepen-" + id,
      text,
      "一上品 · " + hint,
      () => {
        transfer(s, 0, -1);
        done(s, flag);
        b.last =
          id === "garden"
            ? "第一滴雨落下，石畦里的小叶子全翻过面来。"
            : id === "pool"
              ? "一缕赤焰沉到水底，千百道剑影同时出鞘。"
              : "星轮缓缓转动，旧日看不见的暗星露了出来。";
      },
      id === "pool" && !built(s, "forge") ? "须有地火炉" : short(s, 0, 1),
      6,
    );
  }
}
