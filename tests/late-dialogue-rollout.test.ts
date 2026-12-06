// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { createApp, h, nextTick } from 'vue';
import { outerSeaDialogue } from '../src/outer-sea/dialogue';
import { lizhaoDialogue, hanDialogue } from '../src/lizhao/dialogue';
import { friendDialogue } from '../src/friend-journey/dialogue';
import { freshOuterSea } from '../src/outer-sea/state';
import { freshLizhao } from '../src/lizhao/state';
import { createCultivator } from '../tools/cultivator-fixture';
import { auctionFixture } from '../tools/auction-checkpoint';
import AuctionScene from '../src/auction/AuctionScene.vue';
let dispose = () => {};
afterEach(() => { dispose(); document.body.innerHTML = ''; vi.useRealTimers(); });

it('Gu guards the return route while Ye speaks from measurements, without inventing a prior pact', () => {
  const sea = freshOuterSea();
  expect(outerSeaDialogue(sea, 'gu').join('')).toContain('石基');
  expect(outerSeaDialogue(sea, 'ye').join('')).toContain('湿痕');
  sea.met = true; sea.pact = 'private';
  expect(outerSeaDialogue(sea, 'gu').join('')).not.toContain('接应的事已说定');
  sea.cleared = 1; sea.reward = 'manual'; sea.manual = true;
  sea.notice = 300;
  expect(outerSeaDialogue(sea, 'gu')[0]).toContain('旧卷里记的靠岸处');
  expect(outerSeaDialogue(sea, 'ye')[0]).toContain('要不要画给他们，由你定');
});
it('harbor dialogue respects seized supplies and the rival never speaks after death', () => {
  const l = freshLizhao();
  l.allocation = 'seize';
  expect(lizhaoDialogue(l)[0]).toContain('邵荃的订签还挂着');
  expect(lizhaoDialogue(l)[1]).toContain('私船撤了你的签');
  l.pursuit = 'killed'; expect(hanDialogue(l)).toEqual([]);
  expect(lizhaoDialogue(l).join('')).toContain('告一段落');
  l.pursuit = 'settled'; expect(lizhaoDialogue(l).join('')).toContain('原订户收了你的赔款');
  l.pursuit = 'defeated'; expect(hanDialogue(l).join('')).toContain('输了');
});
it('the visit never speaks for an absent friend and only recalls delivered herbs after a recorded visit', () => {
  const game = createCultivator('对白', 'wood', 42);
  const before = JSON.stringify(game);
  expect(friendDialogue(game, false)).toEqual([]);
  expect(friendDialogue(game, true).join('')).not.toContain('捎来的灵草');
  expect(JSON.stringify(game)).toBe(before);
  game.friendJourney.visitedAt = game.month;
  game.friendJourney.suppliedAt = game.month;
  expect(friendDialogue(game, true).join('')).toContain('捎来的灵草');
  game.friendJourney.suppliedAt = null;
  expect(friendDialogue(game, true).join('')).toContain('擦伤');
});
it('auction speech can be dismissed without dispatching or delaying the catalog action', async () => {
  vi.useFakeTimers();
  const game = auctionFixture('market', 12), before = JSON.stringify(game), act = vi.fn();
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp({render: () => h(AuctionScene, {game, busy:false, venue:'market', onAct:act})});
  app.mount(host); dispose = () => app.unmount(); await nextTick();
  expect(host.querySelector('.spoken-dialogue')).toBeNull();
  host.querySelector<HTMLButtonElement>('[data-hotspot="desk"]')!.click(); await nextTick();
  expect(host.querySelector('.spoken-dialogue')).not.toBeNull();
  host.querySelector<HTMLButtonElement>('.dialogue-close')!.click(); await nextTick();
  expect(act).not.toHaveBeenCalled(); expect(JSON.stringify(game)).toBe(before);
  const catalog = [...host.querySelectorAll('button')].find(b => b.textContent?.includes('领取目录'))!;
  expect(catalog.disabled).toBe(false);
  catalog.click(); await nextTick(); expect(act).toHaveBeenCalledOnce();
});
