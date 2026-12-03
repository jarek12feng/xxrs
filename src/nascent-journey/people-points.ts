import { withJourneyActor, type JourneyPoint } from "./scene-points";
import { jiAtWatch, luAtPost, luPostCopy, queRemaining, wenAtCase, yuKeepsRuler } from "./people-history";
import type { State } from "../world";
import { peopleActions, type PeopleMove } from "./old-acquaintances";
const groups: [string, string, number, number, PeopleMove[]][] = [
  [
    "que-trail",
    "山梁断果梗",
    50,
    43,
    ["seekMedicineSteps", "readEmptyCalyx"],
  ],
  [
    "que-gate",
    "门侧旧炉绳",
    47,
    39,
    ["joinQueOnGate", "blockQueOnGate", "openQueBequest", "readQueWitness"],
  ],
  [
    "wen-plate",
    "衡璇借盘匣",
    45,
    50,
    ["borrowRawPlate", "compareRawPlate", "matchPlateCopy"],
  ],
  [
    "shen-boat",
    "澄渊副舟",
    55,
    40,
    ["reserveEbb", "receiveEbbBoat", "matchEbbSlip"],
  ],
  [
    "lu-post",
    "古渡末封驿簿",
    88,
    57,
    ["readLuPost", "answerLuPost", "closeLuPost"],
  ],
  ["yu-scale", "药队掌尺棚", 24, 53, ["readYuRuler"]],
  ["ji-watch", "剑院值夜灯", 25, 51, ["readJiWatch"]],
  ["wen-case", "教习药案", 46, 72, ["readWenCase"]],
  [
    "young-sword",
    "雪廊约剑人",
    56,
    60,
    [
      "inviteYoungSword",
      "answerYoungGuard",
      "answerYoungStrike",
      "answerYoungDiscern",
      "endYoungBout",
    ],
  ],
];
const approachX: Readonly<Record<string, number>> = {
  "young-sword": 43, "que-gate": 37, "yu-scale": 32, "lu-post": 34, "wen-case": 54, "ji-watch": 33,
};
export function peoplePoints(s: State): JourneyPoint[] {
  const available = new Set(peopleActions(s));
  return groups
    .filter((g) => g[4].some((k) => available.has(k)))
    .map(([id, label, x, y, actions]) => {
      const p: JourneyPoint = {
        id, label, x, y, actions, foot: { x: approachX[id] ?? x, y: 82 },
        ...(id === "lu-post" ? { status: luPostCopy(s).status } : {}),
        ...(id === "yu-scale" && !s.nascentJourney.people?.memories?.includes("ruler") ? { status: "查看药队旧签" } : {}),
      };
      switch (id) {
        case "lu-post": {
          const present = luAtPost(s);
          return withJourneyActor({ ...p, label: present ? "陆迟 · 古渡代收席" : "掌簿人 · 古渡代收席" },
            present ? "陆迟" : "掌簿人", present ? "/art/characters/luchi.webp" : "/art/characters/market-steward.webp", 43, 92);
        }
        case "yu-scale": {
          const present = yuKeepsRuler(s);
          return withJourneyActor({ ...p, label: present ? "郁青 · 药队掌尺棚" : "掌尺人 · 药队掌尺棚" },
            present ? "郁青" : "掌尺人", present ? "/art/characters/yuqing.webp" : "/art/foundation-journey/frontier-boatman.webp", 25, 78);
        }
        case "ji-watch": return jiAtWatch(s)
          ? withJourneyActor(p, "季衡", "/art/initiation/jiheng-standing.webp", 25, 80)
          : withJourneyActor(p, "值夜弟子", "/art/hero-male/foundation-guard.webp", 25, 80);
        case "wen-case": return wenAtCase(s)
          ? withJourneyActor(p, "温蘅", "/art/characters/wenheng.webp", 46, 83)
          : withJourneyActor(p, "掌药人", "/art/scene-people/lizhao-apothecary-v1.webp", 46, 83);
        case "young-sword": return withJourneyActor(p, "约剑后辈", "/art/hero-male/foundation-guard.webp", 56, 82);
        case "que-gate": return !s.nascentJourney.people?.que && queRemaining(s) > 0
          ? withJourneyActor(p, "阙行舟", "/art/nascent-journey/que-xingzhou.webp", 47, 81) : p;
        default: return p;
      }
    });
}
