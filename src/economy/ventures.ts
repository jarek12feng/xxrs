import { active, award } from "./peers/house";
import { reforge, subSeal } from "../equipment/reforging";
import type { Page } from "../high-realms/page";
import type { State } from "../world";
import { history, remember, short, transfer } from "./holdings";
import { bought, past, goals, type Event } from "./fortune";
import { book, type Desk } from "./market";
import { names } from "./legacy";
import { built } from "../abode/state";
import { plantAge } from "../abode/garden";

const mainHunt = (s: State) => s.journey.main === "blade";
export function risks(p: Page,lotusOnly=false) {
  const { s, b, v, has } = p,
    a = s.estate,
    h = a?.history,
    soul = s.realm === 3;
  if (
    !lotusOnly && ![
      "assembly",
      "imprint",
      "seals",
      "test",
      "heart",
      "emerge",
      "lands",
      "middle",
      "keys",
      "note",
      "one",
      "late",
      "release",
      "summit",
      "verdict",
    ].includes(v.scene)
  )
    return;
  const battle = (
    desk: Desk,
    id: string,
    title: string,
    name: string,
    hint: string,
    hp: number,
    atk: number,
    win: () => void,
    loss?: () => void,
    beast = false,
  ) => {
    const x = p.fight(
      id,
      title,
      name,
      hp,
      atk,
      (w) => {
        if (w) win();
        else if (loss) loss();
        else b.last = "阵势未散。养好伤，还能再试。";
      },
      hint,
      beast ? "beast" : "array",
    );
    x.section = desk;
    x.side = true;
  };
  if (h?.planted && plantAge(s) >= 60 && !past(s, "flower"))
    battle(
      "洞府",
      "guardLotus",
      "守住莲池",
      "霜角鹿",
      "失手或退让，母株被食 · 护山阵能挡两击",
      soul ? 675 : 420,
      soul ? 80 : 57,
      () => {
        remember(s, "flower");
        b.last = "霜角鹿踏水而去。莲心未损。"+(a?.deeds.includes("skyDeal")?"老修的极品已经易手，留下莲心可救人或延寿。":"养足一百二十年药力，可在元婴中期换极品。");
      },
      () => {
        remember(s, "wither");
        h.planted = h.age = 0;
        b.last = "鹿角挑断莲根，满塘只余碎叶。园中寻常药草无恙。";
      },
      true,
    );
  if(lotusOnly)return;
  if (v.power >= 300 && !past(s, "horn") && !past(s, "raidLost"))
    battle(
      "集市",
      "huntHorn",
      "入寒潭争夺蛟角",
      "寒潭鳞蛟",
      "角可售、可炼、可赠秦照晚 · 败退则失角",
      soul ? 705 : mainHunt(s) ? 334 : 390,
      soul ? 86 : mainHunt(s) ? 53 : 58,
      () => {
        remember(s, "horn", "splitRoot");
        b.last = "半截蛟角深嵌岩底，拔出时连起一株还神莲根。";
      },
      () => {
        remember(s, "raidLost");
        b.last = "岸上另一柄剑挑走了蛟角。水底只剩一片血色。";
      },
      true,
    );
  if (
    soul &&
    v.power >= 600 &&
    (bought(s, "key") ||
      has("oldAtlas") ||
      v.marks.some((k) => k.startsWith("unsealed-"))) &&
    !past(s, "opened")
  )
    battle(
      "传承",
      "openVault",
      "破剑魄，启遗府内门",
      "遗府镇门阵",
      "门上剑匣震响 · 镇阵石仅一枚，败退可再试",
      835,
      96,
      () => {
        remember(s, "riftGem", "opened");
        transfer(s, 0, 0, 1);
        b.last = "三剑归匣，石门缓缓沉下。唯一一枚极品，正是镇门之物。";
      },
    );
  if (soul && v.scene === "release" && !past(s, "removed"))
    battle(
      "旧约",
      "takeCore",
      "逆拆母印阵心",
      "七针残阵",
      "取一极品 · 余针反噬，护婴更险",
      735,
      88,
      () => {
        remember(s, "removed", "sealCore");
        transfer(s, 0, 0, 1);
        b.last = "阵心原是一枚极品。铜针齐颤，一道火线烙在元婴眉心。";
      },
    );
  if (
    h?.vessel &&
    h.station !== h.vessel &&
    (v.spentTool !== h.vessel || has("toolFixed")) &&
    !past(s, "trueName") &&
    s.month - h.started >= 60 &&
    h.victories >= 2
  )
    battle(
      "传承",
      "wakeSoul",
      "应答炉中夜鸣",
      "炉中器影",
      "五年两胜，入炉唤醒本命器 · 失手须修炉",
      soul ? 685 : 445,
      soul ? 80 : 60,
      () => {
        remember(s, "trueName");
        b.last =
          names[h.vessel || "tideSeal"] +
          "越过炉火，自行落在你的掌中。元婴后可用极品为它点灵。";
      },
      () => {
        h.furnace = s.month + 36;
        b.last = "火线烧穿炉膛。三年后可再开炉，或耗上品修复。";
      },
    );
  if (h && h.furnace > s.month) {
    const x = p.list.find((k) => k.id === "wakeSoul");
    if (x) x.blocked = "炉火未复";
  }
  if (a?.art === 3 && soul && !a.proofs?.includes(p.main))
    battle(
      "传承",
      "mirrorArt",
      "与碑中身印证第三式",
      "碑中真影",
      "照见本门破绽，胜后可悟末式",
      825,
      94,
      () => {
        remember(s, "mastered");
        (a.proofs??=[]).push(p.main);
        b.last = "碑中人先你半步收招。最后一式竟藏在这片空白里。";
      },
    );
  if (
    soul &&
    h?.duty &&
    h.duty !== "none" &&
    !past(s, "repairVein") &&
    !past(s, "cracked")
  )
    battle(
      "集市",
      "mendRift",
      "合拢断裂的灵脉",
      "地肺阴火",
      "得四上品，失手则地脉焚尽",
      795,
      93,
      () => {
        remember(s, "repairVein");
        transfer(s, 0, 4);
        b.last = "地火回落。几家掌门各留下一枚上品。";
      },
      () => {
        remember(s, "cracked");
        b.last = "地火夺走最后一点灵气。掌门们收回了阵资。";
      },
    );
}
export function settleVenture(s: State, old: State) {
  const h = s.estate?.history;
  if (!h) return "";
  let note = "";
  if (h.station && s.month >= h.until) {
    const k = h.station;
    h.station = "";
    h.until = 0;
    transfer(s, 0, 5);
    note = past(s, "sentSeal")
      ? "子印归位，主印重合。五上品已送抵府中。"
      : names[k] + "守满十年，携五上品归府。须重新御使。";
  }
  if (
    h.vessel &&
    h.started + 60 > old.month &&
    h.started + 60 <= s.month &&
    !past(s, "trueName")
  )
    note += " 炉火已足五年。携器两胜后，可应炉中夜鸣。";
  return note;
}
export function ventures(p: Page) {
  const { s, b, v, main, has } = p,
    a = s.estate,
    h = a?.history,
    soul = s.realm === 3;
  const t = book(p, "传承"),
    market = book(p, "集市"),
    family = book(p, "旧约");
  const done = (...keys: Event[]) => keys.some((k) => past(s, k));
  const next = goals[(goals.indexOf(h?.goal ?? "") + 1) % goals.length]!;
  market(
    "aim",
    "所求 · " + (h?.goal || "随缘"),
    "改为" + (next || "随缘") + " · 只作提醒",
    () => {
      history(s).goal = next;
      b.last = next ? "此后留意" + next + "的消息。" : "顺其自然。";
    },
  );
  if (
    past(s, "horn") &&
    !done("soldHorn", "giftHorn", "forgeHorn", "stormHorn")
  ) {
    const n = main === "blade" ? 4 : 2;
    market(
      "sellHorn",
      "出让蛟角",
      (main === "blade" ? "以剑剔出角髓 · " : "") + "得" + n + "上品",
      () => {
        remember(s, "soldHorn");
        transfer(s, 0, n);
        b.last = "角髓封进了商行的玉匣。";
      },
    );
    if (p.qin)
      family(
        "giftHorn",
        "把角髓留给秦照晚",
        "听雪添锋 · 她过裂界关时受益",
        () => {
          remember(s, "giftHorn");
          b.last = "秦照晚在刀背一抹。“等听雪开了锋，头一刀留给你看。”";
        },
      );
    if (!a?.runes.tideBlade)
      t("forgeHorn", "取角髓养剑", "下次炼剑抵一上品", () => {
        remember(s, "forgeHorn");
        b.last = "角髓入炉。炉底多了一簇青火。";
      });
    t("stormHorn", "留角护身", "雷劫与护婴首合卸力", () => {
      remember(s, "stormHorn");
      b.last = "一截角骨化作腕上鳞甲。";
    });
  }
  if (h?.vessel && h.furnace > s.month)
    t(
      "fixFire",
      "修补炉膛",
      "一上品 · 免等" + (h.furnace - s.month) + "月",
      () => {
        transfer(s, 0, -1);
        h.furnace = 0;
        b.last = "冷火复燃。";
      },
      short(s, 0, 1),
    );
  if (
    p.qin && active(s,"qin") &&
    built(s, "forge") &&
    !done("yieldFurnace") &&
    !h?.vessel &&
    !a?.soul
  )
    family(
      "yieldFire",
      "让听雪先入炉",
      "让炉三年 · 秦照晚回赠本命器炉资",
      () => {
        remember(s, "yieldFurnace").furnace = s.month + 36;
        b.last = "照晚挽起衣袖。“三年。等你的法宝入炉，头一道火我来守。”";
      },
    );
  if (!soul) return;
  reforge(p);
  if (v.power < 600 && !has("masterSeal") && (!h || h.duty === "none")) {
    for (const [id, label, hint] of [
      ["elder", "受澄渊长老印", "领二上品 · 三峰母印前受宗誓反噬"],
      ["guest", "入衡璇为客卿", "得星盘旧法 · 需借出一件法宝十年"],
      ["home", "自辟道场", "三上品立道场 · 守府、护花有阵助"],
      ["free", "独行山海", "不立宗誓 · 争遗府时先手"],
    ] as const) {
      const tool = s.treasures.artifacts[0];
      market(
        "duty-" + id,
        label,
        hint + ((s.journey.branch!=="none"||has("sectSeat"))?" · 此后不再接本脉掌印":""),
        () => {
          const r = history(s);
          r.duty = id;
          if (id === "elder") transfer(s, 0, 2);
          if (id === "home") transfer(s, 0, -3);
          if (id === "guest" && tool) {
            r.station = tool;
            r.until = s.month + 120;
            s.treasures.artifacts = s.treasures.artifacts.filter(
              (x) => x !== tool,
            );
          }
          b.last = label + "。山门送来一封求援帖，地肺阴火正焚断灵脉。";
        },
        id === "home"
          ? short(s, 0, 3)
          : id === "guest" && h?.station
            ? "法宝已在外镇脉"
            : id === "guest" && !tool
              ? "须御使法宝"
              : "",
      );
    }
  }
  if (
    (main === "breath" || subSeal(s)) &&
    !h?.station &&
    !done("lent", "owed") &&
    v.power < 1800 &&
    (subSeal(s) || built(s, "stars") || has("atlas"))
  ) {
    for (const k of s.treasures.artifacts) {
      const split = k === "tideSeal" && subSeal(s);
      if (!split && main !== "breath") continue;
      market(
        "anchor-" + k,
        "留" + names[k] + "镇脉",
        split
          ? "子印离身十年 · 主印减威，期满五上品"
          : "十年不能御使 · 期满五上品",
        () => {
          const r = remember(s, "lent");
          r.station = k;
          r.until = s.month + 120;
          if (split) remember(s, "sentSeal");
          else
            s.treasures.artifacts = s.treasures.artifacts.filter(
              (x) => k !== x,
            );
          b.last = "阵图沉入山腹。十年之后，法宝自归。";
        },
      );
    }
  }
  if (h?.station)
    market(
      "recallAnchor",
      "召回" + names[h.station],
      "余" + (h.until - s.month) + "月 · 毁约弃酬，赔一上品",
      () => {
        transfer(s, 0, -1);
        h.station = "";
        h.until = 0;
        remember(s, "owed");
        b.last = "阵图裂开一道缝。衡璇院收了赔礼，今后不再借阵。";
      },
      short(s, 0, 1),
    );
  if (v.power >= 1800 && has("sharp") && !done("gateGem", "rentedGate")) {
    t("takeGate", "拆解界闸神石", "得一极品 · 失去定标神石与赠图机会", () => {
      v.marks = v.marks.filter((x) => x !== "sharp");
      remember(s, "gateGem");
      transfer(s, 0, 0, 1);
      b.last = "神石裂开一道银线。界外那盏引路灯灭了。";
    });
    const c = v.council;
    if (c && c.cash[2]! >= 50000)
      market(
        "letGate",
        "与衡璇院共享界闸",
        "得五上品 · 定标时须抵住另一道神念",
        () => {
          c.cash[2]! -= 50000;
          transfer(s, 0, 5);
          remember(s, "rentedGate");
          b.last = "两道星光同时落在界闸上。";
        },
      );
  }
  if (
    v.bond !== "none" &&
    (v.bond === "su" ? p.su : p.qin) &&
    !v.passage &&
    !done("giftStone") &&
    !["suCross", "qinCross", "loneStep", "suTurned", "qinTurned"].some(has)
  ) {
    const su = v.bond === "su";
    family(
      "reserveGem",
      su ? "给婉宁留极品" : "给照晚留极品",
      "耗一极品 · 她独渡三关时得阵助",
      () => {
        transfer(s, 0, 0, -1);
        remember(s, "giftStone");
        if (v.bond !== "none") award(s, v.bond);
        b.last = su
          ? "她将星图一分为二。“你守好你那一岸。我会去的。”"
          : "照晚捏住石匣。“你那边，给自己留够了么？”";
      },
      short(s, 0, 0, 1),
    );
  }
  if (!done("tradeLore") && v.power >= 600 && v.power < 2400) {
    const text =
      main === "blade" ? "藏锋诀" : main === "spring" ? "返魂篇" : "流转图";
    t(
      "tradeLore",
      "换取失传的" + text,
      "一极品 · " +
        (main === "blade"
          ? "首击蓄两道剑痕"
          : main === "spring"
            ? "守势每三合回气"
            : "首合辨形引双器"),
      () => {
        transfer(s, 0, 0, -1);
        remember(s, "tradeLore");
        s.estate!.loreSchool=main;
        b.last = "旧简在掌中化为尘埃。" + text + "已烙入识海。";
      },
      !a?.art ? "先习本门第一式" : short(s, 0, 0, 1),
    );
  }
  if (
    v.power >= 1800 &&
    a?.soul &&
    !done("leaveTool") &&
    a.soul !== h?.station &&
    s.abode?.entrusted &&
    s.abode.entrusted !== "none"
  ) {
    const tool = a.soul;
    family(
      "leaveTool",
      "留" + names[tool] + "守府",
      "本命法宝留在人间 · 此后不能御使",
      () => {
        s.treasures.artifacts = s.treasures.artifacts.filter((x) => x !== tool);
        remember(s, "leaveTool");
        b.last = "你转身走出洞府。那道熟悉的灵光，第一次没有跟上来。";
      },
    );
  }
  const child = v.lives?.student;
  if (v.power >= 1800 && child && !child.passed && !done("leftGem"))
    family(
      "endow",
      "给沈砚舟留极品",
      "耗一极品 · 供他此后冲关",
      () => {
        transfer(s, 0, 0, -1);
        remember(s, "leftGem");
        award(s, "student");
        b.last = "沈砚舟把玉匣捧过头顶。“弟子记下了。”";
      },
      short(s, 0, 0, 1),
    );
  if (
    v.power >= 1800 &&
    (a?.art ?? 0) >= 3 &&
    !done("openBook", "sealedBook")
  ) {
    family(
      "openBook",
      "将本门三式刻上山壁",
      "弟子可观 · 敌手也能窥见破绽",
      () => {
        remember(s, "openBook");
        if (child && !child.passed) child.cash += 20000;
        b.last = "天未亮，山壁前已坐满弟子。山口也多了一道陌生剑痕。";
      },
    );
    family(
      "sealedBook",
      "封卷留府",
      "耗两上品 · 只交给继承洞府之人",
      () => {
        transfer(s, 0, -2);
        remember(s, "sealedBook");
        b.last = "最后一页合拢，封印落下。";
      },
      s.abode?.entrusted && s.abode.entrusted !== "none"
        ? short(s, 0, 2)
        : "先托付洞府",
    );
  }
}
export function legacyNote(s: State) {
  return [
    past(s, "leaveTool") && "此后山门逢敌，总有一道熟悉的灵光升起。",
    past(s, "openBook") && "后来，山壁上又添了第四式。",
    past(s, "sealedBook") && "府印换了主人，密卷也随印开封。",
    past(s, "leftGem") && "沈砚舟的炉火，又亮了许多年。",
  ]
    .filter(Boolean)
    .join(" ");
}
