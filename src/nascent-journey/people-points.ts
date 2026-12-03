import type { JourneyPoint } from "./scene-points";
import { luAtPost, luPostCopy, yuKeepsRuler } from "./people-history";
import type { State } from "../world";
import { peopleActions, type PeopleMove } from "./old-acquaintances";
const groups: [string, string, number, number, PeopleMove[]][] = [
  [
    "que-trail",
    "山梁断果梗",
    50,
    43,
    ["seekMedicineSteps", "offerTrailMedicine", "readEmptyCalyx"],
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
export function peoplePoints(s: State): JourneyPoint[] {
  const available = new Set(peopleActions(s));
  return groups
    .filter((g) => g[4].some((k) => available.has(k)))
    .map(([id, label, x, y, actions]) => ({
      id,
      label:
        id === "lu-post" && luAtPost(s)
          ? "陆迟 · 古渡代收席"
          : id === "yu-scale" && yuKeepsRuler(s)
            ? "郁青 · 药队掌尺棚"
            : label,
      x,
      y,
      ...(id === "lu-post" ? { status: luPostCopy(s).status } : {}),
      ...(id === "yu-scale" && !s.nascentJourney.people?.memories?.includes("ruler") ? { status: "查看药队旧签" } : {}),
      foot: {
        x: id === "young-sword" ? 43 : id === "que-gate" ? 37 : x,
        y: 82,
      },
      actions,
    }));
}
