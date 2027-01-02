import { familyVisit, familyTitle, beginFamily, luAlong } from "../second-volume/lu-letter";
import {inheritance as earnedLegacy} from "./breakthrough-roads";
import {learned} from "../insights/lessons";
import { shortcut } from "./shortcuts";
import { offering } from "../insights/treasures";
import { journeyMonths } from "./competition";
import { canGraft, graft, orchardHint } from "./orchard";
import {
  raceNotice,
  knowsShadow,
  arrival,
  saveTrack,
  report,
  distance,
  knowsPlace,
  chamber,
  detour,
  traces,
} from "./expeditions";
import { doorTrail } from "../abode/visits";
import { undercurrent, beyondSeal } from "./hidden";
import { isHall, inheritance } from "./lineage";
import { tideNote } from "./companion";
import { trial } from "./trial";
import type { Page } from "./page";
import { uses, old, lessons, places, type Lesson } from "./itinerary";
import { secretAt, isSkySite } from "../nascent-journey/sky-road";
import { ascendants, secretBeat } from "../combat";
import { luPresent, lives } from "../timeline/cultivators";
import { chiRoad } from "../second-volume/return-visits";

const names: Record<string, [string, string, number]> = {
  twinRiver: ["两界河", "归灯诀 · 雷下转守护心念", journeyMonths.twinRiver],
  heavenScale: [
    "天衡遗府",
    "归窍剑图 · 辨影后出剑",
    journeyMonths.heavenScale,
  ],
  inkstone: ["山河砚池", "山河砚 · 转守反震，可定梭门", journeyMonths.inkstone],
  shuttle: ["天外梭门", "太虚梭 · 穿隙反击，天外赶路至多两月", journeyMonths.shuttle],
  forgeEcho: ["洞府 · 丹火自明", "器纹引雷 · 失手会震裂器纹", 0],
  stranger: ["洞府 · 门外的自己", "分念追踪 · 有人同来争法", 0],
  undercurrent: ["潮隙深廊", "澄神玉髓 · 炼化后神识上限增六", journeyMonths.undercurrent],
  palace: ["归潮深殿", "霜页 · 可学截招或留针痕追查母印", journeyMonths.palace],
  letter: ["古渡 · 未寄的信", "石匣上的旧字", 2],
  starRuins: ["回星墟", "回星双盘 · 可错开界外身取界骨", journeyMonths.starRuins],
};
export function trailNotes(p: Page) {
  return [
    tideNote(p.s),
    p.has("echoArt") && "听澜回响 · 辨水下真身",
    p.has("sharedBook") && "截流步 · 辨后转守",
    p.has("innerJade") && "澄神玉髓 · 识海已拓宽",
    p.has("heldJade") && "玉髓待炼 · 回潮隙石台",
    p.has("twinPlate") && !p.has("iron") && "侧盘可伸入天炉冰窑",
    p.has("lesson-shed") && !p.has("vein") && "蜕影能引开无春冰针",
    p.has("lesson-snow") && !p.has("atlas") && "背风线通往碑阴",
    p.has("fordShared") && "古渡公图 · 第三痕分写两岸，回舟共守",
    p.has("fordKept") && "古渡私图 · 第三痕藏在袖底，可逆水穿峡",
    p.has("fordRule") && "识逆流 · 雷网之下另有一层潮",
    p.has("lesson-ruler") && "侧尺能校雷网底部",
    p.has("lesson-lamp") && "回剑能托住界闸悬灯",
    ...p.v.marks.flatMap((k) =>
      k.startsWith("sky-") || k.startsWith("lesson-")
        ? [
            k === "lesson-pear"
              ? orchardHint(p.s)
              : uses[k.split("-")[1] as keyof typeof uses],
          ]
        : [],
    ),
    (p.has("riverTaken") || p.has("riverShared")) && "归灯诀 · 雷下转守护心念",
    (p.has("scaleTaken") || p.has("scaleShared")) && "归窍剑图 · 辨后出剑",
    p.has("etched") && "丹火雷纹",
    p.has("cracked") && !p.has("repaired") && "器纹开裂，整备可修",
    p.has("shadowTaken") && "出窍分影",
    p.has("shadowShared") && "合辨星影",
    p.has("studentPin") && "试法席弟子留下的阵钉",
    p.has("frostTrade") && "霜法残卷",
    p.has("frostWitness") && "纪闻霜留证",
    p.has("starPlate") && (p.has("twinPlate") ? "回星双盘" : "回星主盘"),
    p.has("tradedShell") && (p.has("brokenShell") ? "雷蜕已碎" : "避雷蜕一枚"),
  ]
    .filter(Boolean)
    .join("　");
}
function routeLead(p: Page, options: string[]) {
  const scene = p.v.scene;
  if (scene === "test" && !earnedLegacy(p) && options.includes("palace"))
    return {place:"palace",name:"归潮深殿",hint:"破寒阵取霜页，两种处置皆可引雷"};
  if (["test", "heart"].includes(scene) && options.includes("twinRiver"))
    return { place: "twinRiver", name: "两界河", hint: "两界河有归灯诀，可护心念渡雷" };
  if (scene !== "gate") return;
  if (p.has("sky-skyWall") && options.includes("thunderWell"))
    return { place: "thunderWell", name: "雷脊", hint: "循界骨取雷脊，强攻三关各可落雷" };
  if (p.has("sky-thunderWell") && options.includes("skyWall"))
    return { place: "skyWall", name: "界外双峰", hint: "携雷脊寻界骨，强攻三关各可落雷" };
  if (p.main === "spring" && options.includes("headwater"))
    return { place: "headwater", name: "源水", hint: "长春与源水相合，护婴多回气" };
  if (p.main === "breath" && options.includes("starSea"))
    return { place: "starSea", name: "倒星", hint: "归元照倒星，定标前两合破影更利" };
  if (options.includes("skyWall"))
    return { place: "skyWall", name: "界外双峰", hint: "界外双峰间有界骨，可卸裂界反震" };
  if (options.includes("headwater"))
    return { place: "headwater", name: "源水", hint: "循逆流寻源水，护婴时可续脉" };
}
export function openPaths(p: Page) {
  const { v, add, b, s } = p;
  const options = places(s);
  if (!options.length) return;
  const omen = options.includes("forgeEcho")
    ? "丹火无风自明"
    : options.includes("stranger")
      ? doorTrail(s)
        ? "山外浮起半卷残经"
        : "门下浮现半行墨迹"
      : options.includes("inkstone")
        ? "潮底倒山，传有卸劲反震的灵宝"
        : options.includes("shuttle")
          ? "砚底裂了一线天光"
          : "分念入旧地，寻天外奇观";
  for (const site of ["forgeEcho", "stranger"]) {
    if (!options.includes(site)) continue;
    const furnace = site === "forgeEcho";
    const action = add(
      "home-" + site,
      furnace
        ? "探查炉下雷声"
        : doorTrail(s)
          ? "循墨迹追索残经"
          : "放一念看门下墨迹",
      furnace
        ? "投匣须二十四中品 · 辨火炼纹，收念熄火便失此机"
        : s.abode?.heard && !doorTrail(s)
          ? "追经成功或失手后，不再争门前阵石"
          : "分念出门，追踪经文",
      () => {
        v.trip = { place: site, step: 0, side: p.roll() < 50 ? 0 : 1 };
        b.cue = furnace ? "apothecary-bell" : "stone-echo";
        b.last = furnace ? "炉盖微微跳动。" : "神念贴着石阶，沿墨痕游了出去。";
      },
    );
    action.side = true;
    action.section = "洞府";
  }
  const lead = routeLead(p, options)?.hint || omen;
  add("paths", "游历与洞府", lead, () => {
    v.trip = { place: "paths", step: 0, side: 0 };
    b.last = "山水入眼。此刻收念，还来得及。";
  });
}
export function explore(p: Page) {
  const { s, v, show, b, add, mark, has, buy, fight } = p;
  const t = v.trip!,
    k = t.place,
    soul = s.realm === 3;
  function leave(text: string, ...marks: string[]) {
    mark(...marks);
    delete v.trip;
    b.last = text;
  }
  if(k==="letter" && s.second?.family){ familyVisit({s,b,add,show:(title,story,bg,name)=>show(title,story,bg,name,"one-brush")});return; }
  const step = (x: number, txt: string) => {
    t.step = x;
    b.last = txt;
  };
  const back = () =>
    add("back", "收念归来", "已辨旧路可接续，已耗年月与材料不返", () => {
      saveTrack(p);
      leave("神念归窍。");
    });
  if (k === "paths") {
    show(
      soul ? "一念万里" : "潮外山河",
      "" +
        (v.scene === "assembly"
          ? "距离诸宗会开山还有 " +
            Math.max(0, s.outerSea.notice! + 600 - s.month) +
            " 月。"
          : v.scene === "lands"
            ? "去时仍要过月，天炉不会等你。"
            : "眼前的事尚可搁一搁，走远路却也要花去岁月。"),
      soul ? "anchor-water" : "river-panorama",
      "",
      "vista",
    );
    back();
    const open = places(s);
    const lead = routeLead(p, open);
    if (lead) open.unshift(...open.splice(open.indexOf(lead.place), 1));
    for (const place of open) {
      const [name, clue, months] = isSkySite(place)
        ? ([secretAt(place).name, uses[place], secretAt(place).months] as const)
        : lessons.includes(place as Lesson)
          ? ([old[place as Lesson].name, uses[place as Lesson], 3] as const)
          : names[place]!;
      const revisit = place === "pear" && canGraft(s);
      const title = place==="letter" && (has("inkLetter") || s.realm===3) ? familyTitle(s) : revisit
        ? "药乡 · 回园接枝"
        : place === "stranger" && doorTrail(s)
          ? "山外 · 追索残经"
          : name;
      const span = distance(s, place, months);
      const link = shortcut(s,place);
      const alert = [link?.name, raceNotice(s, place, span)].filter(Boolean).join(" · ");
      const unknown = traces[place] && !knowsPlace(s, place);
      const label = unknown ? traces[place]!.sign : title;
      const target = lead?.place === place;
      const visit = add(
        "visit-" + place,
        target && !label.includes(lead.name) ? lead.name + " · " + label : label,
        revisit
          ? v.power >= 2399
            ? "长关已尽 · 可留花护婴，另需半年"
            : "择一接枝 · 借春行功或护婴还锋，另需半年"
          : place === "undercurrent" && has("heldJade")
            ? "携玉匣回石台炼化"
            : unknown
              ? "传闻可寻" + clue + (alert ? " · " + alert : "")
              : place === "pear" && v.power >= 2399
                ? "长关已尽 · 可取枝回园护婴"
                : clue + (alert ? " · " + alert : ""),
        () => arrival(p, place, "已至" + title + "。", span),
        "",
        span,
      );
      if (alert && visit.hint.includes(alert)) visit.travelNotice = alert;
    }
    for (const place of open) report(p, place);
    return;
  }
  if (t.detour) return chamber(p, k);
  if (k === "pear" && canGraft(s)) return graft(p);
  if (trial(p)) return;
  if (isHall(k)) return inheritance(p, k);
  if (k === "undercurrent") return undercurrent(p);
  if (isSkySite(k)) {
    if (has("unsealed-" + k)) return beyondSeal(p, k);
    const site = secretAt(k);
    const nextArt: Record<string, string[]> = {
      starSea: ["tide-eye"],
      hangingStone: ["ridge-bank", "star-steles"],
      skyWall: ["half-gate"],
      thunderWell: ["thunder-cleft", "sky-breach"],
      headwater: ["springless-valley"],
      lastStep: ["half-gate", "sky-breach"],
    };
    show(
      site.name + " · " + (t.step + 1) + "/" + site.path.length,
      t.step
        ? site.signs[site.path[t.step - 1]!]![1] + " " + site.clue
        : site.clue,
      nextArt[k]?.[t.step - 1] ?? site.art.split("/")[1]!,
      "",
      "grand-ruins",
    );
    site.signs.forEach(([label, clue, x, y], i) => {
      const a = add(
        "sign" + i,
        label,
        clue + " · 走错会回到入口",
        () => {
          if (site.path[t.step] !== i) {
            step(0, "神念被卷回入口。" + site.hint);
            b.cue = "failure";
            return;
          }
          if (t.step + 1 === site.path.length)
            step(t.step + 1, "道路尽处，阵心开了一线。");
          else step(t.step + 1, clue);
          saveTrack(p);
          b.cue = "discern";
        },
        "",
        1,
      );
      a.point = [x, y];
    });
    if (!t.step) detour(p, k);
    back();
    return;
  }
  if (lessons.includes(k as Lesson)) {
    const key = k as Lesson,
      d = old[key],
      i = t.side;
    show(
      d.name,
      t.step === 0
        ? d.opening
        : t.step === 1
          ? d.inspection[i]
          : d.measurement[i],
      d.image.split("/").at(-1)!.replace(".webp", ""),
      "",
      key === "pear" ? "one-brush" : "vista",
    );
    const start = p.list.length;
    if (t.step === 0)
      add("inspect", d.inspect, d.inspectLabel, () => step(1, d.opening));
    else if (t.step === 1)
      add("measure", d.measure, d.measureLabel, () => step(2, d.inspection[i]));
    else
      d.choices.forEach((text, c) =>
        add(
          "try" + c,
          text,
          "印证所见 · 一月",
          () => {
            if (c === i) step(3, "旧痕对上了。" + d.proved);
            else step(0, d.miss);
          },
          "",
          1,
        ),
      );
    p.list.slice(start).forEach((a, i) => (a.point = [i === 0 ? 35 : 68, 60]));
    back();
    return;
  }
  switch (k) {
    case "inkstone":
    case "shuttle": {
      const jade = k === "inkstone",
        id = jade ? "jade" : "sky",
        gear = ascendants[id],
        offer = offering(s,id),
        clue = secretBeat(s.realm, id, 0)!.clue;
      show(
        jade ? "山河砚池" : "天外梭门",
        t.step
          ? jade
            ? "砚灵翻掌，池底群山尽数倒悬。那滴墨悬在你眉心，越来越重。"
            : "梭灵抖开万道剑光，独留一线天隙。山河砚已压不住那道缝了。"
          : jade
            ? "满池墨痕都干了，独留一滴。指尖一点，水底万山接住指力，又原封不动地撞了回来。"
            : "山河砚镇住梭门。万道剑光里只剩一缕旧影，气息将绝，忽从剑隙穿出，一指点在执剑人眉心。",
        "" + (jade ? "ink-pool" : "shuttle"),
        "",
        "grand-ruins",
      );
      if (!t.step)
        buy(
          "prime",
          (offer.note ? offer.note+" · 唤醒" : "以器髓唤醒") + gear.name,
          offer.price,
          offer.months,
          (jade ? "卸劲反震" : "穿隙反击") + " · 须胜器灵，退败耗尽器髓",
          () => step(1, gear.name + "醒了。" + clue + "。"),
        );
      else
        fight(
          id,
          "应器灵之试",
          jade ? "山河砚灵" : "太虚梭灵",
          soul ? (jade ? 625 : 735) : 435,
          soul ? (jade ? 70 : 79) : 51,
          (w) => {
            if (!w) {
              step(0, "器髓散尽，" + gear.name + "仍在。补上器髓可再试。" + clue + "。");
              return;
            }
            if (jade) s.treasures.ascendant = { active: "jade", won: ["jade"] };
            else
              s.treasures.ascendant = { active: "sky", won: ["jade", "sky"] };
            v.relic = "none";
            leave(
              jade
                ? "墨滴落掌，化作山河砚。反击或辨影后转守，可借山势卸劲反震。"
                : "太虚梭穿过掌纹，山河砚收回。守势或辨影后反击可穿隙，破招时还能遁形避伤。",
              jade ? "relicJade" : "relicSky",
            );
          },
          (learned(s,k) ? "依旧痕蓄势，下合可借势反震 · " : "")+"败退耗尽器髓，胜则认主出战",
          "array",
        );
      break;
    }
    case "letter": {
      const canVisit = s.second && !s.second.flags.litShrine;
      const visit = () => add("findLu",familyTitle(s),"循旧信寻亲 · 可中途折返",()=>beginFamily(s));
      if (canVisit && (has("inkLetter") || s.realm===3)) {
          visit();
          show("古渡 · 陆家代收席",luAlong(s) ? "陆迟从船簿里抽出一张潮图。“看，这一笔是我爹划的。”" : "掌簿人翻开代收簿。陆家那一栏压着半张潮图。","ferry",luAlong(s)?"陆迟":"掌簿人","one-brush");
          back();return;
      }
      const road = chiRoad(s),
        alive =
          luPresent(s) && !road.traveling && !road.retreating && !road.distant;
      show(
        "石匣 · 一封未寄的信",
        road.tale +
          (alive
            ? "陆迟按着信封。里面那行字，写的是他父亲的名字。"
            : road.message),
        "ferry",
        alive ? "陆迟" : "",
        "one-brush",
      );
      add("readLetter", alive ? "陪他拆信" : "拿旧剑照信纸", "看清水印", () =>
        leave(
          alive
            ? "他一行一行念到渡口的名字，忽地笑了。“我找了半辈子，他也在找我。”"
            : "纸背还留着一条回家的路。",
          "inkLetter",
        ),
      );
      if(canVisit) visit();
      break;
    }
    case "palace": {
      const ji = s.month < lives.frost.end;
      show(
        "归潮深殿 · 霜法",
        t.step
          ? ji
            ? "纪闻霜在冰上写出两个名字。“我师妹当年在这里碎了丹。把残页还我，明日我就领你去见她。”"
            : "冰里封着一枚碎丹。六重寒纹，收势处却烙着七道针痕。"
          : "潮隙张开，霜页贴在门后。门轴一声不响，脚下却有七道寒光沿着血脉上行。",
        "sunken-palace",
        t.step && ji ? "纪闻霜" : "",
        "split-echo",
      );
      if (!t.step)
        fight(
          "frost",
          "破潮隙寒阵",
          "霜纹禁",
          439,
          51,
          (w) => {
            if (w) step(1, "阵眼裂开，残页背面的水纹直指古渡潮隙。");
          },
          "破阵后可取引雷霜纹，败可再试",
          "array",
        );
      else {
        if (!has("frostWitness"))
          add("keepPage", "留下霜法", "攻后辨影，截住追招", () =>
            leave(
              "掌上结了两层霜。霜纹可引雷，顺拓本可寻潮隙深廊。",
              "frostPage",
              "frostTrade",
            ),
          );
        add("returnPage", ji ? "还她残页" : "将针痕拓下", "留证追查母印", () =>
          leave(
            ji
              ? "她从冰里拔出阵钉。“正面这道霜纹能引雷。古渡潮隙的路，刻在背面。”"
              : "阵钉上刻着两家宗印，针痕间一道霜纹可引雷。",
            "frostPage",
            "frostWitness",
          ),
        );
      }
      break;
    }
    case "forgeEcho": {
      const left = t.side === 0;
      show(
        "洞府 · 丹火逆行",
        t.step === 0
          ? "丹火自行亮起。案上两匣一冷一热，雷音却落在冷处。"
          : t.step === 1
            ? left
              ? "左匣结霜，右匣火红。"
              : "右匣结霜，左匣火红。"
            : "青雷已经缠住器纹。收不住这一道，裂痕就会留下。",
        "chamber",
        "",
        "split-echo",
      );
      if (!t.step)
        add("listen", "以神识探匣", "辨明引雷处", () =>
          step(1, "火光越盛的地方，反而没有雷声。"),
        );
      else if (t.step === 1)
        ["左", "右"].forEach((x, i) =>
          buy(
            "box" + i,
            "将器髓送入" + x + "匣",
            2400,
            1,
            "投错则器髓烧尽，异象消散",
            () => {
              if (i === t.side) step(2, "丹火钻入雷心。");
              else leave("匣中只剩一撮灰。雷云已过。", "cooled");
            },
          ),
        );
      else {
        fight(
          "etch",
          "引雷入纹",
          "器中劫雷",
          467,
          54,
          (w) =>
            w
              ? leave("雷纹绕过指背。破招后换手，能再引一道雷。", "etched")
              : leave("器纹裂开。整备时可用器髓修补。", "cracked"),
          "退败器纹开裂，战中换手承伤增加",
          "array",
        );
        add("cool", "熄火保器", "放弃本次炼纹", () =>
          leave("雷声远去，炉中只剩余温。", "cooled"),
        );
        return;
      }
      break;
    }
    case "stranger": {
      const known = knowsShadow(v.marks);
      const trail = doorTrail(s);
      const shadow = trail
        ? known
          ? "碑阴那道影子跪在旧脚印尽头。失落的经页压在它膝下。"
          : "循着门槛上的脚印，一行墨字飘上山壁。有人正伸手来揭。"
        : s.abode?.heard
          ? "那道影子还攥着阵石。它每敲一下门槛，山壁上便多出一行墨字。"
          : known
            ? "碑阴见过的那道影子，比门外的你先一步跪了下来。"
            : "门外有人用你的声音念起半部残经。你明明没动，门下的影子却抬起了手。";
      show(
        trail
          ? "山外 · 半卷残经"
          : s.abode?.heard
            ? "洞府 · 影下墨迹"
            : "洞府 · 有人叫门",
        !t.step
          ? shadow
          : t.step === 1
            ? "阙行舟也在追那道残念。“经文一人一半。你要独占，先问问我这缕分神。”"
            : "两缕神念同时碰上残经。墨迹从第一行开始消失。",
        "blank-stele",
        t.step ? "阙行舟" : "",
        "split-echo",
      );
      if (!t.step)
        buy(
          "follow",
          known ? "循碑影追索" : "以阵石护身追索",
          known ? 16000 : 48000,
          3,
          "放一念出门",
          () => step(1, "另一只手也攥住了经页。"),
        );
      else if (t.step === 1) {
        add("alone", "争全篇", "胜可学出窍分影，败则失传", () =>
          step(2, "阙行舟收起了笑。"),
        );
        if (known)
          add("pair", "以碑文换下卷", "让出攻法，同参护念", () =>
            leave("他撕开经页。“门外那句，我替你应了。”", "shadowShared"),
          );
      } else {
        fight(
          "shadow",
          "抢回经页",
          "阙行舟",
          704,
          77,
          (w) =>
            leave(
              w
                ? "残念沉入识海。辨后出手，身外另有一剑。"
                : "他带走残卷。门外再没人应声。",
              w ? "shadowTaken" : "shadowLost",
            ),
          "退败则残卷易主",
        );
        return;
      }
      break;
    }
    case "starRuins": {
      show(
        "回星墟 · 两面星盘",
        t.step
          ? "余光里，侧盘还挂在最后一根锁链上。主盘正从指间滑落。"
          : "云鹤立在主盘上，枪尾一挑，三根锁链齐绷。主盘接着人界，侧盘后还有一道浅浅的归痕。",
        "hanging-sea",
        "",
        "sky-weight",
      );
      if (!t.step)
        fight(
          "disk",
          "拨开鹤枪，定主盘",
          "回星阵",
          609,
          68,
          (w) => {
            if (w) step(1, "云鹤收枪敛翼，主盘入手。再分一念，可能两盘俱失。");
          },
          "主盘可助定标",
          "array",
        );
      else {
        add("takeDisk", "收住主盘", "放弃侧盘", () =>
          leave("你用袖口擦亮归痕。", "starPlate"),
        );
        fight(
          "twin",
          "再接侧盘",
          "双星回流",
          705,
          77,
          (w) =>
            w
              ? leave(
                  "两盘重合，天关里可借它平息反震。",
                  "starPlate",
                  "twinPlate",
                )
              : leave("双盘一同跌回深渊。", "lostPlate"),
          "退败双盘俱失",
          "array",
        );
        return;
      }
      break;
    }
  }
  back();
}
export function prepareTravel(p: Page) {
  const { s, v, b, add, buy, has, mark } = p,
    gear = s.treasures.ascendant;
  if (has("cracked") && !has("repaired"))
    buy(
      "repair",
      "补好器纹",
      s.realm === 2 ? 3600 : 32000,
      3,
      "消去换手反震",
      () => {
        mark("repaired");
        b.last = "裂纹合拢。";
      },
    );
  if (gear)
    for (const id of gear.won) {
      const active = gear.active === id;
      if (active && v.trip?.place === "shuttle") continue;
      add(
        "relic-" + id,
        (active ? "收回" : "御使") + ascendants[id].name,
        active ? "收起灵宝" : ascendants[id].hint,
        () => {
          gear.active = active ? null : id;
          b.last = active
            ? "灵宝已收。"
            : ascendants[id].art + "，换势时可用。";
        },
      );
    }
}
