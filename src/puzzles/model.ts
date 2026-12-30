export type Position = { seed: number; moves: readonly number[] };
export type Five = readonly [string, string, string, string, string];
export type Three = readonly [string, string, string];
export type Puzzle =
  | { kind: "order"; labels: Five }
  | { kind: "numbers" }
  | { kind: "valves"; depth: 4 | 6 }
  | { kind: "balance" | "maze" | "solitaire" | "voices" | "bridge" }
  | { kind: "jars"; labels: Three }
  | { kind: "rings"; labels: Three };
export interface Board {
  flames?:boolean;
  title: string;
  rule: string;
  lines: string[];
  tokens: string[];
  actions: { name: string; hint: string; id: number }[];
  hint: string;
  diagram?: {
    jump?: boolean;
    kind: "valves" | "scales" | "grid" | "ferry" | "water" | "rings";
    cells: { label: string; lit: boolean; value?: number }[];
  };
  verdict?: string;
}
