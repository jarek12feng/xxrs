/** Legacy price display and lower-grade equivalents. Whole crystals on the volume route live in holdings.ts. */
export const stoneUnits = {
  lower: 1,
  middle: 100,
  upper: 10_000,
  supreme: 1_000_000,
} as const;
export type StoneGrade = keyof typeof stoneUnits;
export const stoneBalanceLimit = 1_000_000_000;
const denominations = [
  ["supreme", "极品"],
  ["upper", "上品"],
  ["middle", "中品"],
  ["lower", "下品"],
] as const;
export function validStoneAmount(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= stoneBalanceLimit
  );
}
/** Exact conversion for quotations and inputs; never rounds or silently clips. */
export function stoneValue(count: number, grade: StoneGrade): number {
  if (
    !Object.hasOwn(stoneUnits, grade) ||
    !validStoneAmount(count) ||
    !validStoneAmount(count * stoneUnits[grade])
  )
    throw new RangeError("灵石数量超出范围或不是非负整数");
  return count * stoneUnits[grade];
}
export function splitStones(value: number): Record<StoneGrade, number> {
  if (!Number.isSafeInteger(value) || value < 0)
    throw new RangeError("灵石数量超出范围或不是非负整数");
  const result = { lower: 0, middle: 0, upper: 0, supreme: 0 };
  let remaining = value;
  for (const [grade] of denominations) {
    result[grade] = Math.floor(remaining / stoneUnits[grade]);
    remaining %= stoneUnits[grade];
  }
  return result;
}
/** Keep every nonzero remainder so the displayed price is the exact settled price. */
export function formatStones(value: number, style: "compact" | "speech" = "compact"): string {
  const parts = splitStones(value), spoken = style === "speech";
  return (
    denominations
      .filter(([grade]) => parts[grade] > 0)
      .map(([grade, name]) => spoken ? `${parts[grade]}枚${name}灵石` : `${parts[grade]} ${name}`)
      .join(spoken ? "、" : " ") || (spoken ? "0枚下品灵石" : "0 下品")
  );
}
