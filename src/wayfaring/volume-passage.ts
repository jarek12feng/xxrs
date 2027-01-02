import type { State } from "../world";
import { qiTrialLandscapes } from "../presentation/realm-landscapes";
import { isRoute, place, sites, type Site } from "./volume-atlas";
import type { TravelScenery, TravelTerrain } from "./travel-scenery";

export interface Passage {
  fromName: string;
  toName: string;
  scenery: TravelScenery;
  projection: boolean;
}

const signs: Partial<Record<Site, [TravelTerrain, string]>> = {
  spring: ["river", "山风里渐渐有了水声。"],
  cave: ["river", "石壁间水声回荡，深处传来一声轻响。"],
  estate: ["river", "一道药香随风而散，又从上游飘了回来。"],
  snow: ["snow", "雪线之上，隐约传来一声剑鸣。"],
  frontier: ["mountain", "云开了一线，几根石柱在云海里时隐时现。"],
  ford: ["sea", "舟影向前，水下那道青光却在逆流而上。"],
  palace: ["sea", "一片霜花逆潮而来，掠过指尖便化了。"],
  undercurrent: ["sea", "潮声忽远忽近，水下露出一道窄缝。"],
  twinRiver: ["river", "两道水光重叠处，浮着一点灯火。"],
  inkstone: ["river", "水中倒映着一座山。抬头去看，岸上空无一物。"],
  starRuins: ["mountain", "一道星火擦过断链，铁响从云下传来。"],
  forgeLand: ["mountain", "剑鞘渐热。千里之外，有人拨了一下炉火。"],
  valley: ["mountain", "越过最后一道山脊，满谷的草木都失了春色。"],
  stele: ["mountain", "云海尽处，碑影一道接着一道。"],
  letter: ["river", "潮落了。旧渡那几级石阶又露了出来。"],
  starSea: ["sea", "海水悬在云上，几颗星沉进了水底。"],
  thunderWell: ["mountain", "一线雷光从山下升起，没入云心。"],
  pear: ["river", "还没望见屋檐，风里已带了一丝梨香。"],
  lamp: ["mountain", "云间传来一声轻响，像是剑院里那只松动的灯钩。"],
  shed: ["river", "山泉下泛起细碎的银光，片片叠在一处。"],
  ruler: ["river", "旧渡的尺痕时隐时现，水光却一直往高处去。"],
  chime: ["river", "水面漾开一圈涟漪。钟响过了，余音还在。"],
  headwater: ["river", "水滴悬在半空，忽然向天上飞去。"],
  hangingStone: ["mountain", "风歇了。石碑背后，隐隐有一声啼哭。"],
  skyWall: ["mountain", "山根纹丝不动，两道山影却错开了一线。"],
  lastStep: ["mountain", "风声断了。前方的云也到了尽头。"],
  heavenScale: ["mountain", "一缕黑线系在剑图缺角，绷得笔直。"],
  shuttle: ["mountain", "山河砚轻轻一颤。天边闪过一道银丝。"],
  shadowPeak: ["snow", "一道山影压在雪上，另一道还在往前走。"],
};

export function volumeDeparture(game: State, action: string) {
  if (game.second?.scene === "crown" && action === "fly" && game.realm === 2) return "cloud";
  if (game.second?.scene === "oath") return "first";
  if (game.high?.scene === "assembly" && action === "attend") return "boat";
  if (action !== "paths" && isRoute(game, action)) return "route";
}

function origin(game: State, title: string) {
  if (game.realm === 0) return sites.home;
  if (game.realm === 1) return "三脉岔路";
  if (game.high?.scene === "assembly") return "会谷外";
  if (game.high?.scene === "lands") return "洞府";
  const here = place(game);
  if (here) return sites[here];
  if (game.high?.trip?.place === "paths")
    return game.realm === 3 ? "洞府" : "外海";
  return title.split(" · ")[0]!;
}

// Only a committed journey between scenes gets a shot. Opening the chart,
// recalling a thought and inspecting a clue at home stay in the current scene.
export function volumePassage(
  old: State,
  game: State,
  action: string,
  departure: string,
  destination: string,
  title: string,
  hasActor: boolean,
): Passage | undefined {
  if (
    old.life !== game.life ||
    old.realm !== game.realm ||
    game.status !== "alive" ||
    game.pending ||
    game.month < old.month
  )
    return;
  const kind = volumeDeparture(old, action);
  if (!kind || kind === "first") return;
  if (kind === "cloud") {
    if (game.second?.scene !== "river") return;
    return {
      fromName: "听松山", toName: "无名渡", projection: false,
      scenery: {
        departure, destination,
        mode: "flight", terrain: "river", panorama: "/art/wayfaring/river-panorama.webp",
        duration: 4800, cruise: "踏云过江", landing: { x: 27, y: 83 },
        departureNote: "剑还在鞘中。一步迈出，云气托住了你。",
        verse: "江风迎面而来。远处，水竟向天上流去。",
      },
    };
  }
  const boat = kind === "boat";
  if (boat ? game.high?.scene !== "ford" : game.month === old.month) return;
  const scene = game.qiJourney.volume?.scene;
  const walk = game.realm === 0;
  const site = walk
    ? scene === "cave" || scene === "door"
      ? "cave"
      : scene === "track" || scene === "spring" || scene === "stream"
        ? "spring"
        : undefined
    : place(game);
  if (!site) return;
  const projection = game.realm === 3;
  const [terrain, verse] = signs[site] ?? [
    "mountain",
    projection
      ? "身后风声渐远，眼前的山河却越发清晰。"
      : "丹光穿过层云，远山渐渐分明。",
  ];
  const trail = walk && scene === "track";
  const mode = walk ? "walk" : boat ? "sail" : "flight";
  return {
    fromName: origin(old, title),
    toName: trail
      ? "淬脉泉山道"
      : scene === "stream" && walk
        ? "淬脉泉支流"
        : sites[site],
    projection,
    scenery: {
      departure,
      destination,
      mode,
      terrain,
      verse: walk ? "风吹过晒药的竹架，桥下溪水潺潺。" : verse,
      ...(walk && {
        arrivalNote: trail ? "赤岩下碎石滚落，洞口露出两道爪印。"
          : scene === "stream" ? "冷水从石缝里涌了出来。"
          : site === "spring" ? "水声近了，泉上浮着一层薄雾。" : verse,
      }),
      panorama: walk
        ? qiTrialLandscapes.medicine
        : terrain === "mountain"
          ? "/scenes/cloud-frontier.jpg"
          : `/art/wayfaring/${terrain}-panorama.webp`,
      scenicWalk: walk,
      duration: walk ? 4400 : boat ? 6500 : projection ? 4800 : 5600,
      cruise: walk
        ? "沿溪过药圃"
        : boat
          ? "飞舟过海"
          : projection
            ? "一念千里"
            : game.realm === 2
              ? "凌云而行"
              : "御剑出山",
      ...(boat && {
        departureNote:
          game.month > old.month
            ? "等到开山，飞舟离岸。"
            : "开山的钟声响了，飞舟离岸。",
        boatDeparture: { x: 38, y: 49 },
        boatLeavesOnApproach: true,
        disembark: { x: 28, y: 78 },
      }),
      landing: {
        x: trail
          ? 49
          : projection && !game.high?.trip
            ? 16
            : walk || hasActor
              ? 22
              : 37,
        y: 80,
      },
    },
  };
}
