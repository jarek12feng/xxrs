import { canReachEstate } from "./fullworks-state";
import { destinations } from "../foundation-journey/content";
import { travelLocation } from "../wayfaring/rules";
import type { RouteNode } from "../landmarks";
import { foundFurnace, knownOrchard, nascentJourneyBusy, type JourneyPlace } from "./state";
import { nascentJourneyQuote } from "./rules";
import type { State } from "../world";
import { nascentJourneyGoal } from "./view";
import { orchardBankArt } from "./scene-points";

const sites = {
  swordyard:["swordyard","青岳宗 · 旧剑院","/art/sect-contest/tingsong-empty-v1.webp"],
  estate: ["inland-estate", "晴川药庄", "/art/foundation-journey/herb-estate.webp"],
  home: ["outer-ferry", "古渡静室", "/art/foundation-growth/meridian-retreat.webp"],
  ferry: ["returned-ship", "古渡 · 天外归舟", "/art/nascent-journey/returned-ship.webp"],
  orchard: ["old-orchard", "药乡 · 旧梨园", "/art/nascent-journey/pear-orchard.webp"],
  furnace: ["cloud-forge", "回星墟 · 云外铸天炉", "/art/nascent-journey/cloud-forge.webp"],
  valley: ["nascent-valley", "断潮山 · 无春药谷", "/art/nascent-journey/springless-valley.webp"],
  gate: ["half-gate", "旧界闸 · 天门裂隙", "/art/nascent-journey/half-gate.webp"],
  steles: ["nascent-steles", "旧界闸 · 无字碑林", "/art/nascent-journey/star-steles.webp"],
  trialBank: ["trial-bank", "试航接舟岸", "/art/nascent-journey/ridge-bank.webp"],
  pass: ["pass", "青嶂关 · 雪岭地脉", "/art/foundation-journey/snow-gates.webp"],
} as const;

function bankSite(s: State): readonly [string, string, string] {
  return s.nascentJourney.voyage.bank === "orchard"
    ? ["trial-bank", "药乡 · 旧堤接舟岸", orchardBankArt]
    : ["trial-bank", "青嶂 · 背水湾", "/art/nascent-journey/ridge-bank.webp"];
}

export function nascentJourneySite(s: State, place: JourneyPlace) {
  return place === "trialBank" ? bankSite(s) : sites[place];
}

function physicalSite(s: State): readonly [string, string, string] {
  if (s.outerSea.location === "ferry") return nascentJourneySite(s, s.nascentJourney.location);
  if (s.outerSea.location === "guild") return ["outer-guild", "沧澜会馆", "/art/auction/golden-hall.webp"];
  if (s.outerSea.location === "ruins") return ["outer-ruins", "退潮遗迹", s.outerSea.cleared ? "/art/outer-sea/inner.webp" : "/art/outer-sea/ruins.webp"];
  const place = travelLocation(s);
  if (place === "home") return ["inland-home", "听松行前居", "/scenes/moon-terrace.png"];
  if (place === "pact") return ["inland-pact", "照玄遗府", "/art/secret-pact/zhaoxuan-chamber.webp"];
  if (place === "stele") return ["inland-stele", "断碑驿", "/art/world-story/foundation/broken-stele-inn.webp"];
  return [`inland-${place}`, destinations[place].name, `/art/foundation-journey/${destinations[place].image}.webp`];
}

export function nascentLandmark(s: State) {
  const [key, title, image] = physicalSite(s);
  return { chapter: "road" as const, key, title, image, goal: nascentJourneyGoal(s) };
}

/** Retain known old roads on the atlas; project only the sites actually discovered in this life. */
export function addNascentMapSites(s: State, nodes: RouteNode[]) {
  const j = s.nascentJourney;
  if (s.realm !== 3 || s.nascentSoul.ability !== "done") return nodes;
  const atQuay = s.outerSea.location === "ferry" && s.conclave.location === "away" && s.lizhao.location === "away";
  const away = nascentJourneyBusy(s);
  const result = away ? nodes.map(n => ({...n, current:false, intent:undefined} as RouteNode)) : [...nodes];
  const discovered = [
    { place:"swordyard",move:"visitSwordyard",known:j.boat.landed,visited:!!j.oldSites?.readings.lamp,x:35,y:65 },
    { place:"ferry", move:"visitFerry", known:true, visited:j.boat.landed, x:91, y:44 },
    { place:"estate", move:"visitEstate", known:canReachEstate(j), visited:j.fullWorks.phase === 3 && j.works.plan === "lamp", x:88, y:86 },
    { place:"orchard", move:"visitOrchard", known:knownOrchard(j), visited:j.boat.tree, x:20, y:28 },
    { place:"furnace", move:"flyFurnace", known:foundFurnace(j), visited:j.furnace.reading || j.furnace.fixed, x:47, y:10 },
    { place:"valley", move:"flyValley", known:j.boat.landed, visited:j.valley.surveyed, x:30, y:13 },
    { place:"gate", move:"visitGate", known:j.growth.cultivation >= 1200 && j.voyage.returned, visited:j.gate.opened || j.gate.archive, x:58, y:42 },
    { place:"steles", move:"flySteles", known:j.boat.landed, visited:j.steles.layers > 0 || j.steles.roped, x:58, y:27 },
    { place:"trialBank", move:"followBoat", known:j.voyage.bank !== "none", visited:j.voyage.farRead, x:j.voyage.bank === "ridge" ? 38 : 16, y:j.voyage.bank === "ridge" ? 47 : 40 },
    { place:"pass", move:"visitPass", known:j.growth.cultivation >= 600, visited:j.pass.cleared, x:0, y:0 },
  ] as const;
  for (const site of discovered) {
    if (!site.known) continue;
    const [key,title,image] = nascentJourneySite(s, site.place);
    const old = result.findIndex(n => n.key === key);
    if (site.place === "estate" && old >= 0 && !atQuay) continue;
    const current = atQuay && j.location === site.place;
    const kind = site.place === "ferry" && (["estate", "orchard", "furnace", "valley", "steles", "trialBank", "gate"].includes(j.location)) ? "returnFerry" : site.move;
    const quote = nascentJourneyQuote(s, kind);
    const ford = site.place === "pass" && j.voyage.ridgeSurvey?.crossed;
    const knownTitle = ford ? "青嶂关 · 三桩背水渡线" : title;
    const node: RouteNode = {
      key, title:knownTitle, image:ford ? "/art/nascent-journey/ridge-ford.webp" : image, label:knownTitle.split(" · ").at(-1),
      x:old < 0 ? site.x : result[old].x, y:old < 0 ? site.y : result[old].y,
      current, visited:current || site.visited || (old >= 0 && result[old].visited),
      active:current || !quote.error,
      condition:current ? nascentJourneyGoal(s) : quote.error || (quote.months ? `踏虚赴此，行程 ${quote.months} 月。` : "沿古渡测杆旁的小路走到船边。"),
      intent:current || quote.error ? undefined : { type:"nascentJourney", action:{kind} },
    };
    if (old < 0) result.push(node); else result[old] = node;
  }
  return result;
}
