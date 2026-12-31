import { lives } from "../timeline/cultivators";
import { lotusWindow } from "../high-realms/tide-blade";
import { traces } from "../high-realms/traces";
import { cutOff } from "../high-realms/competition";
import type { State } from "../world";
import type { Site } from "../wayfaring/volume-atlas";
import { chambers, learned, lessons, type Chamber } from "./lessons";

export const inner: Record<Chamber, string> = {
  twinRiver: "riverLamp",
  heavenScale: "scale",
  inkstone: "jade",
  starRuins: "plate",
  undercurrent: "marrow",
  palace: "frost",
  shuttle: "sky",
  starSea: "star",
  hangingStone: "stone",
  skyWall: "bone",
  thunderWell: "lightning",
  headwater: "source",
  lastStep: "step",
};
const doors = Object.fromEntries(Object.entries(inner).map(([k, v]) => [v, k]));
const rumours: Record<string, string> = {
  river: "绳头还在水里打转。船工望着那截衣袖，忘了收篙。",
  home: "山门三条路，归来的人提剑时，手腕都稳了些。",
  cave: "药床边一小撮纸灰，底下还压着半行小字。",
  peak: "山风往西，掌门剑上的穗子却指着东边。",
  ferry: "照水盘缺了一块。井下那轮月，偏偏是圆的。",
  inn: "有个旧识使剑，总爱拿茶盏比划最后半招。",
  cliff: "崖上有字，潮声一响，石缝就宽了一分。",
  ford: "两岸的尺痕都磨平了，船家却还认得第三道。",
  assembly: "会谷风口，胜者留下的脚印偏了半寸。",
  forgeLand: "星火落进天炉，炉外已有一道剑光等着它。",
  valley: "谷中不见一片新叶，泉底却有根须动了动。",
  lamp: "旧演武场的木桩歪了一根。夜里点灯，影子倒是齐的。",
  shed: "泉边一具空蜕，水下却有两个人影。",
  shadowPeak: "峰顶的雪印突然断了，背风处多了一线暗影。",
  ruler: "旧尺正面刻着潮高，侧面还有一道新划痕。",
  chime: "天门合上许久，耳边仍有一道钟音没落下去。",
  letter: "石匣锁眼里塞着半角信封，封泥至今未破。",
  forgeEcho: "炉火灭了，炉盖下还压着一声雷。",
  stranger: "门外那人抬手时，袖口的墨迹和你的一模一样。",
  spring: "潭下有四处水声。蟒尾扫过，水流竟往高处去。",
  sluice: "石涧外一柄断刀沉在水里，刀锋朝着上游。",
  well: "井中有三个月亮，水面却只晃了一下。",
  moon: "沉月台下有六道水痕，月落时会换位。",
  shell: "潮声里有三股暗流，铜甲下还压着一只碎瓶。",
  stele: "碑背无字，夜半却有一颗星沉进石里。",
  flight: "石台上的碎石，怎么会往里飞？",
  array: "照玄的阵心缺了一角，外桩上还留着指痕。",
  snow: "雪落在剑脊上，剑尖下的雪却先化了。",
  estate: "两株灵参共用一条须根，药农迟迟没有下锄。",
  frontier: "罡风转过三趟，风眼里还有一根孤桩。",
  pear: "故乡的梨树开了花，水渠里却落满了去年的叶子。",
  gate: "界壁裂开的一瞬，散去的神念会再亮一次。",
};
export function leadText(s: State, k: string, nearby = false) {
  const a = lessons[k]!;
  const room = doors[k] ?? k;
  const trace = traces[room];
  if (trace) {
    const r = s.high?.routes?.[room];
    if (r?.path || learned(s, inner[room as Chamber])) return a.clue;
    if (s.high?.trip?.place === room && s.high.trip.detour) return trace.find;
    return r ? trace.source : trace.sign + "。";
  }
  const visited =
    s.qiJourney.volume?.trail?.[(k === "array" ? "outer" : k) as Site] !==
    undefined;
  if (nearby || visited || ["founding", "golden", "clearSky"].includes(k))
    return a.clue;
  return (
    rumours[k] ||
    (learned(s, a.pair)
      ? "「" +
        lessons[a.pair]!.name +
        "」只有半式，余下的痕迹在" +
        a.site +
        "。"
      : "传闻" + a.site + "留有一式，可借来" + a.gift + "。")
  );
}
export function trailNotes(s: State, site: Site) {
  const key = site === "outer" ? "array" : site;
  const room = Object.hasOwn(chambers, key);
  const passed = room && !!s.high?.routes?.[key]?.path;
  const prize = room ? inner[key as Chamber] : undefined;
  const k = prize && passed ? prize : key;
  const a = lessons[k]!;
  if (!a || learned(s, k)) return [];
  const lost = missed(s, k);
  if (lost) return [lost];
  if (room && !passed)
    return [leadText(s, k) + " 旁室留有" + a.gift + "之法。"];
  if (!room && s.qiJourney.volume?.trail?.[site] === undefined)
    return [leadText(s, k)];
  const partner = lessons[a.pair]!;
  return [
    (room ? "正门" : "可悟") +
      "「" +
      a.name +
      "」· " +
      a.gift +
      (learned(s, a.pair)
        ? "，可合参已有的「" + partner.name + "」。"
        : "，与" + partner.site + "所悟相合。"),
  ];
}

// Let the player plan the next breakthrough before committing the pill or calling lightning.
export function visibleLead(s: State, k: string) {
  return (
    lessons[k]!.realm <= s.realm ||
    k === ["founding", "golden", "clearSky"][s.realm]
  );
}

// Old leads remain readable, including alternatives foreclosed by a choice.
// Never advertise a lost rubbing as a reason to make another journey.
export function missed(s: State, k: string) {
  if (learned(s, k)) return "";
  if (k === "founding" && s.realm >= 1)
    return "筑基已成，未留下完整的三息心诀。";
  if (k === "golden" && s.realm >= 2) return "金丹已成，未留下无漏丹纹。";
  if (k === "flight" && s.realm >= 1) {
    const v = s.qiJourney.volume;
    if (v?.scene === "flight" && v.flags.core) return "";
    return "初御剑时未能复原阵枢。";
  }
  const h = s.high,
    marks = h?.marks ?? [];
  const has = (m: string) => marks.includes(m);
  const room = Object.hasOwn(chambers, k);
  const path = h?.routes?.[k]?.path;
  const completed = room && learned(s, inner[k as Chamber]);
  if (room && path === "late")
    return completed ? "拓片已失，正门已过。" : "拓片已失，正门仍可另取传承。";
  if (room && !path && h && s.month > cutOff(s, k, traces[k]!.months))
    return completed ? "拓片已失，正门已过。" : "拓片已失，正门仍可另取传承。";
  if (completed) return "正门已过，未取旁室拓片。";
  if (
    (k === "riverLamp" || k === "twinRiver") &&
    s.realm === 2 &&
    s.month >= lives.frost.end &&
    h?.trip?.place !== "twinRiver"
  )
    return "纪闻霜已逝，失灯渡不再现身。";
  if (
    (k === "undercurrent" || k === "marrow") &&
    s.realm === 3 &&
    !has("heldJade") &&
    h?.trip?.place !== "undercurrent"
  )
    return "未将玉匣带出，潮隙已合。";
  if (
    k === "blade" &&
    s.itemGrowth.golden.blade === "none" &&
    h &&
    (s.realm > 2 ||
      (s.itemGrowth.golden.heard &&
        (h.due - s.month < lotusWindow ||
          !["pool", "pactPort"].includes(h.scene))))
  )
    return "离照器室已封，未带出剑胚。";
  if (k === "echoBell" && s.high && !s.second?.flags.furnace)
    return "未留下听雪旧炉的余火。";
  if (k === "echoMirror" && s.high && !s.foundationJourney.moon?.prize)
    return "未留下沉月台的镜痕。";
  if (k === "echoLamp" && s.realm > 2 && !has("wick"))
    return "未留下破灯的火纹。";
  if ((k === "scale" || k === "heavenScale") && has("scaleLost"))
    return "剑图已归阙行舟。";
  if ((k === "riverLamp" || k === "twinRiver") && has("riverLost"))
    return "归灯诀已归纪闻霜。";
  if ((k === "plate" || k === "twins" || k === "starRuins") && has("lostPlate"))
    return "双盘已坠。";
  if (k === "twins" && has("starPlate")) return "主盘已收，侧盘已失。";
  if (k === "frost" && has("frostWitness")) return "当时留了针痕，未留霜法。";
  if (k === "frostProof" && has("frostTrade"))
    return "当时留了霜页，未留针痕。";
  if (k === "forgeEcho" && (has("cooled") || has("cracked")))
    return "炉火已熄，修器只能消去反震。";
  if (k === "stranger" && has("shadowLost")) return "残经已经易主。";
  if (k === "clearSky" && s.nascentSoul.failures)
    return "初渡失手，仍可渡雷结婴。";
  if (k === "lotus" && has("lotusLost")) return "已错过首采。";
  if (k === "mirror" && s.second && s.second.mirror !== "none")
    return "照隙镜已由他人拍下。";
  if (
    ["bladeHome", "herbHome", "windHome"].includes(k) &&
    s.second?.home &&
    s.second.home !== "plain"
  )
    return "已在别处安家。";
  if (
    (k === "river" && learned(s, "basket")) ||
    (k === "basket" && learned(s, "river"))
  )
    return "渡口那一刻，你已做了选择。";
  if (["spring", "well", "sluice", "moon", "shell"].includes(k)) {
    const id =
      k === "moon" ? "pool" : (k as "spring" | "well" | "sluice" | "shell");
    if (s.qiJourney.volume?.shallows?.[id]?.result === "lost")
      return "当时未能解开水阵。";
  }
  if (
    s.realm > lessons[k]!.realm &&
    ![
      "inkstone",
      "jade",
      "marrow",
      "undercurrent",
      "echoBell",
      "echoMirror",
      "echoLamp",
      "banner",
      "drum",
      "swordCase",
      "blade",
    ].includes(k)
  )
    return "旧事已过，未得此式。";
  return "";
}
