import { tideSource } from "./tide-inheritance";
import { withJourneyActor, type JourneyPoint } from "./scene-points";
import { caseSpeech, rulerSpeech, watchSpeech } from "./witness-scenes";
import { jiAtWatch, luAtPost, luPostCopy, queRemaining, wenAtCase, yuKeepsRuler } from "./people-history";
import type { State } from "../world";
import type { JourneyPlace } from "./state";
import { peopleActions, type PeopleMove } from "./old-acquaintances";
const groups: [string, string, number, number, PeopleMove[]][] = [
  [
    "que-trail",
    "山梁上的足迹",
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
  ["yu-scale", "药队掌尺棚", 17, 53, ["readYuRuler", "traceRising", "traceFalling"]],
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
  "young-sword": 43, "que-gate": 37, "yu-scale": 29, "lu-post": 34, "wen-case": 56, "ji-watch": 43,
};
const charterPositions: Record<string, Partial<Record<JourneyPlace, Pick<JourneyPoint, "x" | "y" | "foot">>>> = {
  "wen-plate": {
    ferry: { x: 21, y: 83, foot: { x: 6, y: 92 } },
    gate: { x: 34, y: 84, foot: { x: 29, y: 91 } },
  },
  "shen-boat": {
    ferry: { x: 26, y: 80, foot: { x: 34, y: 92 } },
    trialBank: { x: 75, y: 83, foot: { x: 67, y: 92 } },
  },
};

function charterRecords(s: State) {
  const { location, people, boat, ending } = s.nascentJourney;
  const records: Record<string, { label: string; reading: string }> = {};
  if (!boat.landed || ending.snapshot) return records;
  if (location === "ferry" && people?.plate) {
    records["wen-plate"] = { label: "衡璇借盘簿", reading: people.plate === "loan"
      ? "公本收着当初交的原记。原盘仍在你手中，留待闸前对旧档。"
      : "借单已销。原盘归了架，闸房留有你对过的全尺抄本。" };
  } else if (location === "gate" && people?.plate === "copied") {
    records["wen-plate"] = { label: "闸房全尺抄本", reading: "衡璇原盘已归还，全尺留抄在闸房。" +
      (people.receipt === "plate" ? "石叶下压住的末行补在页尾，停轴先后的刻度连上了。" : "合过原盘的两道刻线仍留在纸上。") };
  }
  if (location === "ferry" && people?.skiff) {
    records["shen-boat"] = { label: "澄渊船班簿", reading: people.skiff === "reserved"
      ? "这班退潮让给了岸民。末舟离埠后，澄渊已放空船，两枚水签可到接舟岸查验。"
      : "岸班收回了试船。舷上两道水签另留在接舟岸，随时能查。" };
  } else if (location === "trialBank" && people?.skiff === "returned") {
    records["shen-boat"] = { label: "副舟水签", reading: "试船已经交还岸班。系缆石旁夹着上下两枚水签。" +
      (people.receipt === "skiff" ? "第二签补回了浮标卷走那一刻的时辰。" : "可以对照空舟经过两岸的时辰。") };
  }
  return records;
}

export function peoplePoints(s: State): JourneyPoint[] {
  const available = new Set(peopleActions(s));
  const records = charterRecords(s);
  const j = s.nascentJourney;
  if (j.location === "gate" && (j.gate.ridgeSkiff === "drifting" || j.gate.opened && j.gate.response === "none")) return [];
  const gateMeeting = j.location === "gate" && !j.ending.snapshot ? j.people?.que?.result : undefined;
  const keepingLamp = j.location === "pass" && j.ending.outcome === "stay" && j.pilgrimage.pass && j.people?.challenge === "won";
  return groups
    .filter(([id, , , , actions]) => records[id] || id === "que-gate" && gateMeeting || id === "young-sword" && keepingLamp || actions.some((k) => available.has(k)))
    .map(([id, label, x, y, actions]) => {
      const p: JourneyPoint = {
        id, label, x, y, actions, foot: { x: approachX[id] ?? x, y: 82 },
        ...(id === "yu-scale" && !s.nascentJourney.people?.memories?.includes("ruler") ? { status: "查看药队旧签" } : {}),
      };
      const charterPosition = charterPositions[id]?.[j.location];
      if (charterPosition) {
        const point = { ...p, ...charterPosition };
        if (records[id]) return { ...point, ...records[id], labelOnly: true, landmark: true };
        if (id === "wen-plate") {
          const atFerry = j.location === "ferry";
          const speech = atFerry
            ? j.boat.inscription
              ? "前辈，末行虽淡，也请照原样留着。日后兴许有人认得。烦您留下原拓，阵盘尽可带走。"
              : "烦您把刃上听来的炉声写在这里。哪处辨不准，空着便是。有了这张手记，我好借盘给您。"
            : j.gate.response === "brake" && !j.gate.backup
              ? "闸叶把末行压住了。盘先别收，我从侧边照一照，看能不能接上那几笔。"
              : "门轴上这几道线，湿了反倒看得清。我们把盘和旧档对一遍，抄本就留在闸房。";
          return withJourneyActor({ ...point, label: "衡璇执事", speech },
            "衡璇执事", "/art/review-fixes/hengxuan-envoy-v1.webp", atFerry ? 15 : 25, atFerry ? 92 : 94);
        }
        const atFerry = j.location === "ferry";
        const speech = atFerry
          ? "对岸还有挑担的没过来。这回退潮先让他们走，等末班船回了灯，我们再放空舟。"
          : j.gate.response === "bank" && !j.gate.backup
            ? "那根浮标没找着。我把空舟的两道水签留着呢，来看看第二签。"
            : "我放空船跑了一趟。劳您来认认这两道水印，我好把船牵回去。";
        return withJourneyActor({ ...point, label: "澄渊船工", speech },
          "澄渊船工", "/art/review-fixes/chengyuan-envoy-v1.webp", atFerry ? 24 : 72, 92);
      }
      switch (id) {
        case "lu-post": {
          const present = luAtPost(s);
          const post = luPostCopy(s);
          return withJourneyActor({ ...p, label: present ? "陆迟 · 古渡代收席" : "掌簿人 · 古渡代收席",
            status: post.status ?? (tideSource(s) ? "陆家旧样" : undefined), speech: post.speech, witness: "post" },
            present ? "陆迟" : "掌簿人", present ? "/art/characters/luchi.webp" : "/art/characters/market-steward.webp", 43, 92);
        }
        case "yu-scale": {
          const present = yuKeepsRuler(s);
          return withJourneyActor({ ...p, ...(available.has("traceRising") ? { status: "旧样合尺" } : {}), speech: rulerSpeech(s), witness: "ruler" },
            present ? "郁青" : "掌尺人", present ? "/art/characters/yuqing.webp" : "/art/foundation-journey/frontier-boatman.webp", x, 80);
        }
        case "ji-watch": {
          const present = jiAtWatch(s);
          return withJourneyActor({ ...p, actions: [...p.actions, "teachLampWatch"], speech: watchSpeech(s), witness: "watch" },
            present ? "季衡" : "值夜弟子", present ? "/art/initiation/jiheng-standing.webp" : "/art/hero-male/foundation-guard.webp", 32, 80);
        }
        case "wen-case": {
          const present = wenAtCase(s);
          return withJourneyActor({ ...p, speech: caseSpeech(s), witness: "case" },
            present ? "温蘅" : "掌药人", present ? "/art/characters/wenheng.webp" : "/art/scene-people/lizhao-apothecary-v1.webp", 46, 83);
        }
        case "young-sword": {
          const speech = keepingLamp ? "那盏灯一直亮着。跟前辈过的那几招，我想教给下一班守灯的人。"
            : j.people?.challenge === "yielded" ? "前辈，我又把灯绳系紧了。再试一回，这次别让那盏灯晃。"
              : "我走过这条雪廊。今晚换我守灯，请前辈同我过几招。";
          return withJourneyActor({ ...p, speech, ...(keepingLamp ? { label: "雪廊值夜", reading: "交过手的那盏值夜灯还亮着。" } : {}) },
            keepingLamp ? "守灯的后辈" : "约剑后辈", "/art/hero-male/foundation-guard.webp", 56, 82);
        }
        case "que-gate": {
          const journey = s.nascentJourney;
          const remaining = queRemaining(s);
          if (gateMeeting) {
            const reading = gateMeeting === "together" ? "那天你替下民舟的绳，他在旁闸压住副轴。留给守闸人的空瓶，瓶口还沾着旧蜡。"
              : gateMeeting === "opposed" ? "旧刀的刀口在这道闸牙上崩过。民舟从下面过去以后，你同阙行舟各自收回了半张炉图。"
              : "接班人收回的绳盘在门侧。那天系在绳尾的空瓶，瓶底藏着阙行舟留下的最后一笔水数。";
            return { ...p, y: gateMeeting === "opposed" ? y : 75, label: gateMeeting === "opposed" ? "旁闸的刀痕" : gateMeeting === "together" ? "守闸人的空瓶" : "门侧旧炉绳",
              labelOnly: true, landmark: true, reading: reading + (j.people?.receipt === "que" ? "瓶颈上的蜡和泥，恰好补齐了折针时的水序。" : "") };
          }
          if (remaining <= 0) return { ...p, y: 75, labelOnly: true };
          const speech = journey.valley.outcome === "shared"
            ? "你在无春谷分了我半瓶药。今儿该我出把力了，递根绳来，我下去压副轴。"
            : journey.people?.skiff === "returned"
              ? "你带的是空舟试过的签？给我看一眼。若那边走得通，我就松开这条绳。"
              : "我可等不起下回涨潮了。借旁闸的水让我先过一趟，回来就还你们通船。";
          return withJourneyActor({ ...p, speech, status: `余寿约 ${Math.ceil(remaining / 12)} 年` },
            "阙行舟", "/art/nascent-journey/que-xingzhou.webp", 47, 81);
        }
        default: return p;
      }
    });
}
