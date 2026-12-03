import { conclaveGoal } from '../src/conclave/rules';
import { describe, expect, it } from 'vitest';
import { goldenBlock, freshConclave } from '../src/conclave/state';
import { conclaveCheckpoint } from '../tools/conclave-checkpoint';

describe('金丹目标只列尚未完成的准备', () => {
  it('内府和功法完成后只提示修为，修满后提示突破', () => {
    const s = conclaveCheckpoint();
    s.conclave = freshConclave();
    s.outerSea.cultivation = 105;
    const before = structuredClone(s);
    expect(goldenBlock(s)).toBe('修满 299，再凝炼丹元突破中期。');
    expect(s).toEqual(before);
    s.outerSea.cultivation = 299;
    expect(goldenBlock(s)).toBe('修行与机缘已齐，可凝炼丹元突破中期。');
  });
  it('逐项保留未完成的外海准备', () => {
    const s = conclaveCheckpoint();
    s.conclave = freshConclave();
    s.outerSea.cultivation = 299;
    s.outerSea.cleared = 1;
    s.outerSea.attuned = false;
    s.outerSea.method = 'none';
    expect(goldenBlock(s)).toBe('走通退潮内府、温养镇潮印、参悟澄息篇，再凝炼丹元突破中期。');
    s.outerSea.attuned = true;
    expect(goldenBlock(s)).not.toContain('温养镇潮印');
    expect(goldenBlock(s)).toContain('参悟澄息篇');
  });
  it('未交接潮图时先提示问会期，交接后才提示候约', () => {
    const s = conclaveCheckpoint();
    s.outerSea.notice = null;
    expect(conclaveGoal(s)).toContain('交接潮图');
    s.outerSea.notice = s.month;
    expect(conclaveGoal(s)).toContain('按会期候约');
  });
  it('中期同样按定神珠、秘境与法门的实际进度提示', () => {
    const s = conclaveCheckpoint();
    s.outerSea.cultivation = 599;
    expect(goldenBlock(s)).toBe('温养定神珠、走通归潮秘境、参悟凝婴法门，再融汇丹元突破后期。');
    s.conclave.attuned = true;
    s.conclave.depth = 2;
    expect(goldenBlock(s)).toBe('参悟凝婴法门，再融汇丹元突破后期。');
    s.conclave.method = 'inherit';
    expect(goldenBlock(s)).toBe('修行与机缘已齐，可融汇丹元突破后期。');
  });
});

it('归潮目标随相识、择路、行装和温养推进，不重复要求已完成准备', () => {
  const s = conclaveCheckpoint();
  s.conclave.location = 'court';
  expect(conclaveGoal(s)).toContain('先与会谷来客相识');
  s.conclave.introduced = true;
  s.conclave.wins = 2;
  expect(conclaveGoal(s)).toContain('商议入境路线');
  s.conclave.route = 'shelter';
  expect(conclaveGoal(s)).toContain('筹备行装');
  s.conclave.supplies = true;
  expect(conclaveGoal(s)).toBe('路线与行装已备，从归潮秘境入口动身。');
  s.conclave.depth = 1;
  s.conclave.supplies = false;
  expect(conclaveGoal(s)).toContain('温养定神珠');
  s.conclave.attuned = true;
  expect(conclaveGoal(s)).toContain('补齐下一层行装');
  s.conclave.supplies = true;
  expect(conclaveGoal(s)).toContain('直接进入深处');
  s.conclave.depth = 2;
  s.conclave.method = 'inherit';
  s.conclave.stage = 2;
  expect(conclaveGoal(s)).toContain('返回古渡');
  s.conclave.location = 'away';
  s.outerSea.location = 'ferry';
  expect(conclaveGoal(s)).toContain('从古渡循潮路赴离照');
  expect(conclaveGoal(s)).not.toContain('返回古渡');
});
