import { traces } from "../nascent-journey/war/discoveries";
import {
  fronts,
  isFront,
  places,
  type Front,
} from "../nascent-journey/war/record";
import { lives } from "../timeline/cultivators";
import { claims, fordTrace } from "./contested";
import { territories, schools } from "./council";
import { trial } from "./trial";
import type { Page } from "./page";
import type { State } from "../world";

const signs = {
  furnace: [
    "侧盘扣住归索，主盘隔火震了三下。要把冰窑里的青光引出来，得先让盘、索和焰心同时归位。",
    "星火每三月落一次，归索每五月绷紧。",
    "收紧双盘",
    3,
    5,
  ],
  valley: [
    "旧蜕沉入暖泉，冰针跟着转了半圈。借三股泉水分出假身，真身才能潜入冷泉。",
    "蛇影每四月蜕一次，冰针每五月换向。",
    "放出蜕影",
    4,
    5,
  ],
  steles: [
    "用倒影峰的背风步绕到碑后，五道影子斜斜落下。脚印到了暗星旁，忽然断了。",
    "暗星每三月过碑，岗哨每七月换旗。",
    "踏暗星背风入碑",
    3,
    7,
  ],
  trialBank: ["", "雷眼每五月一眨，网绳每六月松一次。", "循旧刻下网", 5, 6],
  gate: [
    "一剑回身，剑脊正好顶住灯钩。殿上五桩轻颤，闸齿在剑背划出第三道痕。",
    "闸齿每四月退一格，灯焰每七月伏一次。",
    "以剑背托灯",
    4,
    7,
  ],
} as const;
const eligible = (s: State, k: Front) => {
  const v = s.high!,
    h = (m: string) => v.marks.includes(m);
  return claims(v, h, s).some(
    ([id, proof, skill, item, record, allowed]) =>
      id === k && allowed && h(proof) && h(skill) && !h(item) && !h(record),
  );
};
export function validRaid(s: State, version: number) {
  const v = s.high!;
  for (const k of places) {
    if (
      v.marks.includes("unsealed-" + k) ||
      v.drafts?.some((d) => d.key === k)
    ) {
      const [, proof, skill] = claims(v, (m) => v.marks.includes(m), s).find(
        (a) => a[0] === k,
      )!;
      if (
        version < 176 ||
        s.realm !== 3 ||
        (!v.marks.includes(proof) &&
          !(k === "trialBank" && v.marks.includes("thunder"))) ||
        !v.marks.includes(skill)
      )
        return false;
    }
  }
  return (
    !Object.hasOwn(v, "raid") ||
    (version >= 176 &&
      !!v.raid &&
      isFront(v.raid) &&
      s.realm === 3 &&
      !v.trip &&
      !v.council?.visit &&
      ["lands", "middle", "keys", "note", "late", "one", "gate"].includes(
        v.scene,
      ) &&
      eligible(s, v.raid))
  );
}
export function raid(p: Page) {
  const { s, v, has, mark, b, show, add, fight } = p,
    k = v.raid!,
    [intro, line, move, a, d] = signs[k],
    [, item, art, first] = territories[k];
  const ford = k === "trialBank" ? fordTrace(has) : undefined;
  if (trial(p, { key: k, art, intro: ford?.intro ?? intro })) return;
  const seat = v.council?.seats[k],
    owner = seat?.owner ?? first,
    school = schools[owner]!;
  const present =
    owner === 0
      ? s.month >= 231 * 12 && s.month < lives.gu.end
      : owner === 1 && s.month >= 259 * 12 && s.month < lives.frost.end;
  const guard = owner === 0 ? "顾沧遥" : "纪闻霜";
  const record = claims(v, has, s).find((o) => o[0] === k)![4];
  function take() {
    mark(item, record);
    if (k === "trialBank") v.marks = v.marks.filter((m) => m !== "scarLight");
    delete v.raid;
    b.last = ford?.result ?? traces[k].result;
    b.cue = "minor-break";
  }
  const response = Object.values(v.council?.seats ?? {}).filter(
    (t) => t.previous === owner && ["lease", "refuse"].includes(t.reply ?? ""),
  ).length;
  const strong = (seat?.sales ?? 0) + response;
  const staged = v.council?.sent !== undefined;
  const wait =
    1 +
    (((v.puzzleOffset ?? 0) +
      places.indexOf(k) * 7 +
      owner * 5 +
      a * d -
      (s.month % (a * d))) %
      (a * d));
  const time = (x: number) => wait % x || x;
  show(
    school + " · " + fronts[k].name,
    line +
      "下回各在" +
      time(a) +
      "、" +
      time(d) +
      "月后。" +
      (strong ? "新印叠了" + strong + "层。" : "") +
      (staged ? "门人举旗，东侧空了。" : ""),
    art,
    present ? guard : "",
    "sky-weight",
  );
  fight(
    "seize-" + k,
    "正面破开守阵",
    present ? guard : "六印阵",
    610 + places.indexOf(k) * 34 + strong * 31 - (staged ? 56 : 0),
    70 + strong * 3,
    (w) => {
      if (w) take();
      else {
        delete v.raid;
        b.last = "守阵未破，旧印还开着。可整备后再入，或等两处同动。";
      }
    },
    "胜取" + fronts[k].name + " · 失手可再入",
    present ? "human" : "array",
  );
  // Select the first coincidence. All candidate months fit one full cycle.
  const wrong = [
    ...new Set([time(a), time(d), wait + a, wait + d, 1, 2, 3, 4, 5, 6]),
  ]
    .filter((x) => x !== wait && x <= a * d)
    .slice(0, 3);
  for (const months of [...wrong, wait].sort((x, y) => x - y)) {
    add(
      "slip" + months,
      move + " · " + months + "月后",
      "须两处同动 · 错则受伤一重",
      () => {
        if (months === wait) take();
        else {
          delete v.raid;
          s.injury = Math.min(6, s.injury + 1);
          b.cue = "failure";
          b.last =
            (months % a === wait % a
              ? "第二道印还没松。"
              : "第一道印还没松。") + "你抽回分念，破开的旧印仍在。";
        }
      },
      s.injury >= 3 ? "先疗伤" : "",
      months,
    );
  }
  add("back", "收念退开", "保留已经破开的阵印", () => {
    delete v.raid;
    b.last = "守印留下一线缺口。";
  });
}
