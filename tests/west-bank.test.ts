// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { expect, it } from "vitest";
import {
  dispatch,
  migrateSave,
  validState,
  type Intent,
  type State,
} from "../src/core";
import { estateQuote, runEstateLife } from "../src/estate-life/rules";
import { westBank } from "../src/estate-life/west-bank";
import WestBankSign from "../src/estate-life/WestBankSign.vue";
import { mistCheckpoint } from "../tools/mist-checkpoint";
import {
  replayJourney,
  journeyPlayer,
} from "../tools/foundation-journey-checkpoint";

function arrive(choice: "roots" | "supplies") {
  const p = journeyPlayer(
    replayJourney(
      mistCheckpoint(42, "wood", "male", false, choice),
      false,
      "spring",
    ),
  );
  p.act({ kind: "travel", destination: "ferry" });
  p.fight("well");
  p.act({ kind: "inherit", technique: "spring" });
  p.fight("exit");
  p.act({ kind: "ferryOutcome", outcome: "escort" });
  p.cultivate(280);
  p.act({ kind: "travel", destination: "estate" });
  p.send({ type: "estateLife", action: "escort" });
  p.send({ type: "estateLife", action: "ridge" });
  expect(westBank(p.state)).toBeUndefined();
  p.send({ type: "estateLife", action: "ridge" });
  return p.state;
}

it.each(["roots", "supplies"] as const)(
  "旧祠选择 %s 在河西药签留下不同的交接路，旧路仍能走",
  async (choice) => {
    const s = arrive(choice);
    const roots = choice === "roots";
    const action = roots ? "rootFord" : "poleFerry";
    const pass = westBank(s)!;
    expect(pass.action).toBe(action);
    expect(estateQuote(s, "ridge").error).toContain("松");
    expect(estateQuote(s, "canal")).toMatchObject({ error: "", months: 2 });
    expect(estateQuote(s, action)).toMatchObject({ error: "", months: 1 });
    const sent: Intent[] = [];
    const el = document.body.appendChild(document.createElement("div"));
    const app = createApp({
      render: () =>
        h(WestBankSign, {
          game: s,
          busy: false,
          onAct: (intent: Intent) => sent.push(intent),
        }),
    });
    app.mount(el);
    try {
      expect(el.textContent).toBe(pass.object);
      el.querySelector("button")!.click();
      await nextTick();
      expect(el.textContent).toContain(roots ? "守祠妖修" : "温蘅");
      expect(el.textContent).toContain(roots ? "护脉丹" : "回春散");
      expect(sent).toHaveLength(0);
      el.querySelectorAll("button")[1].click();
      expect(sent).toEqual([{ type: "estateLife", action }]);
    } finally {
      app.unmount();
      el.remove();
    }
    const cmd = { type: "estateLife", action, id: "river-close" } as const;
    const next = dispatch(s, cmd);
    expect(validState(next)).toBe(true);
    expect(next).toEqual(
      dispatch(migrateSave(JSON.parse(JSON.stringify(s))), cmd),
    );
    expect(next.estateLife.completed.escort).toBe(1);
    expect(next.estateLife.work).toBeNull();
    expect(next.estateLife.availableAt.escort).toBe(next.month + 12);
    expect(next.month).toBe(s.month + 1);
    expect(next.stones - s.stones).toBe(roots ? 0 : 8);
    expect(next.workshop.ward - s.workshop.ward).toBe(roots ? 1 : 0);
    expect(next.growth.medicines.healing - s.growth.medicines.healing).toBe(
      roots ? 0 : 1,
    );
    expect(next.log[0].text).toContain(roots ? "浅汊" : "药船");
    expect(estateQuote(next, "learn").error).toBe("");
    expect(dispatch(next, cmd)).toBe(next);
    expect(dispatch(next, { ...cmd, id: "repeat" })).toBe(next);
    expect(
      dispatch(s, { ...cmd, action: roots ? "poleFerry" : "rootFord" }),
    ).toBe(s);
    const edits: ((copy: State) => void)[] = [
      (copy) => {
        copy.adventure.rescueChoice = "legacy";
      },
      (copy) => {
        copy.injury = 2;
      },
      (copy) => {
        copy.estateLife.completed.escort = 1;
      },
      (copy) => {
        copy.foundationJourney.location = "home";
      },
      (copy) => {
        if (roots) copy.workshop.ward = 1e9;
        else copy.growth.medicines.healing = 1e9;
      },
    ];
    for (const edit of edits) {
      const blocked = structuredClone(s);
      edit(blocked);
      expect(dispatch(blocked, cmd)).toBe(blocked);
    }
    const died = runEstateLife(s, action, "interrupted", (x) => ({
      ...x,
      age: x.age + 1,
      month: x.month + 1,
      status: "dead",
    }));
    expect(died.estateLife.work).toEqual(s.estateLife.work);
    expect(died.estateLife.completed.escort).toBe(0);
    expect(died.stones).toEqual(s.stones);
    expect(died.workshop.ward).toEqual(s.workshop.ward);
    expect(died.growth.medicines).toEqual(s.growth.medicines);
  },
  30_000,
);
