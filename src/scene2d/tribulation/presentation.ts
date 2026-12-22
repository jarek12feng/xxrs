/** Read-only scene contract. No realm, save, combat or clock dependencies. */
export interface TribulationPresentation {
  phase: {
    title: string;
    form?: "body" | "mind" | "unity";
    turn: number;
    signal: string;
    tell: string;
    hp: number;
    maxHp: number;
    pressure: number;
    maxPressure: number;
    color: string;
  } | null;
  result: {
    serial: number;
    contact?: "recoil" | "split";
    form?: "body" | "mind" | "unity";
    illusion?: boolean;
    label: string;
    damage: number;
    incoming: number;
    ward: boolean;
    implement?: {
      image: string;
      tool: string;
      move: "strike" | "guard" | "discern";
    };
    hero: string;
    color: string;
  } | null;
  hero: string;
  cleared: boolean;
  victoryTitle: string;
  victoryText: string;
  assets: { strike: string; impact: string; ward: string };
}
