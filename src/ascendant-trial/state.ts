import type { Ascendant } from "../combat";

export interface AscendantCollection {
  won: Ascendant[];
  active: Ascendant | null;
}

// The inkstone anchors the shuttle through the void. The two can never be driven together.
export function validAscendants(value: AscendantCollection, realm: number) {
  return (
    realm >= 2 &&
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.keys(value).length === 2 &&
    Array.isArray(value.won) &&
    value.won[0] === "jade" &&
    (value.won.length === 1 || (realm === 3 && value.won.length === 2 && value.won[1] === "sky")) &&
    (value.active === null || value.won.includes(value.active))
  );
}
