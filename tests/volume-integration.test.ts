import { beforeAll, describe, expect, it } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";
import { view } from "../src/second-volume/rules";
import { isRoute } from "../src/wayfaring/volume-atlas";
import { lineageAccess } from "../src/combat/lineage-arts";
import { accordRecipe } from "../src/combat";
import { run } from "../docs/verification/high-1229/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { beforeAtlas } from "./before-atlas";

const cmd = (s: State, action: string) =>
  dispatch(s, {
    id: "atlas-" + s.qiJourney.volume!.step,
    type: "volume",
    step: s.qiJourney.volume!.step,
    action,
  });
function act(s: State, ...ids: string[]) {
  for (const id of ids) {
    const next = cmd(s, id);
    if (next === s || !validState(next))
      throw Error(
        id +
          " " +
          (s.high ?? s.second)!.scene +
          " " +
          (next === s ? "blocked" : "invalid"),
      );
    s = migrateSave(JSON.parse(JSON.stringify(next)));
  }
  return s;
}
const at: Record<string, State> = {};
beforeAll(() => {
  journey("spring", 29173, "cold", (s) => {
    at[s.second!.scene] ??= s;
  });
});
it("只记亲历的第一站，走图依旧花年月，旧档不补经历", () => {
  const s = at.roads!;
  expect(isRoute(s, "estate")).toBe(true);
  expect(s.qiJourney.volume!.trail?.estate).toBeUndefined();
  const n = act(s, "estate");
  expect(n.month - s.month).toBe(2);
  expect(n.qiJourney.volume!.trail!.estate).toBe(n.month);
  expect(isRoute(n, "estate")).toBe(false);
  const old = migrateSave({ ...beforeAtlas(n), version: 181 });
  expect(old.qiJourney.volume!.trail).toBeUndefined();
  expect(() => migrateSave({ ...n, version: 181 })).toThrow();
  n.qiJourney.volume!.trail!.estate = n.month + 1;
  expect(validState(n)).toBe(false);
});
it("丹堂历练、引荐、授法与辅修共用斗法的师承，重读不能再领", () => {
  let s = at.ferry!;
  expect(s.journey.branch).toBe("dan");
  for (
    let i = 0;
    i < 4 && view(s).list.some((x) => x.id === "school-practice");
    i++
  )
    s = act(s, "school-practice");
  if (!s.journey.mentor) s = act(s, "school-vocation");
  const n = act(s, "school-teach");
  expect(lineageAccess(n).hall).toBe("hallFlow");
  expect(n.journey.contribution).toBe(s.journey.contribution - 6);
  expect(cmd(n, "school-teach")).toBe(n);
  const setting = view(n).list.find(a => a.id === "autoHerbs")!;
  expect(setting.section).toBe("行装");
  expect(setting.hint).toContain("炼丹");
  const allowed = act(n, "autoHerbs");
  expect(allowed.second!.useHerbs).toBe(true);
  expect(allowed.herbs).toBe(n.herbs);
  expect(act(allowed, "autoHerbs").second!.useHerbs).toBe(false);
  const support = view(n).list.find((a) => a.id.startsWith("support-"))!;
  expect(act(n, support.id).journey.support).toBe(support.id.slice(8));
});
it("归元弟子学丹堂心法后可改修长春，也可换回，旧修为与传承仍在", () => {
  let start!: State;
  journey("breath", 64229, "cold", (s) => {
    if (s.second!.scene === "ferry") start ??= s;
  });
  let s = start;
  for (
    let i = 0;
    i < 5 && view(s).list.some((a) => a.id === "school-practice");
    i++
  )
    s = act(s, "school-practice");
  if (!s.journey.mentor) s = act(s, "school-vocation");
  const granted = act(s, "school-teach");
  expect(granted.journey.main).toBe("breath");
  const switched = act(granted, "main-spring");
  expect(switched.journey.main).toBe("spring");
  const back = act(switched, "main-breath");
  expect(back.journey).toEqual(granted.journey);
  expect(back.growth.training).toEqual(granted.growth.training);
  expect(back.month - granted.month).toBe(6);
});
it("留证和守契按实际失信触发，誓言之前的事不追罚", () => {
  for (const vow of ["witness", "keeping", "shelter"]) {
    let s = act(at.oath!, vow);
    const sworn = s.proofChronicle!.entries.find((e) => e.fact === vow)!;
    expect(sworn).toBeDefined();
    const offer = structuredClone(at.division!);
    offer.proofChronicle!.entries = offer.proofChronicle!.entries.map((e) =>
      e.fact === "inquiry" ? sworn : e,
    );
    expect(act(offer, "mine").injury).toBe(
      offer.injury + Number(vow === "keeping"),
    );
    expect(act(offer, "pan").injury).toBe(offer.injury);
    const t = structuredClone(at.threshold!);
    t.proofChronicle!.entries = t.proofChronicle!.entries.map((e) =>
      e.fact === "inquiry" ? sworn : e,
    );
    expect(validState(t)).toBe(true);
    expect(act(t, "tamper").injury).toBe(t.injury + Number(vow === "witness"));
    if (vow === "keeping") {
      const p = structuredClone(at.pact!);
      p.proofChronicle!.entries = p.proofChronicle!.entries.map((e) =>
        e.fact === "inquiry" ? sworn : e,
      );
      s = act(p, "steal");
      while (s.second!.duel) s = act(s, "auto");
      expect(s.qiJourney.volume!.last).toContain("违誓反噬");
      expect(
        s.proofChronicle!.entries.filter((e) => e.fact === "pactSeize"),
      ).toHaveLength(1);
    }
  }
});
for (const [main, seed] of [
  ["blade", 123],
  ["breath", 64229],
  ["spring", 29173],
] as const)
  describe(main, () => {
    const scenes: Record<string, State> = {};
    beforeAll(() => {
      const result = run(
        main,
        seed,
        "friend",
        (s, id) => {
          if (!s.high!.duel) scenes[s.high!.scene] ??= s;
          else if (
            main === "blade" &&
            s.high!.duel.turn < 2 &&
            highView(s).frame.tell.includes("潮纹剑迎锋")
          )
            scenes.counter ??= s;
          if (id === "knock") scenes.ready = s;
          if (id === "ascend") scenes.ascend = s;
        },
        {
          imprint: ["temper", "keep"],
          pool: ["embryo", "sword", "lotus", "pool"],
        },
        (s, p) =>
          !p.v.duel && p.v.scene === "imprint" && s.stones < 15500
            ? "work36"
            : undefined,
      );
      expect(result.end).toBe("ascend");
    }, 30000);
    if (main === "blade")
      it("潮纹剑只在前两合迎锋破招，改守不会触发", () => {
        const start = scenes.counter!;
        expect(start.treasures.artifacts).toContain("tideBlade");
        expect(act(start, "strike").qiJourney.volume!.last).toContain(
          "潮纹迎锋",
        );
        expect(act(start, "guard").qiJourney.volume!.last).not.toContain(
          "潮纹迎锋",
        );
      });
    for (const [tool, art] of [
      ["tideSeal", "sealAnchor"],
      ["tideBlade", "tideCut"],
      ["spiritPearl", "pearlReflect"],
    ] as const)
      it("同种子换御器，在裂界关接出" + accordRecipe(main, tool)!.name, () => {
        let s = scenes.ready!;
        if (s.outerSea.method === "clear") s = act(s, "method");
        if (!s.treasures.artifacts.includes(tool)) s = act(s, "gear" + tool);
        const duel = act(s, "knock", "split");
        expect(cmd(duel, "withdraw")).toBe(duel);
        const name = accordRecipe(main, tool)!.name;
        let open = duel;
        for (const action of ["discern", "strike", "guard", "discern"]) {
          if (
            highView(open).list.some(
              (x) => x.id === art && x.text.includes(name),
            )
          )
            break;
          open = act(open, action);
        }
        const next = act(open, art);
        expect(next.qiJourney.volume!.last).toContain(name);
        expect(next.high!.duel?.cadence?.endsWith(art)).toBe(true);
        expect(act(open, art)).toEqual(next);
        let unequipped = act(s, "gear" + tool);
        // A heavy seal can displace both other artifacts. Compare against
        // another usable vessel and verify the empty loadout stays outside.
        if (!unequipped.treasures.artifacts.length) {
          expect(cmd(unequipped, "knock")).toBe(unequipped);
          unequipped = act(unequipped, tool === "spiritPearl" ? "geartideBlade" : "gearspiritPearl");
        }
        const off = act(unequipped, "knock", "split");
        expect(off.high!.duel!.roll).toBe(duel.high!.duel!.roll);
        expect(highView(off).list.some((a) => a.id === art)).toBe(false);
      });
    it("三关承接余势，留界可撤回，飞升在六百岁以后", () => {
      const ready = scenes.ready!;
      const confirm = act(ready, "stay");
      expect(confirm.status).toBe("alive");
      expect(act(confirm, "backGate").high!.scene).toBe("gate");
      expect(act(confirm, "confirmStay").high!.end).toBe("stay");
      for (const k of ["protect", "mark"]) {
        const s = scenes[k]!;
        expect(s.high!.residual).toBeGreaterThan(0);
        expect(act(s, k).high!.duel!.hp).toBe(s.high!.residual);
      }
      expect(scenes.ascend!.age).toBeGreaterThanOrEqual(601 * 12);
      expect(act(scenes.ascend!, "ascend").status).toBe("complete");
    });
    it("心魔前点名压尽一件法宝，其余的仍在，留式也还在", () => {
      let s = scenes.heart!;
      if (s.injury) s = act(s, "rest");
      expect(s.treasures.artifacts.length).toBeGreaterThanOrEqual(2);
      for (const id of s.treasures.artifacts) {
        const n = act(s, "burnGear-" + id);
        expect(n.high!.spentTool).toBe(id);
        expect(n.treasures.artifacts).toEqual(
          s.treasures.artifacts.filter((k) => k !== id),
        );
        expect(n.victoryArts).toEqual(s.victoryArts);
        expect(n.nascentSoul.pills).toBe(s.nascentSoul.pills - 1);
      }
    });
    it("最后一念的各条捷径、旧档叩门与门外收卷均守住年限", () => {
      const one = scenes.one!;
      for (const x of highView(one).list.filter((x) =>
        ["grow", "fast", "insight", "rushCrystal"].includes(x.id),
      )) {
        expect(one.age + x.months).toBeGreaterThanOrEqual(601 * 12);
      }
      for (const scene of ["ready", "ascend"]) {
        const s = structuredClone(scenes[scene]!);
        s.age = 601 * 12 - 1;
        expect(cmd(s, "knock")).toBe(s);
        expect(cmd(s, "ascend")).toBe(s);
        const n = cmd(s, "settleSoul");
        expect(n.month).toBe(s.month + 1);
        expect(n.age).toBe(601 * 12);
        expect(n.high!.scene).toBe(s.high!.scene);
        expect(
          highView(n).list.some(
            (a) => a.id === (scene === "ready" ? "knock" : "ascend"),
          ),
        ).toBe(true);
      }
    });
    it("灵契只认一件，已经重炼的不能再买", () => {
      const s = scenes.ready!,
        one = act(s, "relic-bell"),
        two = act(one, "relic-mirror");
      expect(two.stones).toBe(s.stones - 560);
      expect(two.month).toBe(s.month + 6);
      expect(two.treasures.rare?.bonded).toBe("bell");
      expect(act(two, "bond-mirror").treasures.rare?.bonded).toBe("mirror");
      expect(cmd(two, "relic-mirror")).toBe(two);
    });
  });
