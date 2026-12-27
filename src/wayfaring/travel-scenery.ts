import { lizhaoLandscapes, qiTrialLandscapes, returningTideHall } from "../presentation/realm-landscapes";
import { cloudLedgeImage } from "../golden-core/cloud-ledge";
import { mistScenes } from "../mist";
import { roadScenes } from "../road";
import { foundationArrivalPoint } from "../foundation-journey/scene-approach";
import type { Destination, FoundationJourney } from "../foundation-journey/state";
import type { StoryRoute } from "./story-routes";
import { orchardBankArt, placeArt as nascentArt, starts as nascentStarts } from "../nascent-journey/scene-points";
import type { JourneyPlace } from "../nascent-journey/state";
import { goldenSceneEntry } from "../golden-scene/entry-points";
import { coastalTravelSound } from "./travel-audio";

export type TravelTerrain =
  "river" | "snow" | "mountain" | "sea" | "forest" | "settlement" | "ruins";
export interface TravelScenery {
  departure: string;
  destination: string;
  panorama: string;
  terrain: TravelTerrain;
  cruise: string;
  verse: string;
  mode: "flight" | "walk" | "sail";
  duration: number;
  scenicWalk?: boolean;
  pavilionRoute?: boolean;
  firstLandfall?: boolean;
  sound?: ReturnType<typeof coastalTravelSound>;
  departureNote?: string;
  boatDeparture?: { x: number; y: number };
  disembark?: { x: number; y: number };
  boatLeavesOnApproach?: boolean;
  arrivalNote?: string;
  leavingFerry?: FoundationJourney["ferryOutcome"];
  landing?: { x: number; y: number };
}
export interface TravelSceneryRequest {
  ruinDepth?: number;
  firstLandfall?: boolean;
  domain: string;
  from: string;
  to: string;
  mode: string;
  distance?: number;
  months?: number;
  fromName?: string;
  toName?: string;
  /** Round-trip service destinations do not coincide with the saved endpoint. */
  viaName?: string;
  /** Read-only presentation facts for scenes whose owning panel varies its backdrop. */
  context?: {
    gender?: string;
    companionshipStage?: string;
    seaCleared?: number;
    conclaveDepth?: number;
    goldenDirection?: import("../golden-story/state").GoldenStory["direction"];
    cloudStepReturn?: boolean;
    ferryOutcome?: FoundationJourney["ferryOutcome"];
    ferryMeeting?: import("../foundation-journey/heroine").HeroineJourney["meeting"];
    nascentBank?: string;
  };
}
interface PlaceScenery {
  image: string;
  terrain: TravelTerrain;
}
const place = (image: string, terrain: TravelTerrain): PlaceScenery => ({
  image,
  terrain,
});
const home = place("/scenes/moon-terrace.png", "settlement");
const forest = place("/scenes/mist-path.jpg", "forest");
const mountain = place("/scenes/cloud-frontier.jpg", "mountain");
const garden = place("/scenes/mist-herb-garden.jpg", "forest");
const station = place("/scenes/mist-courier-station.jpg", "ruins");
const oldFerry = place("/art/foundation-journey/wuming-ferry.webp", "river");
const cloudLedge = place(cloudLedgeImage, "mountain");
const seaFerry = place("/art/outer-sea/ferry.webp", "sea");
const inner = place("/art/qi-progression/qingshi-inner-platform.webp", "ruins");
const spring = place(
  "/art/qi-progression/medicine-valley-spring.webp",
  "river",
);
const frontier = place(
  "/art/foundation-journey/frontier-valley.webp",
  "mountain",
);
const pact = place("/art/secret-pact/zhaoxuan-outer-gate-v1.webp", "ruins");
const court = place("/art/conclave/court-empty-v1.webp", "settlement");
const vault = place(returningTideHall(0), "ruins");
const guildQuay = place("/art/auction/golden-guild-quay.webp", "sea");

/** Domain-qualified endpoints: "home" and "ferry" are not global place IDs.
 * Existing chapter backdrops are reused; old domains without an empty dedicated
 * scene use their regional environment, never a portrait as a landscape.
 */
export const travelSceneryPlaces: Readonly<
  Record<StoryRoute["domain"], Readonly<Record<string, PlaceScenery>>>
> = {
  inland: {
    home: place("/art/foundation-journey/journey-fork.webp", "mountain"),
    ferry: oldFerry,
    inn: place("/art/foundation-journey/roadside-pavilion.webp", "settlement"),
    estate: place("/art/foundation-journey/herb-estate.webp", "river"),
    snow: place("/art/foundation-journey/snow-gates.webp", "snow"),
    frontier,
    pact,
    stele: place("/art/world-story/foundation/broken-stele-inn.webp", "ruins"),
  },
  opening: {
    ferry: place("/art/initiation/herb-ferry-arrival.webp", "river"),
    apothecary: place("/art/scene2d/apothecary-floor-v1.png", "settlement"),
    forest,
    shrine: place("/scenes/shrine-relit.jpg", "ruins"),
  },
  road: {
    home: place("/scenes/apothecary.jpg", "settlement"),
    market: place(roadScenes.market.image, "settlement"),
    camp: home,
    pass: place(roadScenes.pass.image, "mountain"),
    beyond: place(roadScenes.beyond.image, "mountain"),
    lookout: place(roadScenes.lookout.image, "mountain"),
  },
  mist: {
    home: place(mistScenes.letter.image, "settlement"),
    camp: place(mistScenes.camp.image, "forest"),
    garden,
    station,
    gate: station,
    archive: place(mistScenes.archive.image, "ruins"),
    shrine: place("/scenes/shrine-relit.jpg", "ruins"),
  },
  qiNarrative: {
    home: place("/art/initiation/tingsong-admission-court.webp", "settlement"),
    cave: place("/art/world-story/qi/stone-ravine-vault.webp", "ruins"),
    branch: forest,
  },
  qi: {
    home: place("/scenes/mountain-market.jpg", "settlement"),
    site: spring,
  },
  golden: { home, path: garden, wall: cloudLedge },
  sea: {
    home: cloudLedge,
    wall: cloudLedge,
    ferry: seaFerry,
    ruins: place("/art/outer-sea/ruins.webp", "ruins"),
    guild: guildQuay,
    court,
    vault,
  },
  conclave: { ferry: seaFerry, court, vault },
  nascentJourney: {
    home: place(nascentArt.home, "settlement"), ferry: place(nascentArt.ferry, "sea"),
    orchard: place(nascentArt.orchard, "river"), furnace: place(nascentArt.furnace, "mountain"),
    pass: place(nascentArt.pass, "snow"), valley: place(nascentArt.valley, "mountain"),
    steles: place(nascentArt.steles, "ruins"), trialBank: place(nascentArt.trialBank, "river"),
    gate: place(nascentArt.gate, "ruins"), estate: place(nascentArt.estate, "river"),
    swordyard: place(nascentArt.swordyard, "settlement"),
  },
  lizhao: {
    away: seaFerry,
    harbor: place(lizhaoLandscapes.harbor, "sea"),
    outer: place(lizhaoLandscapes.outer, "ruins"),
    inner: place(lizhaoLandscapes.inner, "ruins"),
    chamber: place(lizhaoLandscapes.chamber, "ruins"),
    bay: place(lizhaoLandscapes.bay, "sea"),
  },
  pact: { frontier, inner: pact },
  contest: {
    home: place("/art/foundation-journey/journey-fork.webp", "mountain"),
    court: place("/art/sect-contest/tingsong-empty-v1.webp", "settlement"),
  },
  escort: { camp: home, pass: place(roadScenes.pass.image, "mountain"), site: forest },
  valley: { home: garden, site: place("/art/foundation-journey/signal-refuge.webp", "forest") },
  peak: { home: place("/art/scene2d/mist-fork-camp-v1.webp", "mountain"), site: forest },
  oldSea: {
    home: oldFerry,
    site: seaFerry,
  },
  relic: { home, site: inner },
  social: { home, site: forest },
  companion: {
    home,
    site: place("/art/companionship/survey-shelter.webp", "river"),
  },
  service: { home, site: forest, return: home },
};

function endpoint(domain: string, id: string, name?: string): PlaceScenery {
  // These authored adapters deliberately reuse "site" for distinct visits.
  if (id === "site") {
    if (domain === "qi") {
      if (name === "青石遗府·凝元内府") return inner;
      if (name === "散修探索") return place(qiTrialLandscapes.wander, "ruins");
      if (name === "宗门试炼") return place(qiTrialLandscapes.sect, "forest");
      if (name === "药谷修行") return place(qiTrialLandscapes.medicine, "forest");
      if (name === "药谷淬脉泉") return spring;
    }
    if (domain === "social") {
      if (name === "灯下小院") return home;
      if (name === "试剑台阶")
        return place("/scenes/sect-arena.png", "settlement");
    }
    if (domain === "service") {
      if (name === "山口药站")
        return place("/scenes/apothecary.jpg", "settlement");
      if (name === "青嶂旧阵") return station;
      if (name === "深山灵脉") return mountain;
    }
  }
  return travelSceneryPlaces[domain as StoryRoute["domain"]]?.[id] ?? forest;
}

const sceneryText: Record<TravelTerrain, { cruise: string; verse: string }> = {
  river: { cruise: "循川而行 · 两岸青山相送", verse: "水绕千峰，行路有归处。" },
  snow: { cruise: "渐入雪岭 · 云开见寒峰", verse: "越过层云，远山渐白。" },
  mountain: { cruise: "穿行群山 · 山外仍有山", verse: "山风引路，云影随身。" },
  sea: { cruise: "循潮远行 · 海天渐阔", verse: "潮声不歇，远岸在前。" },
  forest: { cruise: "沿旧路前行 · 林影渐深", verse: "松风过耳，山径向前。" },
  settlement: { cruise: "循路赴会 · 灯火渐近", verse: "山路转处，又见人家。" },
  ruins: { cruise: "循迹入山 · 旧址渐近", verse: "风过残阶，旧路未改。" },
};
const flightPanorama: Record<TravelTerrain, string> = {
  river: "/art/wayfaring/river-panorama.webp",
  snow: "/art/wayfaring/snow-panorama.webp",
  mountain: "/scenes/cloud-frontier.jpg",
  sea: "/art/wayfaring/sea-panorama.webp",
  forest: "/scenes/mist-path.jpg",
  settlement: "/art/foundation-journey/frontier-valley.webp",
  ruins: "/scenes/cloud-frontier.jpg",
};
const groundPanorama: Record<TravelTerrain, string> = {
  river: "/art/foundation-journey/frontier-valley.webp",
  snow: "/art/foundation-journey/snow-gates.webp",
  mountain: "/scenes/cloud-frontier.jpg",
  sea: "/art/wayfaring/sea-panorama.webp",
  forest: "/scenes/mist-path.jpg",
  settlement: "/scenes/mountain-market.jpg",
  ruins: "/scenes/mist-courier-station.jpg",
};

const ferryDeparture: Record<FoundationJourney["ferryOutcome"], string> = {
  escort: "岸上有人把药筐举过头顶，向已经过河的渡客招了招手。",
  break: "两截铜线还垂在石阶下。渡工把跳板搭过原先拦人的地方。",
  open: "风掀起渡牌上的公示，两堂的签印露了出来。读信人伸手压住纸角。",
  none: "渡工收回跳板，一声篙响从石驳岸传来。",
};

function pavilionPassage(input: TravelSceneryRequest, flight: boolean) {
  if (input.domain !== "inland") return;
  if (input.from === "ferry" && input.to === "inn") {
    const outcome = input.context?.ferryOutcome ?? "none";
    return {
      terrain: "river" as const, leavingFerry: outcome,
      panorama: flight ? flightPanorama.river : "/art/foundation-journey/wuming-riverbank.webp",
      cruise: "渡后药路",
      verse: ferryDeparture[outcome] + (flight
        ? "你沿河湾上空掠过，听雨亭的瓦顶先露出了树梢。"
        : "水声渐远，前面亭檐下有人正抖落斗笠上的雨。"),
    };
  }
  if (input.from !== "inn") return;
  switch (input.to) {
    case "estate": return {
      panorama: flight ? flightPanorama.river : "/art/foundation-growth/estate-marsh.webp",
      cruise: "晴川药路",
      verse: flight ? "溪流在脚下分成几股细渠，一直通到成排的药畦。你循着渠线压低剑尖。"
        : "田埂窄得只能落下一只脚。你沿水渠走，先闻见湿泥，再闻见庄里翻晒的草药。",
    };
    case "snow": return {
      panorama: flight ? flightPanorama.snow : "/art/foundation-journey/signal-refuge.webp",
      cruise: "雪岭山路",
      verse: flight ? "岭南的云擦过靴底。越过山脊，背阴处白了一整面，旧门埋在长长的雪影里。"
        : "石径绕到山阴，你把衣襟拢紧。再拐一道弯，前面人的鞋印已经落在薄雪上。",
    };
    case "frontier": return {
      panorama: flight ? flightPanorama.mountain : "/scenes/mist-path.jpg",
      cruise: "云外支路",
      verse: flight ? "栈道贴着崖壁，一段入云，一段又见天光。你放慢剑势，在断开的地方认出对岸的路。"
        : "树根把石径顶得高低不齐。你扶树绕过一处缺口，隔谷望见古道又露出了山腰。",
    };
  }
}

function coastalScenery(input: TravelSceneryRequest, sound: TravelScenery["sound"]): Partial<TravelScenery> | undefined {
  if (input.domain === "golden" && input.to === "wall" && input.mode === "walk") return {
    scenicWalk: true,
    cruise: "雾下石阶",
    verse: "丹光贴着石壁往前，一道阶沿着一道显出来。走到背风处，你回身记下崖脚可以系缆的地方。",
  };
  if (sound === "cloud") {
    const direction = input.context?.goldenDirection;
    return {
      cruise: "云壁风口",
      verse: direction === "sect" ? "旧册翻到缺页处，风从指间穿过。你将它收回怀里，敛住丹光，迎着横风往前。"
        : direction === "independent" ? "引荐人的话说到山口就尽了。你试着收窄护体的丹光，直到横风从两肩滑过去。"
        : "横风扑来，你收窄周身的丹光。雾里响起碎石滚落的声音，山外还有一处落脚地。",
      arrivalNote: "雾在身后合拢。石台边缘刻着几道浅槽，向海的一头磨得最深。",
    };
  }
  if (sound === "coast" && input.to === "guild") return {
    boatDeparture: { x: 76, y: 65 },
    disembark: { x: 65, y: 60 },
    landing: { x: 37, y: 71 },
    departureNote: "渡工把引航灯挂上船头，解开系缆。",
    cruise: "循灯赴馆",
    verse: "舵手绕过露水的礁背。前方青瓦下的铜灯还亮着，渡工抬手示意近岸。",
    arrivalNote: "船已系在会馆外的木栈上。沿青石阶上去，就能查阅金丹会讯。",
  };
  if (sound === "coast" && input.from === "guild" && input.to === "ruins") return {
    boatDeparture: { x: 78, y: 70 },
    boatLeavesOnApproach: true,
    disembark: { x: 53, y: 60 },
    landing: { x: 44, y: 78 },
    departureNote: "你把潮图递给渡工。船头转向画着两道水纹的礁口。",
    cruise: "循图穿外礁",
    verse: "左边的石牙仍在冲浪。渡工让过露出水面的石脊，朝外府门前的石台划去。",
    arrivalNote: "船在外府石台下系稳。你带上避潮行装，沿露出水面的石阶登岸。",
  };
  if (sound === "coast" && input.from === "guild") return {
    boatDeparture: { x: 78, y: 70 },
    disembark: { x: 37, y: 66 },
    departureNote: "会馆的石阶退到船尾，船头重新转向古渡。",
    cruise: "寻潮归渡",
    verse: "舵手循潮回到北岸。古渡的几根旧木桩越过浪头，又露了出来。",
    arrivalNote: "船已靠回古渡。上岸便是通往堤边的小径。",
  };
  if (sound === "coast" && input.context?.cloudStepReturn) return {
    departureNote: "船家照着你的勘路记号，向云壁背风的一侧转舵。",
    cruise: "背风泊点",
    verse: "船擦着岬角绕到背风面。侧壁的窄阶刚好露出，第三阶旁是你勘路时留下的记号。",
    boatLeavesOnApproach: true,
    disembark: { x: 39, y: 83 },
    arrivalNote: "船已在背风泊点系好。你敛住丹元，沿留过记号的窄阶登上云外石台。",
  };
  if (sound === "coast" && input.to === "home") return {
    departureNote: "古渡的木桩渐渐退到船尾。船头循着岬角转向云壁。",
    cruise: "归山海路",
    verse: "云壁从海雾里现出轮廓。船绕入山脚的背风处，石阶从潮水边往上延伸。",
    boatLeavesOnApproach: true,
    disembark: { x: 39, y: 83 },
    arrivalNote: "船已泊在岬脚。你沿石阶登上云外石台，台后的旧路通往听松行前居。",
  };
  if (sound === "coast") return {
    firstLandfall: input.firstLandfall,
    departure: groundPanorama.sea,
    departureNote: "从石台下的泊点登舟，渡工松开了系在岬边的缆绳。",
    disembark: { x: 37, y: 66 },
    cruise: "云壁外海",
    verse: "起初回头还望得见云壁，后来连山影也沉了下去。船头转过礁背，浪声里多了一声木桩的轻响。",
    arrivalNote: "船贴近栈桥边的泊船，缆绳擦过桩头。你顺搭板上岸，堤脚有人蹲着看水。",
  };

}

function lizhaoPursuitVoyage(input: TravelSceneryRequest) {
  if (input.domain !== "lizhao" || input.mode !== "sail") return;
  const approach = { boatLeavesOnApproach: true, disembark: { x: 36, y: 78 } };
  if (input.to === "bay") return { ...approach,
    cruise: "伏潮湾外的浅礁",
    verse: "船头擦过浅礁的白沫。趁回潮尚缓，你让船顺着岸边的系缆桩驶入湾内。",
  };
  if (input.to === "return") return { ...approach,
    cruise: "绕行北侧旧航道",
    verse: "药船驶过北侧潮口。相接的两船交换药匣后，各自掉头，沿旧航道驶回港口。",
  };
  if (input.from === "bay") return { ...approach,
    cruise: "循浅礁外路回港",
    verse: "你等回潮退过石脊，才让船驶出礁口。离照港的系缆桩渐渐分明。",
  };
}

function ruinWalkVerse(from: string, to: string, depth: number) {
  if (from === "vault") return depth
    ? "深殿的镜光渐远，石阶尽头又见会谷的旗影。"
    : "外殿的水声渐远，石阶尽头又见会谷的旗影。";
  if (to === "vault") return depth
    ? "定神珠在掌心轻颤。越过外殿，前方石镜里多了一道人影。"
    : "沿背潮的石道走到尽头，外殿的水面上浮着一点珠光。";
  if (from === "ruins") return depth
    ? "踏出内府，顺着退潮石道走回古渡。"
    : "外府的石阶又漫上了水，古渡的船灯已在眼前。";
  return depth ? "越过外府的铜门，内府的石阶还浸在水里。" : "潮水退下，石道一直通到外府门前。";
}

/** Pure scene projection, called once per itinerary. Animation never reprices it. */
export function travelScenery(input: TravelSceneryRequest): TravelScenery {
  const depth = input.ruinDepth ?? (input.domain === "conclave"
    ? input.context?.conclaveDepth : input.context?.seaCleared) ?? 0;
  function currentEndpoint(
    id: string,
    name: string | undefined,
    arriving: boolean,
  ): PlaceScenery {
    if (input.domain === "nascentJourney" && id === "trialBank" && input.context?.nascentBank === "orchard")
      return place(orchardBankArt, "river");
    if (input.domain === "golden" && input.from === "home" && input.to === "wall" && id === "home")
      return mountain;
    if (id === "vault" && (input.domain === "conclave" || input.domain === "sea"))
      return place(returningTideHall(depth), "ruins");
    if (input.domain === "companion" && id === "site") {
      const image =
        input.context?.gender === "female"
          ? "lamp-room"
          : input.context?.companionshipStage === "done"
            ? "print-workshop"
            : "survey-shelter";
      return place(`/art/companionship/${image}.webp`, "river");
    }
    if (
      input.domain === "sea" &&
      id === "ruins" &&
      depth > 0 &&
      !(input.from === "guild" && input.mode === "sail")
    )
      return place("/art/outer-sea/inner.webp", "ruins");
    // Mist's initial letter departs from the cloud pavilion, while its resolved
    // homecoming actually lands at the market tea stall (mistScenes.home).
    if (input.domain === "mist" && id === "home" && (arriving || name === "坊市茶摊"))
      return place("/scenes/mountain-market.jpg", "settlement");
    return endpoint(input.domain, input.domain === "lizhao" && id === "return" ? "harbor" : id, name);
  }
  const departure = currentEndpoint(input.from, input.fromName, false);
  const destination = currentEndpoint(input.to, input.toName, true);
  const via = input.viaName
    ? endpoint(input.domain, "site", input.viaName)
    : undefined;
  const mode =
    input.mode === "flight"
      ? "flight"
      : input.mode === "sail"
        ? "sail"
        : "walk";
  const terrain = mode === "sail" ? "sea" : (via ?? destination).terrain;
  const distance = Number.isFinite(input.distance)
    ? Math.max(0, input.distance!)
    : 0;
  // Nearby transitions stay brief. World months never become real waiting time.
  const duration =
    mode === "walk"
      ? distance <= 60
        ? 2800
        : distance <= 300
          ? 4000
          : 5500
      : mode === "sail"
        ? 8000
        : 9000;
  const passage = pavilionPassage(input, mode === "flight");
  const sound = coastalTravelSound(input);
  const coastal = coastalScenery(input, sound);
  const vaultPath = input.domain === "conclave" && [input.from, input.to].includes("vault");
  const tidePath = input.domain === "sea" && [input.from, input.to].includes("ruins");
  return {
    departure: departure.image,
    destination: destination.image,
    panorama:
      mode === "flight" ? flightPanorama[terrain] : groundPanorama[terrain],
    terrain,
    ...sceneryText[terrain],
    ...(input.domain === "qi" && mode === "walk" && input.toName === "药谷淬脉泉" && {
      panorama: groundPanorama.forest,
    }),
    ...coastal,
    ...lizhaoPursuitVoyage(input),
    ...(vaultPath && mode === "sail" && {
      cruise: "循主流抢渡",
      verse: "小舟顺着潮图标出的主流穿过水口。转过礁背，潮门的石阶露出水面。",
      boatLeavesOnApproach: true,
      disembark: { x: 37, y: 84 },
      arrivalNote: "你在潮门下船，登上归潮外殿的石阶。",
    }),
    ...((vaultPath || tidePath) && mode === "walk" && {
      scenicWalk: true,
      verse: ruinWalkVerse(input.from, input.to, depth),
    }),
    ...(input.domain === "inland" && input.from === "home" && input.to === "ferry" && mode === "walk"
      ? {
          scenicWalk: true,
          panorama: "/art/foundation-journey/wuming-riverbank.webp",
          cruise: "无名渡上游",
          verse: {
            strength: "过石梁时，你松开扶着岩壁的手。身后的挑夫踩过那块松石，担子只轻轻晃了一下。河湾里有人在收缆。",
            insight: "你沿着石梁承重的那一侧过了河。回头看，后来人也循着尺绳留下的记号，一步步踩到了实处。",
            supplies: "石缝里的细根还带着药草的湿气。你踏过梁面，桥下没有再往下掉泥。沿堤走出半里，船棚露出一角。",
            none: "河水把堤脚的青石洗得发亮。绕过最后一株老松，乌篷船贴在木桩旁，缆绳随水一松一紧。",
          }[input.context?.ferryMeeting ?? "none"],
        }
      : {}),
    ...(passage && { ...passage, scenicWalk: true, pavilionRoute: true }),
    ...(input.domain === "service" && input.viaName
      ? { cruise: `循路往返 · 途经${input.viaName}` }
      : {}),
    mode,
    sound,
    duration,
    landing: coastal?.landing ?? (sound ? goldenSceneEntry
      : input.domain === "nascentJourney" ? nascentStarts[input.to as JourneyPlace]
      : input.domain === "inland" && ["home", "ferry", "inn", "estate", "snow", "frontier"].includes(input.to)
        ? foundationArrivalPoint(input.from as Destination, input.to as Destination)
        : input.domain === "conclave" && input.to === "court"
          ? { x: 28, y: 82 } : { x: 24, y: 87 }),
  };
}
