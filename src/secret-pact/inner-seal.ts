import type { State } from "../world";
import type { CombatAdjustment } from "../combat";

export type SealChoice = "sealEdge" | "sealTrace" | "sealHeart";
export function sealHistory(s: State) {
  const entries = s.proofChronicle?.entries;
  const first = entries?.find(
    (e) => e.fact === "sealEdge" || e.fact === "sealTrace",
  );
  return {
    first: first?.fact,
    deep: entries?.some((e) => e.fact === "sealHeart") ?? false,
  };
}

export function sealMemory(s: State) {
  const p = s.secretPact;
  if (p.aggressor === "player")
    return {
      voice: "叶照的声音从绳外传来。“手收回去！你也在分取簿上按过印。”",
      clue: "石壁上先亮的是你自己的剑痕。贺崇的剑到得迟了半寸。",
      reply: "“这一剑是我先出的。那一页，也该留着我的名字。”",
      cut: "“账在我身上。这缕剑意，我自己接。”",
    };
  if (p.aggressor === "rival")
    return {
      voice: "贺崇的剑横在石台前。“你耗得起，我这只手耗不起。”",
      clue: "剑锋先过了绳。叶照落钉的脆响，迟了半拍。",
      reply: "“叶照，那日你站得远。如今这半拍，你也看清了。”",
      cut: "“当年这一剑逼得我退了三步。再来。”",
    };
  if (p.outcome === "yield")
    return {
      voice: "贺崇用左手签了名。“等这只手能提药箱，我给你捎些药。”",
      clue: "那一撇收得很重。沿左手的笔锋看去，剑气在腕骨下绕过了死穴。",
      reply: "“原来左手落笔，也藏得住这一剑。贺兄，这一招我记下了。”",
      cut: "“简归了你，这一剑让我来试。”",
    };
  return {
    voice: "分取簿翻到最后一页。石台下传来归绳擦过铜环的声响。",
    clue: "绳影掠过，阵心偏了半寸，恰好露在旧剑痕底下。",
    reply: "“原来当年还隔着这一层。”",
    cut: "“那时我得借绳。今日空手便够。”",
  };
}

// Exchange bonuses use the engine's base units before arts and realm pressure.
// Only realm-scaled fights use the seal. Old and fixed-unit duels keep their rules.
export function sealExchange(
  s: State,
  turn: number,
  correct: boolean,
): CombatAdjustment | undefined {
  if (s.realm < 2 || !correct || turn > 1) return;
  const { first, deep } = sealHistory(s);
  if (!first) return;
  if (turn === 1)
    return deep
      ? {
          phase: "exchange",
          damage: 10,
          incoming: 0,
          note: "照玄·夺心，伤害 +10。",
        }
      : undefined;
  return first === "sealEdge"
    ? {
        phase: "exchange",
        damage: 7,
        incoming: 0,
        note: "照玄·断刃，伤害 +7。",
      }
    : {
        phase: "exchange",
        damage: 3,
        incoming: -5,
        note: "照玄·留痕，伤害 +3、承伤 −5。",
      };
}
