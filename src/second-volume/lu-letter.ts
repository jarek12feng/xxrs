import type { State, Place } from "../world";
import type { Page } from "./page";
import { luPresent } from "../timeline/cultivators";
import { firstRosterEnds } from "../timeline/first-roster";
import { familySearchView } from "../exploration/family-search-view";
import { keeperLetterScene } from "../exploration/closure";

type Visit = Pick<Page, "s" | "b" | "show"> & {
  add: (...a: Parameters<Page["add"]>) => void;
};
export const letterStops = [
  "search",
  "address",
  "reply",
  "camp",
  "garden",
  "station",
  "echo",
  "home",
] as const;
export type LetterStop = (typeof letterStops)[number];

export function letterRoute(s: State) {
  const m = s.journey.maps;
  return m.sea >= 2
    ? "sea"
    : m.valley < 3
      ? "valley"
      : m.peak < 3
        ? "peak"
        : "sea";
}
export function familyTitle(s: State) {
  return s.journey.maps.sea === 3
    ? "循旧信重走药队归途"
    : s.journey.maps.sea === 2
      ? "把守灯人的信送回陆家"
      : {
          valley: "去回春谷寻陆父的刻痕",
          peak: "入雾岭找航图",
          sea: "去雾海孤灯取信",
        }[letterRoute(s)];
}
export function luWhereabouts(s: State) {
  const v = s.qiJourney.volume!;
  return {
    lost: !luPresent(s),
    traveling:
      s.journey.maps.sea < 2 &&
      !!(v.flags.delivered || (v.economy.exit && s.month >= v.economy.exit)),
    retreating:
      !!v.flags.repaid && s.story.luchi === "companion" && s.month < v.deadline,
    distant: s.story.luchi === "distant",
  };
}
export function luAlong(s: State) {
  const { lost, traveling, retreating, distant } = luWhereabouts(s);
  return (
    !lost &&
    !retreating &&
    !distant &&
    (!traveling || !!s.second?.flags.sentChart) &&
    s.story.luchi !== "stranger"
  );
}
export function beginFamily(s: State) {
  const v = s.second!;
  v.family =
    s.journey.maps.sea === 3
      ? "camp"
      : s.journey.maps.sea === 2
        ? "address"
        : "search";
  const b = s.qiJourney.volume!;
  b.cue = "water-drop";
  b.last =
    s.journey.maps.sea === 3
      ? "旧信映着火光，纸背浮出一座山祠。"
      : s.journey.maps.sea === 2
        ? "信封上写着三个字，转母亲。"
        : s.journey.maps.valley === 3
          ? "药篓上的三道杠，最长的一道朝着海。"
          : "旧剑上的两道潮痕，一长一短，正对着药队走过的路。";
}
export function offerFamily(p: Visit) {
  const { s, add } = p;
  if (s.second!.flags.litShrine) return;
  add(
    "findLu",
    familyTitle(s),
    "沿旧路寻亲 · 可中途折返",
    () => beginFamily(s),
    "",
    1,
  );
}

// The same maps drive the old journal, the five-volume detour and later visits.
export function familyVisit({ s, b, show, add }: Visit) {
  const v = s.second!,
    f = v.flags,
    j = s.journey,
    m = j.maps;
  const along = luAlong(s),
    name = along ? "陆迟" : "";
  const later = s.month >= firstRosterEnds;
  function beat(
    place: LetterStop,
    text: string,
    cue: typeof b.cue = "discern",
  ) {
    v.family = place;
    b.last = text;
    b.cue = cue;
  }
  function leave(text: string) {
    delete v.family;
    if (s.high) delete s.high.trip;
    b.last = text;
    b.cue = "cloth-lift";
  }
  function pass(place: "peak" | "sea") {
    const e = j.encounters[place]!;
    e.passed = true;
    e.attempts++;
    e.outcome = "peace";
    e.aid = along ? "luchi" : "none";
    delete e.turns;
    e.lastRoll = e.lastChance = 0;
    m[place] = 2;
  }
  function encounter(place: "peak" | "sea") {
    j.encounters[place] = {
      kind: "guardian",
      attempts: 0,
      aid: "none",
      passed: false,
      lastChance: 0,
      lastRoll: 0,
      outcome: "none",
    };
    m[place] = 1;
  }
  const field = (place: Place) => familySearchView(s, place);
  switch (v.family) {
    case "address":
    case "search": {
      const place = letterRoute(s),
        n = m[place];
      if (place === "valley") {
        const a = field(place);
        show(
          "回春谷 · " + a.landmark,
          a.line,
          a.image,
          n === 1 ? "采药人" : "",
        );
        if (!n)
          add("prints", a.action, "水声底下有人敲石", () => {
            m.valley = 1;
            beat("search", "崖下伸出一只手。");
          });
        if (n === 1) {
          add("lift", "托起崖石，替他接骨", "问清药篓上的刻痕", () => {
            j.approach = "rescue";
            m.valley = 2;
            beat(
              "search",
              "碎石悬在半空。他试着踩了踩地，忙从药篓里抽出一卷布。",
              "reunion",
            );
          });
          add("rubbing", "引同伴来救人，护住残页", "循旧营的笔记找路", () => {
            j.approach = "trace";
            m.valley = 2;
            beat("search", "你撑住石缝，等同伴把人抬走，才揭开湿透的半页纸。");
          });
        }
        if (n === 2)
          add(
            "toRidge",
            a.action,
            "雾岭 · 沿长痕上山",
            () => {
              m.valley = 3;
              beat("search", "山雾尽头，石上也有三道杠。");
            },
            "",
            1,
          );
      } else if (place === "peak") {
        const a = field(place);
        show(
          "雾岭 · " + a.landmark.slice(2),
          n === 1
            ? "守路人指着脚下。“药队过岭那晚，有人把路换了。认得这几道刻痕么？”"
            : a.line,
          a.image,
          n === 1 ? "石角" : "",
        );
        if (!n)
          add("ridge", "拂开石壁上的苔衣", "显出三道杠", () => {
            encounter("peak");
            beat("search", "瘴气贴着草尖涌来，石上露出半张图。");
          });
        if (n === 1)
          add("align", "以灵力拓出原路", "避开瘴根，让守路人辨认", () => {
            pass("peak");
            beat(
              "search",
              "“原来你找的是陆家那一船。”石角收了瘴气，替你把最后一道线补齐。",
            );
          });
        if (n === 2)
          add(
            "chartSea",
            "抄下雾海航图",
            "循图出海",
            () => {
              m.peak = 3;
              beat("search", "潮线尽头，半盏灯在雾里明灭。", "water-drop");
            },
            "",
            2,
          );
      } else if (n === 0) {
        show(
          "雾海 · 归舟",
          along
            ? "陆迟一脚踏上船头。“灯在水下。你看，影子比天上的还亮。”"
            : "一只旧舟拴在潮眼上。船底有两道刻线，长的那道指着水里的灯。",
          "ferry",
          name,
        );
        add("castOff", "分水寻灯", "照见雾下航路", () => {
          encounter("sea");
          beat("search", "水底石阶一层层浮上来。");
        });
      } else if (n === 1) {
        show(
          "雾海 · 孤灯",
          "雾中传来一声问话。“旧船号？”两道潮痕错开了半寸。",
          "ferry",
          name,
        );
        add("beacon", "以剑鸣答两声潮", "一长一短，叩开灯塔", () => {
          pass("sea");
          beat(
            "search",
            s.month >= firstRosterEnds
              ? "当值人翻了几册旧簿，取出夹在里面的信。"
              : "守灯人停笔，吹干纸上的墨，亲手封好。",
            "reunion",
          );
        });
      } else {
        const letter = keeperLetterScene(s);
        if (v.family === "address") {
          show(
            "古渡 · 陆家门前",
            later
              ? "旧门牌已经斑驳。院里有人应声，问来人带的是哪一辈的信。"
              : along
                ? "陆迟抬手敲了两下门。“娘，是我。爹来信了！”"
                : "你敲了两下门。屋里传来一声问话。“可是海上来了信？”",
            "/art/foundation-journey/reunion-courtyard.webp",
            name,
          );
        } else show("孤灯 · 托信", letter.line, field("sea").image);
        add(
          "deliver",
          v.family === "address"
            ? "把信递进门去"
            : later
              ? "循门址将信送回陆家"
              : "带信回渡口",
          "送达亲笔信 · 留下副联",
          () => {
            m.sea = 3;
            beat(
              "reply",
              s.month >= firstRosterEnds
                ? "陆家收信人捧着旧封，照着家簿上的字迹，认出了落款。"
                : "灯芯噼啪响了一声。陆母用掌心把信角慢慢抹平。",
              "reunion",
            );
          },
          "",
          2,
        );
      }
      break;
    }
    case "reply": {
      const original = !later && along;
      show(
        "陆家 · 灯下回信",
        original
          ? "“平安两个字，倒叫我等了这么久。”陆迟铺开纸。“娘，你说，我写。”"
          : later
            ? along
              ? "陆迟把信读了两遍。“这个字，他从前也总写错。”他把副联夹进家簿。"
              : "灯下，陆家后人将迟到的亲笔信收入家簿。旧船号旁，添上了今日的年月。"
            : "陆母把信按在心口，另铺一张纸。“劳你替我写，家里那盏灯，一直亮着。”",
        original ? field("sea").image : "lamp-room",
        original ? "" : name,
      );
      add(
        "backInk",
        "迎灯照看家书副联",
        "纸背另有药队的旧路",
        () => beat("camp", "原来信折过两次。第二道折痕里，藏着一片引灯叶。"),
        "",
        1,
      );
      break;
    }
    case "camp":
      show(
        "雾海来信 · 旧行营",
        along
          ? "陆迟捻起那片枯叶。“爹跟着药队走过这儿。回来的时候，为什么只有船？”"
          : "信背上有两条路。一条穿过药圃，一条绕向废驿。两条线都断在山祠前。",
        "/art/scene2d/mist-fork-camp-v1.webp",
        name,
      );
      add("gardenTrail", "沿药圃寻引灯叶", "辨清当年护送的人", () =>
        beat("garden", "药畦尽头，一丛草随潮声明灭。"),
      );
      add("stationTrail", "进废驿查退信", "辨清信为何迟到", () =>
        beat("station", "铜铃没了舌，风过时仍响了两声。"),
      );
      break;
    case "garden":
      show(
        "旧药圃 · 引灯叶",
        along
          ? "陆迟用剑鞘挑开枯根。叶脉里映出一个人，背着受伤的陈渡，一步一步走向山祠。"
          : "一滴灵露沿叶脉滚下。叶上浮出陆父的背影。他背着药工陈渡，往山祠里走。",
        "/scenes/mist-herb-garden.jpg",
        name,
      );
      add("leaf", "以灵息续住叶脉", "循灯影入阵", () => {
        f.leafProof = true;
        beat("echo", "石门后传来踩过枯叶的脚步声。");
      });
      break;
    case "station":
      show(
        "废驿 · 退信",
        "驿柜后压着半页退簿。那夜封山，陆父把最后一个船位让给伤者，装信的药篓又送回了灯塔。",
        "/scenes/mist-courier-station.jpg",
        name,
      );
      add("bellTrace", "照旧簿叩响铜铃", "循钟声入阵", () => {
        f.bellProof = true;
        beat("echo", "一长一短。门后的回声和船号对上了。");
      });
      break;
    case "echo":
      show(
        "山祠 · 回声阵",
        along
          ? s.story.luchi === "foundation"
            ? "“你托住阵眼。”陆迟并指回锋，剑气挑开压住归绳的石锁。"
            : "“你托住阵眼。”陆迟翻腕回锋，横剑接住坠下的归绳。"
          : "阵眼里缠着一截归绳。绳一松，祠后便响起许多人的脚步声。",
        "/scenes/shrine-relit.jpg",
        name,
      );
      if (!f.leafProof)
        add("otherLeaf", "再去药圃", "查明护送之人", () =>
          beat("garden", "归绳还系在药圃那一头。"),
        );
      if (!f.bellProof)
        add("otherBell", "再寻废驿", "查明迟信缘故", () =>
          beat("station", "驿铃在风里一响。"),
        );
      add("holdLine", "先稳归绳，再照阵眼", "让山下看见归途", () =>
        beat("home", "灵光沿绳落到谷底。避难室的石门缓缓退开。", "reunion"),
      );
      add("seekVoice", "循回声追最后一句", "听清陆父留下的话", () =>
        beat(
          "home",
          "风里那人喊道，“船先走，灯我守着！”最后一点回声落入灯芯。",
          "stone-echo",
        ),
      );
      break;
    case "home":
      show(
        "旧山祠 · 归灯",
        along
          ? "陆迟扶住灯盏。“小时候我以为，他只给我娘留灯。”山脚一盏，又一盏，灯依次亮了。"
          : "墙上刻满了避过山洪的名字。陆父的名字刻在最末，旁边是一道长痕，一道短痕。",
        "signal-refuge",
        name,
      );
      add("relight", "重燃归灯", "将旧事留在陆家信里", () => {
        f.litShrine = true;
        leave(
          along
            ? "陆迟收剑入鞘。“回去吧。灯下那段路，我认得了。”"
            : "信已到家。隔着重重山雾，归灯依然看得清。",
        );
      });
      return;
  }
  add("leaveTrail", "暂且折返", "保留寻亲进度", () =>
    leave(
      m.sea === 3 ? "信已送达，旧营仍可再访。" : "记下了来路。下回可接着寻访。",
    ),
  );
}
