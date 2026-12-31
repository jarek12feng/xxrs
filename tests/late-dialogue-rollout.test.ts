// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';

import { outerSeaDialogue } from '../src/outer-sea/dialogue';
import { lizhaoDialogue, hanDialogue } from '../src/lizhao/dialogue';
import { freshOuterSea } from '../src/outer-sea/state';
import { freshLizhao } from '../src/lizhao/state';
import { createCultivator } from '../tools/cultivator-fixture';

let dispose = () => {};
afterEach(() => { dispose(); document.body.innerHTML = ''; vi.useRealTimers(); });

it('Gu guards the return route while Ye speaks from measurements, without inventing a prior pact', () => {
  const sea = freshOuterSea();
  expect(outerSeaDialogue(sea, 'gu', undefined, 45*12).join('')).toContain('前辈');
  expect(outerSeaDialogue(sea, 'gu', undefined, 46*12).join('')).toContain('道友');
  expect(outerSeaDialogue(sea, 'ye', undefined, 74*12).join('')).toContain('晚辈');
  expect(outerSeaDialogue(sea, 'ye', undefined, 75*12).join('')).toContain('道友');
  expect(outerSeaDialogue(sea, 'gu').join('')).toContain('石基');
  expect(outerSeaDialogue(sea, 'ye').join('')).toContain('湿痕');
  sea.met = true;
  const tide = createCultivator('回舟', 'wood', 42).goldenStory;
  tide.tideComplete = true;
  tide.duty = 'ward';
  expect(outerSeaDialogue(sea, 'gu', tide)[0]).toContain('丹元托着阵石');
  expect(outerSeaDialogue(sea, 'ye', tide)[1]).toContain('缓流');
  tide.duty = 'survey';
  expect(outerSeaDialogue(sea, 'gu', tide)[0]).toContain('潮隙合拢前');
  sea.pact = 'share';
  expect(outerSeaDialogue(sea, 'gu', tide)[0]).toContain('等你');
  sea.pact = 'private';
  expect(outerSeaDialogue(sea, 'gu', tide)[0]).toContain('不打听');
  expect(outerSeaDialogue(sea, 'gu', tide).join('')).not.toContain('等你');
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
  expect(lizhaoDialogue(l).join('')).toContain('韩砺舟死在伏潮湾');
  l.pursuit = 'settled'; expect(lizhaoDialogue(l).join('')).toContain('原订户收了你的赔款');
  l.pursuit = 'defeated'; expect(hanDialogue(l).join('')).toContain('我认栽');
});
it('伏潮湾照同行和设伏分别开口，见过订签才点名贺崇', () => {
  const l = freshLizhao();
  l.allocation = 'seize';
  l.pursuit = 'confront';
  l.response = 'company';
  expect(hanDialogue(l)[0]).toContain('船上的诸位');
  expect(hanDialogue(l)[1]).not.toContain('贺崇');
  l.response = 'ambush';
  l.pilot = 'knot';
  expect(hanDialogue(l)[0]).toContain('浅礁');
  expect(hanDialogue(l)[1]).toContain('贺崇');
  l.pursuit = 'none';
  for (const allocation of ['private', 'share'] as const) {
    l.allocation = allocation;
    expect(lizhaoDialogue(l)[0]).toMatch(/阿满.*贺崇|贺崇.*阿满/);
  }
});
