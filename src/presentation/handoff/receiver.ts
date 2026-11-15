import type { CharacterId } from '../art';
import type { HandoffProfile } from './content';

// Match the existing appearance projection, never infer clothing from the location.
const outfits: Partial<Record<HandoffProfile, Partial<Record<CharacterId,string>>>> = {
  'su-tide-work': { 'hero-male-golden':'golden-herbs', 'hero-male-nascent':'nascent-herbs' },
};
export function receiverArt(profile:HandoffProfile, character:CharacterId) {
  const outfit=outfits[profile]?.[character];
  return outfit ? { atlas:`/art/handoff/receiver-${outfit}-v1.png`, width:1774, height:887, cellWidth:443.5 } : null;
}
