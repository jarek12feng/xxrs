import {validHall} from "../sect-return/records";
import type { State } from '../world';
import { chronicleFacts, type Fact } from './content';
import { reflectionMoments } from './reflection-lines';

export interface ChronicleEntry {
  fact: Fact;
  month: number;
  realm: State['realm'];
}

export interface ProofChronicle {
  entries: ChronicleEntry[];
  homeReturnAt?: number;
  goldenVoices?: string[];
  images?: Fact[];
  reflectionMode?: 'intent';
  reflections?: Partial<Record<Fact, boolean>>;
}

export function validChronicle(record: unknown, s: State): record is ProofChronicle {
  if (!record || typeof record !== 'object') return false;
  const { entries, homeReturnAt, goldenVoices, images, reflections, reflectionMode } = record as ProofChronicle;
  if (!Array.isArray(entries) || !entries.length || entries.length > Object.keys(chronicleFacts).length) return false;
  const seen = new Set<Fact>();
  for (const [i, entry] of entries.entries()) {
    if (!entry || !Object.hasOwn(chronicleFacts, entry.fact) || seen.has(entry.fact) ||
        !Number.isSafeInteger(entry.month) || entry.month < (entries[i - 1]?.month ?? 0) || entry.month > s.month ||
        ![0, 1, 2, 3].includes(entry.realm) || entry.realm < (entries[i - 1]?.realm ?? 0) || entry.realm > s.realm) return false;
    seen.add(entry.fact);
  }
  if(!validHall(s,entries))return false;
  const crowns = entries.filter(e=>["crownBlade","crownWard","crownSense"].includes(e.fact));
  if (crowns.length && (s.version < 132 || crowns.length > 1 || crowns[0]!.realm !== 2 || !s.conclave?.tournament?.championEdition)) return false;
  const debts = entries.filter(e=>e.fact==="bloodEdge" || e.fact==="bloodInk");
  if(debts.length && (s.version < 132 || debts.length>1 || debts[0]!.realm!==2 || s.social.gender!=="male" || !s.outerSea?.met)) return false;
  const seals = entries.filter(e => ["sealEdge", "sealTrace", "sealHeart"].includes(e.fact));
  if (seals.length && (s.version < 132 || s.social.gender !== "male" || s.secretPact?.trial !== "complete" ||
      seals.length > 2 || seals[0]!.fact === "sealHeart" || seals[0]!.realm < 2 ||
      (seals[1] && (seals[1].fact !== "sealHeart" || seals[1].realm !== 3)))) return false;
  const pear = entries.filter(e => e.fact === "pearKnot" || e.fact === "pearBook");
  if (pear.length && (s.version < 132 || pear.length !== 1 || pear[0]!.realm !== 3 ||
      pear[0]!.month < 1200 || s.social.gender !== "male" ||
      !entries.some(e => e.fact === "pouch" && e.month <= pear[0]!.month))) return false;
  const exclusive = (group: Fact[]) => group.filter(fact => seen.has(fact)).length <= 1;
  if (!exclusive(['leaveHome', 'returnHome']) || !exclusive(['shelter', 'witness', 'keeping']) ||
      !exclusive(['shareCharts', 'sealCharts']) || !exclusive(['suSupplied', 'suAlone']) || !exclusive(['stay', 'teach', 'ascend'])) return false;
  const home = entries.find(entry => entry.fact === 'returnHome');
  if (home ? homeReturnAt !== home.month + 3 : homeReturnAt !== undefined) return false;
  if (seen.has('golden') !== (goldenVoices !== undefined) ||
      (goldenVoices !== undefined && (!Array.isArray(goldenVoices) || !goldenVoices.length || goldenVoices.length > 4 ||
        !goldenVoices.every(line => typeof line === 'string' && line.length > 0 && line.length <= 180)))) return false;
  if (reflectionMode !== undefined && reflectionMode !== 'intent') return false;
  if (images === undefined) return reflections === undefined && reflectionMode === undefined;
  if (s.realm !== 3 || !Array.isArray(images) || images.length < 3 || images.length > 5 ||
      new Set(images).size !== images.length || images.some(fact => !seen.has(fact) || (reflectionMode === 'intent' && !Object.hasOwn(reflectionMoments, fact)))) return false;
  if (reflectionMode === 'intent') {
    const inOrder = entries.filter(entry => images.includes(entry.fact));
    if (inOrder.some((entry, index) => entry.fact !== images[index])) return false;
  }
  if (!reflections || typeof reflections !== 'object' || Array.isArray(reflections)) return false;
  const count = Object.keys(reflections).length;
  return count > 0 && count <= images.length && images.slice(0, count).every(fact =>
    Object.hasOwn(reflections, fact) && typeof reflections[fact] === 'boolean');
}
