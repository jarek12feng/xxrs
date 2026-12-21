// @vitest-environment happy-dom
import { createApp, nextTick } from "vue";
import { expect, it } from "vitest";
import { dispatch, migrateSave, type Intent, type State } from "../src/core";
import {
  journeyPlayer,
  journeyCheckpoint,
} from "../tools/foundation-journey-checkpoint";
import { journeyOptions } from "../src/foundation-journey/view";
import { gatePlan, type GateForm } from "../src/foundation-journey/pass-gate";
import { hasFact } from "../src/proof-chronicle/rules";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";

function shore(technique: GateForm) {
  const p = journeyPlayer(
    journeyCheckpoint(
      "male",
      false,
      technique === "blade" ? "sword" : "wood",
      technique,
    ),
  );
  p.act({ kind: "travel", destination: "ferry" });
  p.fight("well");
  p.act({ kind: "inherit", technique });
  return p;
}
const pass = (s: State, form: GateForm) =>
  dispatch(s, {
    type: "foundationJourney",
    action: { kind: "passGate", form },
    id: "pass-gate",
  });

it.each(["spring", "blade", "breath"] as const)(
  "离渡石阶 · %s 可留在原战斗，也可免战，不能重领首胜",
  (form) => {
    const p = shore(form);
    p.fight("application");
    p.act({ kind: "evidence", evidence: "control" });
    const s = p.state;
    const options = journeyOptions(s, "journey");
    expect(
      options.some(
        (o) =>
          o.action.kind === "battle" && o.action.battle === "exit" && !o.error,
      ),
    ).toBe(true);
    expect(
      options.filter((o) => o.action.kind === "passGate").map((o) => o.error),
    ).toEqual([""]);
    const wrong = form === "spring" ? "blade" : "spring";
    expect(pass(s, wrong)).toBe(s);
    expect(pass(s, "constructor" as GateForm)).toBe(s);
    const next = p.act({ kind: "passGate", form });
    expect(next.month).toBe(s.month + 1);
    expect(s.stones - next.stones).toBe(gatePlan(s, form).stones);
    expect(next.foundationJourney.cultivation).toBe(
      s.foundationJourney.cultivation,
    );
    expect(next.foundationJourney.won).toContain("exit");
    expect(
      migrateSave(JSON.parse(JSON.stringify(next))).foundationJourney,
    ).toEqual(next.foundationJourney);
    expect(pass(next, form)).toBe(next);
    expect(p.act({ kind: "battle", battle: "exit" })).toBe(next);
    if (form === "breath") {
      expect(next.foundationJourney.evidence).toEqual(["control", "registry"]);
      expect(next.foundationJourney.ferry).toBe(3);
      const paper = p.act({ kind: "evidence", evidence: "paper" });
      expect(p.act({ kind: "ferryOutcome", outcome: "open" })).toBe(paper);
      p.act({ kind: "sister" });
      p.act({ kind: "reuniteSister" });
      p.act({ kind: "consent" });
      expect(
        p.act({ kind: "ferryOutcome", outcome: "open" }).foundationJourney
          .ferryOutcome,
      ).toBe("open");
    } else {
      const blade = form === "blade";
      expect(next.foundationJourney.ferryOutcome).toBe(
        blade ? "break" : "escort",
      );
      expect(hasFact(next, blade ? "ferryBreak" : "ferryEscort")).toBe(true);
      expect(next.foundationJourney.evidence).toEqual(blade ? [] : ["control"]);
      expect(
        p.act({ kind: "travel", destination: "snow" }).foundationJourney
          .location,
      ).toBe("snow");
    }
  },
);

it("长春接人可凭参须药力或根骨提前过渡，试法亦可补足，未达条件不改档", () => {
  const p = shore("spring");
  const s = p.state;
  expect(pass(s, "spring")).toBe(s);
  for (const earned of [
    { ...s, root: 8 },
    { ...s, qiJourney: { ...s.qiJourney, springFind: "liftRoot" as const } },
  ]) {
    const next = pass(earned, "spring");
    expect(next.stones).toBe(s.stones);
    expect(next.foundationJourney.ferryOutcome).toBe("escort");
  }
  p.fight("application");
  const short = { ...p.state, stones: 79 };
  expect(pass(short, "spring")).toBe(short);
  const dying = { ...p.state, limit: p.state.age + 1 };
  const ended = pass(dying, "spring");
  expect(ended.status).toBe("dead");
  expect(ended.stones).toBe(dying.stones);
  expect(ended.foundationJourney.won).not.toContain("exit");
});

it("断闸前看见毁簿代价，可取消，确认后只发一次命令", async () => {
  const p = shore("blade");
  p.fight("application");
  const host = document.createElement("div");
  const commands: Intent[] = [];
  const app = createApp(FoundationPanel, {
    game: p.state,
    busy: false,
    onAct: (i: Intent) => commands.push(i),
  });
  app.mount(host);
  const click = async (label: string) => {
    const button = Array.from(host.querySelectorAll("button")).find((b) =>
      (b.textContent || "").includes(label),
    );
    expect(button?.disabled, label).toBe(false);
    button!.click();
    await nextTick();
    await nextTick();
  };
  try {
    await click("回无名渡码头");
    await click("离渡石阶");
    expect(host.textContent).toContain("原簿损毁");
    await click("断闸开渡");
    await click("再想一想");
    await click("断闸开渡");
    expect(commands).toEqual([]);
    await click("确认剑经分流");
    expect(commands).toEqual([
      {
        type: "foundationJourney",
        action: { kind: "passGate", form: "blade" },
      },
    ]);
  } finally {
    app.unmount();
    host.remove();
  }
});

it("截流手与分流法可补当前资质，仍须对应传承和主修", () => {
  for (const form of ["blade", "breath"] as const) {
    const s = { ...shore(form).state, wisdom: 4, sense: 1, mastery: 0 };
    expect(pass(s, form)).toBe(s);
    if (form === "blade") s.qiJourney.vaultFind = "cutPin";
    else s.qiJourney.springFind = "traceEcho";
    expect(pass(s, form).foundationJourney.won).toContain("exit");
    const other = { ...s, journey: { ...s.journey, main: "spring" as const } };
    expect(pass(other, form)).toBe(other);
  }
});
