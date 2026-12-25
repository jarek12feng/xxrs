import { varyRecordedRows } from "../tools/foundation-route-update";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type State,
  type Command,
} from "../src/core";
import { conclaveQuote, conclaveRound } from "../src/conclave/rules";
import { roadOmen } from "../src/conclave/road-omens";
import { tideStudy } from "../src/conclave/tide-study";

const starts = {
  blade: () => createGame("沈行舟", "sword", 127, "perceptive", "male"),
  spring: () => createGame("林知远", "wood", 277, "sturdy", "male"),
  breath: () => createGame("江望舒", "wood", 541, "insightful", "male"),
};
function* journey(form: keyof typeof starts) {
  let s = starts[form]();
  const lines = readFileSync(
    "docs/verification/diversity-1224/" + form + "/play.jsonl",
    "utf8",
  );
  for (const {intent,id} of varyRecordedRows(lines.trim().split("\n").map(row=>JSON.parse(row)))) {
    const c: Command = { ...intent, id };
    yield { s, c };
    const n = dispatch(s, c);
    if (n === s) {
      // The recorded sixth attack is now redundant when the fifth finishes the array.
      expect([
        form,
        c.type,
        c.type === "conclave" && c.action.kind,
        s.conclave.duel,
      ]).toEqual(["blade", "conclave", "move", null]);
      expect(s.conclave.victories.at(-1)).toMatchObject({
        kind: "vault",
        index: 0,
        turns: 5,
      });
    }
    s = n;
  }
}

it("金丹行炉以本程丹元换养神丹，灵石与丹药机缘都有实价，不得重领", () => {
  for (const { s, c } of journey("breath")) {
    if (c.type !== "tideStudy") continue;
    const q = tideStudy(s)!;
    expect(q.omen?.name).toBe("行炉问火");
    const n = dispatch(s, c);
    expect(n.growth.medicines.spirit - s.growth.medicines.spirit).toBe(1);
    expect(n.outerSea.cultivation - s.outerSea.cultivation).toBe(
      q.gain(c.take) - q.omen!.cost,
    );
    expect(dispatch(n, c)).toBe(n);
    expect(migrateSave(n)).toEqual(n);
    const ids = new Set<number>();
    for (let i = 0; i < 3; i++) {
      for (let birthSeed = 1; birthSeed <= 80; birthSeed++) {
        const o = roadOmen({ ...s, birthSeed }, i);
        if (ids.has(o.id)) continue;
        ids.add(o.id);
        expect(o.cost).toBeGreaterThanOrEqual(12);
        if (o.reward)
          expect([{ spirit: 1 }, { stones: 3600 }]).toContainEqual(o.reward);
      }
    }
    expect(ids.size).toBe(12);
    return;
  }
  throw Error("未遇云游");
});

it("纳丹按完成的行程缩短融汇，满丹能纳潮但不能透支；读档与重按不叠加", () => {
  for (const { s, c } of journey("blade")) {
    if (c.type !== "tideStudy") continue;
    let n: State = { ...s, outerSea: { ...s.outerSea, cultivation: 599 } };
    for (const months of [18, 12, 6]) {
      const q = tideStudy(n)!;
      const command = {
        ...c,
        id: "core" + months,
        take: "core",
        index: q.index,
        mark: q.chapter.answer,
        omen: undefined,
      } as const;
      expect(dispatch(n, { ...command, omen: q.omen!.id })).toBe(n);
      const next = dispatch(n, command);
      expect(next.month - n.month).toBe(q.months);
      expect(next.outerSea.cultivation).toBe(599);
      expect(dispatch(next, command)).toBe(next);
      n = migrateSave(next);
      expect(conclaveQuote(n, { kind: "late" })).toMatchObject({ months });
      expect(conclaveQuote(n, { kind: "late" }).error).toBeTruthy();
    }
    return;
  }
  throw Error("未遇云游");
});

it("归潮内外殿都过关后才可融汇，报价、扣月、寿元、实付和结算一致", () => {
  for (const { s, c } of journey("blade")) {
    if (c.type !== "conclave" || c.action.kind !== "late") continue;
    const original = { ...s };
    delete original.tideStudy;
    const base = conclaveQuote(original, c.action);
    expect(base.months).toBe(24);
    expect(conclaveQuote(s, c.action)).toEqual({
      ...base,
      months: 18,
      error: "",
    });
    const n = dispatch(s, c);
    expect(n.month - s.month).toBe(18);
    expect(n.age - s.age).toBe(18);
    expect(s.stones - n.stones).toBe(base.stones);
    expect(n.conclave.stage).toBe(2);
    expect(n.conclave.last).toContain("省去 6 个月");
    expect(validState(n)).toBe(true);
    expect(dispatch(n, c)).toBe(n);
    const short = { ...s, limit: s.age + 18 };
    expect(dispatch(short, c)).toBe(short);
    return;
  }
  throw Error("未到后期");
});

it.each([
  ["blade", "vault", 0, 4, "strike", "逆潮剑"],
  ["spring", "contest", 1, 3, "guard", "盘根印"],
  ["breath", "contest", 1, 2, "discern", "回澜息"],
] as const)(
  "%s 看准来势用云游悟招，预览与实战同步",
  (form, kind, index, turn, move, name) => {
    for (const { s, c } of journey(form)) {
      const d = s.conclave.duel;
      if (
        !d ||
        d.kind !== kind ||
        d.index !== index ||
        d.turn !== turn ||
        c.type !== "conclave" ||
        c.action.kind !== "move" ||
        c.action.move !== move
      )
        continue;
      const plain = { ...s };
      delete plain.tideStudy;
      const p = conclaveRound(s, move)!,
        b = conclaveRound(plain, move)!;
      expect(p.exchange.note).toContain("第" + (turn + 1) + "合 · " + name);
      const n = dispatch(s, c);
      expect(validState(n)).toBe(true);
      expect(migrateSave(n)).toEqual(n);
      expect(n.herbs).toBe(p.remainingHerbs);
      expect(n.log.slice(0, 4).some((row) => row.text.includes(name))).toBe(
        true,
      );
      if (form === "blade") {
        expect(b.outcome).toBe("ongoing");
        expect(p.outcome).toBe("win");
        expect(p.damage).toBe(d.enemy);
        expect(p.exchange.note).toContain("伤害 +" + (p.damage - b.damage));
        expect(n.conclave.duel).toBeNull();
        expect(n.conclave.last).toContain("截断反击");
      } else {
        expect(n.conclave.duel?.hp).toBe(p.battle.hp);
        expect(n.conclave.duel?.enemy).toBe(p.battle.enemy);
        expect(p.incoming).toBeLessThan(b.incoming);
        if (form === "spring") {
          expect(b.herbs - p.herbs).toBe(1);
          expect(p.healing - b.healing + b.incoming - p.incoming).toBe(2000);
          expect(conclaveRound(s, move, false)?.healing).toBe(p.healing);
          expect(conclaveRound({ ...s, herbs: 0 }, move)?.healing).toBe(
            p.healing,
          );
          const full = {
            ...s,
            conclave: { ...s.conclave, duel: { ...d, hp: d.maxHp! } },
          };
          expect(conclaveRound(full, move)?.battle.hp).toBe(d.maxHp);
          expect(conclaveRound(full, move)?.herbs).toBe(0);
        } else expect(p.damage - b.damage).toBeGreaterThan(2000);
      }
      const inactive = {
        ...s,
        outerSea: { ...s.outerSea, method: "clear" as const },
      };
      expect(conclaveRound(inactive, move)!.exchange.note).not.toContain(name);
      return;
    }
    throw Error("未到指定应招");
  },
);
