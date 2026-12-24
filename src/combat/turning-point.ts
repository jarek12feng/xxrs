import type { ArtContext, CombatArt } from "./arts";
import type { BattleState, Move } from "./types";
export function turningPoint(c: ArtContext, id: CombatArt) {
  if (!c.readIntent || !c.mainActive) return;
  if (
    c.main === "blade" &&
    id === "swordRush" &&
    c.previous === "guard" &&
    c.tell === "guard" &&
    !c.swordPursuit
  )
    return {
      name: "截势",
      hint: "守后见敌再压，抢先斩断来势。以半数剑伤换取卸力。",
      form: "blade",
    } as const;
  if (
    c.main === "spring" &&
    id === "springBind" &&
    c.previous === "discern" &&
    c.tell === "strike" &&
    c.terrain !== "frost"
  )
    return {
      name: "枯荣",
      hint: "辨出根脉，趁隙引藤。耗草一株，伤重时汲灵，气足时催藤反刺。",
      form: "spring",
    } as const;
  if (
    c.main === "breath" &&
    id === "qiWave" &&
    c.previous === "discern" &&
    c.tell === "strike" &&
    !c.storedBreath
  )
    return {
      name: "返照",
      hint: "辨后见隙，可不经守势发刃。引敌劲反打，仍须承受余力。",
      form: "breath",
    } as const;
}

export function turnForce(
  form: "blade" | "spring" | "breath",
  damage: number,
  incoming: number,
  vigor?: { hp: number; max: number },
) {
  const force = Math.max(0, incoming);
  if (form === "blade")
    return {
      damage: Math.ceil(damage / 2),
      incoming: 0,
      healing: 0,
      note: "剑脊截住重压，剑锋只进半寸。",
    };
  if (form === "spring") {
    const missing = vigor ? Math.max(0, vigor.max - vigor.hp) : 0;
    if (missing >= 8)
      return {
        damage,
        incoming: Math.ceil(force / 2),
        healing: Math.min(missing, 16),
        note: "藤根攫住来势，青气沿脉倒灌。",
      };
    return {
      damage: damage + 12,
      incoming: force,
      healing: 0,
      note: "藤节崩开，木刺直取空门。",
    };
  }
  const reflect = Math.ceil(force * 0.65);
  return {
    damage: damage + reflect,
    incoming: force - reflect,
    healing: 0,
    note: "虚影引走大半余力，沿原路送还。",
  };
}

// Only basic actions expose a rhythm. Arts and local actions break the sequence.
export function recordRhythm(b: BattleState, move: string, art?: unknown) {
  if (art || !["guard", "strike", "discern"].includes(move)) {
    delete b.rhythm;
    return;
  }
  b.rhythm = ((b.rhythm ?? "") + move[0]).slice(-5);
}
export function readable(b: BattleState, move: Move, realm?: number) {
  const a = b.rhythm;
  if (!a || a.length < 2) return false;
  const x = move[0];
  return (
    a.endsWith(x + x) ||
    (a.length >= (realm === 1 ? 5 : 3) &&
      a
        .split("")
        .every((l, i) => l === (i % 2 === a.length % 2 ? x : a.at(-1))))
  );
}
