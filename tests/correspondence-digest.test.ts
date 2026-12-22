import { expect, it } from 'vitest';
import { actionReceipt } from '../src/action-feedback';
import { createCultivator } from '../tools/cultivator-fixture';
import { correspondenceHighlights, commitmentTiming, returnCorrespondence } from '../src/correspondence/digest';
import type { Letter } from '../src/correspondence/state';
import type { Commitment } from '../src/correspondence/view';
const letter = (id: string, extra: Partial<Letter> = {}): Letter => ({
  id, kind: 'notice', sender: '驿使', title: '会讯', body: '沿旧信路送达', received: 12,
  read: false, followed: false, response: 'none', destination: 'world', expires: null,
  reliability: 'public', ...extra,
});
it('summarises delivered facts only, groups old notices, preserves unread and seed', () => {
  const before = createCultivator('山中客','wood',42);
  before.correspondence.letters = [letter('old', { received: 0 })];
  const after = structuredClone(before);
  after.month = 120;
  after.correspondence.letters.push(letter('friend:su:departed', { reliability: 'hearsay' }),
    letter('friend:su:returned', { title: '归渡', reliability: 'personal', sender: '苏婉宁', received: 24 }),
    letter('auction:market:1', { expires: 30 }), letter('personal:su:greeting', { read: true }));
  const snapshot = structuredClone(after);
  const result = returnCorrespondence(before, after).join('');
  expect(result).toContain('3封来信');
  expect(result).toContain('2件事');
  expect(result).toContain('归渡');
  expect(result).toContain('1件已过本次日期');
  expect(after).toEqual(snapshot);
  expect(returnCorrespondence(after, after)).toEqual([]);
  expect(returnCorrespondence(before, { ...after, life: after.life + 1 })).toEqual([]);
});
it('highlights unread personal and followed mail without treating reading as acceptance', () => {
  const s = createCultivator('山中客','wood',42);
  s.correspondence.letters = [letter('notice'), letter('pact:invitation', {kind:'invitation'}),
    letter('answer:su:greeting', { reliability:'personal', read: true }), letter('auction:market:2', {followed:true})];
  expect(correspondenceHighlights(s).map(e=>e.letter.id)).toEqual(['auction:market:2','pact:invitation']);
  s.correspondence.letters[1]!.read = true;
  expect(correspondenceHighlights(s)).toHaveLength(1);
  expect(s.secretPact.stage).toBe('none');
});
it('uses exclusive deadlines and refuses to guess unknown travel time', () => {
  const s = createCultivator('山中客','wood',42);
  s.month = 100;
  const c: Commitment = {id:'test',title:'会期',place:'山门', deadline:110, travelMonths:3, preparation:'',destination:'world'};
  expect(commitmentTiming(s,c)).toContain('最迟第106月启程');
  expect(commitmentTiming(s,{...c,travelMonths:0})).toContain('最迟第109月入场');
  expect(commitmentTiming(s,{...c,travelMonths:10})).toContain('赶不上');
  expect(commitmentTiming(s,{...c,travelMonths:null})).toContain('暂不能保证');
  expect(commitmentTiming(s,{...c,deadline:null})).toContain('无硬性截止');
});

it('includes delivered news in the cultivation receipt without changing read state', () => {
  const before = createCultivator('山中客','wood',42);
  const after = structuredClone(before);
  after.month += 12;
  after.age += 12;
  after.correspondence.letters.push(letter('answer:su:greeting', {
    kind:'reply', reliability:'personal', sender:'苏婉宁', title:'平安回音', received:after.month,
  }));
  const receipt = actionReceipt(before, after, {type:'advance', activity:'cultivate', months:12});
  expect(receipt?.notes.join('')).toContain('平安回音');
  expect(after.correspondence.letters[0]!.read).toBe(false);
});

it('does not send or schedule Golden Core meeting invitations after advancing realms; old mail remains', async () => {
  const { messageSources } = await import('../src/correspondence/sources');
  const { commitments } = await import('../src/correspondence/view');
  const { messageStatus } = await import('../src/correspondence/rules');
  const s = createCultivator('已出关','wood',42);
  s.realm = 2;
  s.outerSea.notice = 120;
  const notice = messageSources(s).find(l=>l.id==='conclave:notice:720')!;
  expect(notice).toBeTruthy();
  s.correspondence.letters = [{...notice, received:120, read:false, followed:true, response:'none'}];
  expect(commitments(s).some(c=>c.id==='conclave')).toBe(true);
  s.realm = 3;
  const snapshot = structuredClone(s);
  expect(messageSources(s).some(l=>l.id.startsWith('conclave:'))).toBe(false);
  expect(commitments(s).some(c=>c.id==='conclave')).toBe(false);
  expect(messageStatus(s,s.correspondence.letters[0]!)).toContain('不具备参赛资格');
  expect(s).toEqual(snapshot);
});

import { activeLetters } from "../src/correspondence/digest";
it("旧事仍可翻阅，未读与待办分开，过期或已答复不再催促", () => {
  const s = createCultivator("青禾","wood",42);
  s.month = 120;
  s.correspondence.letters = [
    letter("stone:ask", { kind:"request", expires:120 }),
    letter("proof:pouch",{ reliability:"personal" }),
    letter("auction:market:2", { followed:true, expires:130 }),
    letter("pact:invitation", { kind:"invitation",response:"declined" }),
  ];
  expect(activeLetters(s).map(l=>l.id)).toEqual(["auction:market:2"]);
  expect(s.correspondence.letters.every(l=>!l.read)).toBe(true);
});
