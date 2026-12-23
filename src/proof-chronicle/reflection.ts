import type { State } from '../world';
import { reflectionMoments } from './reflection-lines';

export function pearRecord(s: State) {
  return s.proofChronicle?.entries.find(e => e.fact === "pearBook" || e.fact === "pearKnot");
}

export function pearGateMemory(s: State) {
  const pear = pearRecord(s);
  if (!pear) return "";
  return pear.fact === "pearBook"
    ? "一阵风把族谱翻到阿禾那页。你写下的「一丈二尺」还在。那张夹在后头的白纸，翘起了一个角。"
    : "药囊贴着掌心。隔着绣歪的「禾」字，你摸到了那道尺结。老梨树，一丈二尺。";
}

export function heartImages(s: State) {
  const entries = s.proofChronicle?.entries ?? [];
  if (s.proofChronicle?.images) return s.proofChronicle.images.flatMap(fact => entries.filter(entry => entry.fact === fact));
  const candidates = entries.flatMap((entry, index) => {
    const moment = reflectionMoments[entry.fact];
    return moment ? [{ entry, index, moment }] : [];
  }).sort((a, b) => b.moment.weight - a.moment.weight);
  if (candidates.length < 3) return [];
  const strongest = candidates.slice(0, 5);
  // Leave space for both a living obligation and a lesson when the player has
  // witnessed both, even if their five most intense memories all lean one way.
  if (strongest.every(({ moment }) => moment.commitment === strongest[0]!.moment.commitment)) {
    const different = candidates.find(({ moment }) => moment.commitment !== strongest[0]!.moment.commitment);
    if (different) strongest[strongest.length - 1] = different;
  }
  return strongest.sort((a, b) => a.index - b.index).map(({ entry }) => entry);
}

type Direction = 'stay' | 'teach' | 'ascend';
export function proofGate(s: State) {
  const images = heartImages(s);
  const record = s.proofChronicle;
  const byIntent = !record?.images || record.reflectionMode === 'intent';
  const choices = record?.reflections;
  const next = images.find(entry => choices?.[entry.fact] === undefined);
  const kept = images.filter(entry => choices?.[entry.fact]);
  const duty = kept.find(entry => reflectionMoments[entry.fact]?.commitment === 'stay');
  const lesson = kept.find(entry => reflectionMoments[entry.fact]?.commitment === 'teach');
  let direction: Direction | undefined;
  if (images.length && !next) {
    // The route is settled by actual obligations. Even one thing the player
    // pledged to keep doing in person takes precedence over a handover.
    if (byIntent) direction = duty ? 'stay' : lesson ? 'teach' : 'ascend';
    else direction = kept.length === 0 ? 'stay' : kept.length >= images.length - 1 ? 'ascend' : 'teach';
  }
  return { images, byIntent, next, direction, reason: byIntent && direction ? duty ?? lesson : undefined };
}
