// @vitest-environment happy-dom
import { advancementMoment } from "../src/presentation/advancement-moments";
import { createApp, h, nextTick } from "vue";
import { expect, it } from "vitest";
import { arenaFixture } from "../tools/growth-balance";
import { dispatch, duelIntent, migrateSave, turnPreview, type State } from "../src/core";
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
    expect(rival.textContent).toContain("再看一遍身法");
    expect(rival.textContent).not.toMatch(/应招顺序|破势 →/);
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

it("试剑默认留招式、消耗和危险，点开推演才显示伤害", async () => {
  const game = arenaFixture("spring", 42, "vial");
  game.social.arena.duel!.turn = 5;
  const host = document.createElement("div");
  const app = createApp({ render: () => h(SocialPanel, { game, mode:"arena", busy:false, running:false }) });
  app.mount(host);
  try {
    const moves = host.querySelector(".stance-options")!;
    expect(moves.textContent).toContain("耗草");
    expect(moves.textContent).toContain("六合未胜");
    expect(moves.textContent).not.toContain("伤敌");
    const forecast = [...host.querySelectorAll<HTMLButtonElement>(".combat-tabs button")].find(b => b.textContent === "推演伤害")!;
    forecast.click();
    await nextTick();
    expect(moves.textContent).toContain("伤敌");
    expect(moves.textContent).toContain("承伤");
    forecast.click();
    await nextTick();
    expect(moves.textContent).not.toContain("伤敌");
    host.querySelectorAll<HTMLButtonElement>(".combat-tabs button")[1]!.click();
    await nextTick();
    const bind = host.querySelector('[data-combat-command="springBind"]')!;
    expect(bind.textContent).toContain("牵制来势");
    expect(bind.textContent).toContain("耗草 1");
    expect(bind.textContent).not.toMatch(/伤敌|回气 0/);
    expect(game.social.arena.duel?.turn).toBe(5);
  } finally { app.unmount(); }
});

it("炼气后期兑现破境画面的压制消退，同一套招式对邱星罗能多打少挨", () => {
  const duel = arenaFixture("spring", 42, "vial", "herb", "normal", 2);
  const before: State = { ...duel, realm:0, qi:239 };
  const after: State = { ...before, qi:240 };
  const move = { type:"arenaTurn", id:"stage", stance:"discern" } as const;
  const earlier = dispatch(before, move).social.arena.duel!;
  const later = dispatch(after, move).social.arena.duel!;
  expect(later.hp-earlier.hp).toBe(8);
  expect(later.enemyHp).toBeLessThan(earlier.enemyHp);
  expect(advancementMoment(before,after).application?.effect).toContain("65% → 100%");
});

it.each([
  [48, '你掌头旗', '头旗输给你', '替你看车尾'],
  [30, '巩砚掌旗', '我扛旗回来', '我扛旗，你挑路'],
] as const)('头旗在场可问巩砚，胜裴后回话随往事变化 · %s', async (opened, owner, before, after) => {
  for (const wins of [1, 2]) {
    const game = arenaFixture('spring', 42, 'vial', 'herb', 'normal', wins);
    game.realm = 0;
    game.qi = 120;
    Object.assign(game.social.arena, {duel:null, scouted:[0], flag:{opened, won:49}});
    const original = structuredClone(game);
    const host = document.createElement('div');
    const sent: unknown[] = [];
    const app = createApp({ render: () => h(SocialPanel, {
      game, mode:'arena', busy:false, running:false, onAct:i=>sent.push(i),
    }) });
    app.mount(host);
    try {
      const flag = host.querySelector<HTMLButtonElement>('.arena-yard .standard')!;
      expect(flag.getAttribute('aria-label')).toBe(owner+' · 问巩砚');
      flag.click();
      await nextTick();
      expect(host.querySelector('.arena-yard .words')?.textContent).toContain(wins===1 ? before : after);
      expect(host.querySelector('.gong img')?.getAttribute('alt')).toBe('巩砚');
      expect(sent).toEqual([]);
      host.querySelector<HTMLButtonElement>('.arena-yard .fighter')!.click();
      await nextTick();
      expect(sent).toEqual([{type:'arenaScout'}]);
      expect(host.querySelector('.gong')).toBeNull();
      expect(game).toEqual(original);
    } finally { app.unmount(); }
  }
});

it("邱星罗看上一手换步，重载不改来招，识阵才看清下合", () => {
  const initial = arenaFixture("spring", 42, "vial");
  const clues = new Set<string>();
  for (const stance of ["break", "endure", "discern"] as const) {
    const next = dispatch(initial, {type:"arenaTurn", id:"formation", stance});
    expect(next.social.arena.duel?.turn).toBe(1);
    const saved = migrateSave(JSON.parse(JSON.stringify(next)))!;
    const intent = duelIntent(saved)!;
    expect(duelIntent(next)).toBe(intent);
    expect(turnPreview(saved, intent)?.correct).toBe(true);
    expect(duelIntent({...saved, seed:8192})).toBe(intent);
    clues.add(intent);
    inspect(saved, host => {
      const tell = host.querySelector(".combat-intent")!.textContent!;
      expect(tell).toContain({break:"阵眼",endure:"剑鸣",discern:"石粉"}[intent]);
      const tabs = host.querySelector(".combat-tabs")!;
      expect(tabs.textContent).toContain(stance === "discern" ? "推演伤害" : "识阵可推演下合");
      expect(tell).not.toMatch(/破势|识阵|守息/);
    });
  }
  expect(clues.size).toBe(3);
});
