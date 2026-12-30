import { inject, provide, type InjectionKey } from "vue";
import { peerArt, type PeerPose } from "../second-volume/attire";
import type { State } from "../world";

type Outfit = (name: string, pose?: PeerPose) => string | undefined;
const key: InjectionKey<Outfit> = Symbol("peer-art");

// Some standalone scenes have only a page or an animation frame as props.
// Read the current save lazily so loading another life also changes the cast.
export function providePeerArt(current: () => State | null | undefined) {
  provide(key, (name, pose) => {
    const s = current();
    if (s?.social.gender === "male") return peerArt(s, name, pose);
  });
}
export const usePeerArt = () => inject(key, () => undefined);
