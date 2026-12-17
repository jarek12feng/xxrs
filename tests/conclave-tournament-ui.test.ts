// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dispatch, migrateSave, validState, type Intent } from "../src/core";
import { conclaveCalendar } from "../src/conclave/calendar";
import { conclaveArts } from "../src/conclave/rules";
import { isChainArt } from "../src/combat";
import { tournamentMove } from "../tools/conclave-tournament-policy";
import { clickSceneAction, skipFinishingStrike } from "./golden-scene-navigation";
import Panel from "../src/conclave/ConclavePanel.vue";
it("会册报名、三轮真实战斗、保存重载、冠军退籍与实发奖品", async () => {
  let initial = migrateSave(
      JSON.parse(
        readFileSync(
          "docs/lizhao-continuation-20261113/normal-save-month2921.json",
          "utf8",
        ),
      ),
    ),
    serial = 0;
  const send = (intent: Intent) => {
    const n = dispatch(initial, { ...intent, id: `prepare-ui-${++serial}` });
    expect(n).not.toBe(initial);
    expect(validState(n)).toBe(true);
    initial = n;
  };
  const open = conclaveCalendar(initial).next!.openAt;
  while (initial.month < open)
    send({
      type: "advance",
      activity: "work",
      months: Math.min(12, open - initial.month),
    });
  while (initial.herbs < 24) send({ type: "supplies" });
  send({ type: "conclave", action: { kind: "visit" } });
  send({ type: "conclave", action: { kind: "training", style: "ward" } });
  const s = shallowRef(initial),
    host = document.createElement("div");
  let app!: ReturnType<typeof createApp>;
  const mount = () => {
    app = createApp({
      render: () =>
        h(Panel, {
          game: s.value,
          busy: false,
          entryObject: "arena",
          onAct: (intent: Intent) => {
            const n = dispatch(s.value, {
              ...intent,
              id: `tournament-ui-${++serial}`,
            });
            expect(n).not.toBe(s.value);
            expect(validState(n)).toBe(true);
            s.value = n;
          },
        }),
    });
    app.mount(host);
  };
  mount();
  const money = initial.stones,
    herbs = initial.herbs,
    pills = initial.growth.medicines.spirit;
  try {
    for (let round = 0; round < 3; round++) {
      await clickSceneAction(host, round ? "继续第3届大比" : "报名诸宗大比");
      expect(s.value.conclave.duel?.turn).toBe(0);
      expect(host.textContent).toContain(["纪闻霜", "叶问苓", "程砚舟"][round]);
      let guard = 0;
      while (s.value.conclave.duel && guard++ < 18) {
        const action = tournamentMove(s.value);
        if (action.kind !== "move") throw Error("move expected");
        const category = [
          ...host.querySelectorAll<HTMLButtonElement>(".combat-tabs button"),
        ].find((b) =>
          b.textContent?.includes(action.art ? (isChainArt(action.art) ? "接招" : "功法与御器") : "基础攻守"),
        );
        category?.click();
        await nextTick();
        const label = action.art
          ? conclaveArts(s.value).find((a) => a.id === action.art)!.name
          : { guard: "守势", strike: "反击", discern: "辨影" }[action.move];
        await clickSceneAction(host, label);
        if (s.value.conclave.duel) expect(s.value.conclave.duel.turn).toBe(guard);
        if (round === 1 && guard === 1) {
          app.unmount();
          s.value = migrateSave(JSON.parse(JSON.stringify(s.value)));
          mount();
          await nextTick();
        }
      }
      expect(s.value.conclave.tournament.wins).toBe(round + 1);
      await skipFinishingStrike(host);
    }
    expect(s.value.stones - money).toBe(22000);
    expect(s.value.herbs).toBe(herbs + 16);
    expect(s.value.growth.medicines.spirit - pills).toBe(2);
    app.unmount();
    s.value = migrateSave(JSON.parse(JSON.stringify(s.value)));
    mount();
    await nextTick();
    expect(host.textContent).toContain("你已夺得第3届第一名，永久不再参赛");
    const signup = [...host.querySelectorAll<HTMLButtonElement>("button")].find(
      (b) => b.textContent === "报名诸宗大比",
    );
    expect(signup?.disabled).toBe(true);
    expect(host.textContent).not.toContain("自愿争优");
  } finally {
    app!.unmount();
    host.remove();
  }
});
