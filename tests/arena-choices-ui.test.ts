// @vitest-environment happy-dom
import { createApp, h } from "vue";
import { expect, it } from "vitest";
import { arenaFixture } from "../tools/growth-balance";
import { dispatch, turnPreview, type State } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import SocialPanel from "../src/SocialPanel.vue";

function inspect(game: State, check: (host: HTMLElement) => void) {
  const host = document.createElement("div");
  const app = createApp({ render: () => h(SocialPanel, {game, mode:"arena", busy:false, running:false}) });
  app.mount(host);
  try { check(host); } finally { app.unmount(); }
}

it("认负不叫人养伤，复战前的折价与实得灵石一致", () => {
  const before = arenaFixture("breath", 42, "vial", "herb", "normal", 0);
  const left = dispatch(before, {type:"arenaWithdraw", id:"retire"});
  const next = actionReceipt(before, left, {type:"arenaWithdraw"})!.next;
  expect(next).not.toContain("养伤");
  expect(next).toContain("再战");
  left.realm = 0;
  inspect(left, host => {
    const rival = host.querySelector(".rival-current")!;
    expect(rival.textContent).toContain("归元息已会");
    expect(rival.textContent).toContain("共得灵石 20");
    expect(rival.textContent).toContain("应招顺序");
  });
  const again = dispatch(left, {type:"arenaStart", id:"again"});
  again.social.arena.duel!.enemyHp = 1;
  const won = dispatch(again, {type:"arenaTurn", stance:"break", id:"finish"});
  expect(won.stones - again.stones).toBe(20);
  expect(actionReceipt(again, won, {type:"arenaTurn", stance:"break"})!.next).not.toContain("新功法");
});

it("长春缺草仍可守息，辨草录的回气单独计入，末合打不完会判负", () => {
  const s = arenaFixture("spring", 42, "vial", "herb", "dry");
  s.social.arena.duel!.turn = 5;
  inspect(s, host => {
    const guard = host.querySelector<HTMLButtonElement>('[data-combat-command="endure"]')!;
    expect(guard.disabled).toBe(false);
    expect(guard.textContent).toContain("长春缺草");
    expect(guard.textContent).toContain("回气 1");
    expect(guard.textContent).toContain("六合未胜");
  });
  const lost = dispatch(s, {type:"arenaTurn", stance:"endure", id:"time"});
  expect(lost.social.arena.last).toContain("六合已满");
});

it("同样只余一点气势，剑经抢先能免反击，归元识阵仍会同归判负", () => {
  for (const main of ["blade","breath"] as const) {
    const s = arenaFixture(main, 42, "sword");
    Object.assign(s.social.arena.duel!, {hp:1, enemyHp:1});
    const stance = main === "blade" ? "break" : "discern";
    inspect(s, host => {
      const button = host.querySelector(`[data-combat-command="${stance}"]`)!;
      expect(button.textContent).toContain(main === "blade" ? "免受反击" : "同归判负");
      if (main === "breath") expect(button.textContent).toContain("归元");
    });
    const after = dispatch(s, {type:"arenaTurn", stance, id:"last"});
    expect(after.social.arena.wins).toBe(main === "blade" ? 3 : 2);
  }
});

it("剑经的抢先一击有胜负两种可能时，只示警，不泄露种子或提前结算", () => {
  const s = arenaFixture("blade", 42, "sword");
  const duel = s.social.arena.duel!;
  const low = turnPreview(s, "break")!.forecast.enemyLoss[0];
  Object.assign(duel, { hp: 1, enemyHp: low + 1 });
  const outcomes = [42, 8192, 12288].map(seed => {
    const start = { ...s, seed };
    expect(turnPreview(start, "break")!.risk).toBe("possible");
    expect(start.seed).toBe(seed);
    return dispatch(start, { type:"arenaTurn", stance:"break", id:"risk" }).social.arena.wins;
  });
  expect(outcomes).toEqual([2, 3, 3]);
});
