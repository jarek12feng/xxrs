import { rareRelics, type Rare } from "../combat";

export interface Collection {
  found: Rare[];
  bonded: Rare | null;
  misses: number;
}
export function validCollection(r: Collection, realm: number) {
  return (
    realm >= 1 &&
    !!r &&
    typeof r === "object" &&
    !Array.isArray(r) &&
    Object.keys(r).length === 3 &&
    Array.isArray(r.found) &&
    r.found.length <= 3 &&
    new Set(r.found).size === r.found.length &&
    r.found.every((id) => typeof id === "string" && Object.hasOwn(rareRelics, id)) &&
    (r.bonded === null || r.found.includes(r.bonded)) &&
    Number.isInteger(r.misses) &&
    r.misses >= 0 &&
    r.misses <= 2 &&
    (r.found.length < 3 || r.misses === 0)
  );
}
export function collect(old: Collection | undefined, prize?: Rare): Collection {
  const found = old?.found ?? [];
  return {
    found: prize ? [...found, prize] : found,
    bonded: old?.bonded ?? (found.length === 0 && prize ? prize : null),
    misses: prize || found.length === 3 ? 0 : (old?.misses ?? 0) + 1,
  };
}
