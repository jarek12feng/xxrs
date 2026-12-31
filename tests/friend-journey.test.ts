import { withoutChronicle } from './legacy-world';
import { messageLead } from "../src/correspondence/leads";
import { SAVE_VERSION } from "../src/save-version";
// @vitest-environment happy-dom
import { createApp, h, shallowRef, nextTick } from "vue";
import { friendPresence } from "../src/friend-journey/presence";

import { companionContact } from "../src/nascent-soul/contact";
import { nascentQuote } from "../src/nascent-soul/rules";
import PersonalContacts from "../src/correspondence/PersonalContacts.vue";
import type { Intent } from "../src/core";
import { beforeAll, expect, it } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { goldenLateCheckpoint } from "../tools/golden-completion-checkpoint";
import { settleFriendJourney, knownFriendJourney } from "../src/friend-journey";
let base: State;
beforeAll(() => {
  base = goldenLateCheckpoint();
  for (const action of [
    { kind: "invite" },
    { kind: "meet" },
    { kind: "plan", approach: "ward" },
    { kind: "anchor" },
    { kind: "cross" },
    { kind: "share", sharing: "public" },
    { kind: "depart" },
  ] as const) {
    const next = dispatch(base, {
      id: `setup-${action.kind}`,
      type: "goldenStory",
      action: { kind: "reunion", action },
    });
    expect(next).not.toBe(base);
    base = next;
  }
  expect(validState(base)).toBe(true);
}, 30000);
function advance(s: State, n: number) {
  const next = structuredClone(s);
  next.month += n;
  settleFriendJourney(s, next);
  return next;
}
function command(s: State, action: any, id: string) {
  return dispatch(s, { type: "correspondence", action, id });
}
it("世界事实先发生、信晚一月送达；整段与逐月结算一致且不重复", () => {
  const one = advance(base, 1);
  expect(one.friendJourney.facts).toHaveLength(1);
  expect(knownFriendJourney(one)).toBe("");
  const long = advance(base, 20);
  let short = base;
  for (let i = 0; i < 20; i++) short = advance(short, 1);
  expect(long.friendJourney).toEqual(short.friendJourney);
  expect(long.correspondence).toEqual(short.correspondence);
  expect(long.friendJourney.facts).toHaveLength(5);
  expect(
    long.friendJourney.facts.every(
      (f) => f.learnedAt === f.occurredAt + 1 && f.confirmedAt === null,
    ),
  ).toBe(true);
  const again = structuredClone(long);
  settleFriendJourney(base, again);
  expect(again).toEqual(long);
  expect(validState(long)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(long)))).toEqual(long);
});
it("寄药限出发前一次且真的扣草药；影响独立结果，重复命令无效", () => {
  const ready = advance(base, 2);
  ready.herbs = 10;
  const supplied = command(ready, { kind: "supplyFriend" }, "supply");
  expect(supplied.herbs).toBe(8);
  expect(supplied.stones).toBe(ready.stones - 600);
  const poor = {...ready, stones:599};
  expect(command(poor, {kind:"supplyFriend"}, "short")).toBe(poor);
  expect(command(supplied, { kind: "supplyFriend" }, "supply")).toBe(supplied);
  expect(command(supplied, { kind: "supplyFriend" }, "supply-again")).toBe(
    supplied,
  );
  const late = advance(ready, 2);
  expect(command(late, { kind: "supplyFriend" }, "late")).toBe(late);
  const end = advance(supplied, 20),
    alone = advance(ready, 20);
  expect(
    end.correspondence.letters.find((l) => l.id === "friend:su:resting")?.body,
  ).toContain("阵纹最后一笔也拓下来了");
  expect(
    alone.correspondence.letters.find((l) => l.id === "friend:su:resting")
      ?.body,
  ).toContain("臂上也擦破了，便从石桩后折回");
  expect(validState(end)).toBe(true);
});
it.each([true, false])("归渡当天探望后的来信接着石台那次谈话写，寄草 %s", supplied => {
  const ready = advance(base, 2);
  ready.herbs = 10;
  const start = supplied ? command(ready, { kind: "supplyFriend" }, "gift") : ready;
  const back = advance(start, 8);
  back.outerSea.location = "ferry";
  const met = command(back, { kind: "visitFriend" }, "visit-before-letter");
  expect(met.friendJourney.visitedAt).toBe(back.month);
  const later = advance(met, 5);
  const letter = later.correspondence.letters.find(l => l.id === "friend:su:resting")!;
  expect(letter.body).toContain("石台上");
  expect(letter.body).toContain(supplied ? "灵草" : "石桩");
  expect(letter.body).not.toContain("不必赶来");
  expect(letter.body).not.toContain("是我回来了");
  expect(validState(later)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(later)))).toEqual(later);
});
it("阅读不确认，转述不能核验，本人回信核验此前经历", () => {
  let s = advance(base, 20);
  s = command(s, { kind: "read", letter: "friend:su:traveling" }, "read-rumor");
  expect(
    command(
      s,
      { kind: "confirm", letter: "friend:su:traveling" },
      "confirm-rumor",
    ),
  ).toBe(s);
  s = command(s, { kind: "read", letter: "friend:su:resting" }, "read-real");
  expect(s.friendJourney.facts.every((f) => f.confirmedAt === null)).toBe(true);
  s = command(
    s,
    { kind: "confirm", letter: "friend:su:resting" },
    "confirm-real",
  );
  expect(
    s.friendJourney.facts.slice(0, 4).every((f) => f.confirmedAt === s.month),
  ).toBe(true);
  expect(s.friendJourney.facts[4]!.confirmedAt).toBeNull();
  expect(validState(s)).toBe(true);
});
it("拒绝旧档、未来版和损坏的时间记录", () => {
  const old: any = structuredClone(withoutChronicle(base));
  old.version = 51;
  delete old.friendJourney;
  expect(() => migrateSave(old)).toThrow("原档未修改");
  expect(() => migrateSave({ ...base, version: SAVE_VERSION + 1 })).toThrow();
  const bad = advance(base, 20);
  bad.friendJourney.facts[0]!.learnedAt = 0;
  expect(validState(bad)).toBe(false);
});
it("公共耗月命令接入并可逐次保存恢复；未告别人物不启程", () => {
  let s = base;
  for (let i = 0; i < 3; i++) {
    const next = dispatch(s, { type: "advance", activity: "work", months: 1, id: `friend-work-${i}` });
    expect(next.month).toBeGreaterThan(s.month);
    expect(validState(next)).toBe(true);
    s = migrateSave(JSON.parse(JSON.stringify(next)));
  }
  expect(s.friendJourney.facts.length).toBeGreaterThan(0);
  expect(
    s.correspondence.letters.some((l) => l.id === "friend:su:preparing"),
  ).toBe(true);
  const no = goldenLateCheckpoint();
  expect(advance(no, 30).friendJourney.facts).toEqual([]);
});

it('联系人面板显示三种时间并通过公共命令寄药', async()=>{
 const state=shallowRef(advance(base,2));state.value.herbs=10;
 const host=document.createElement('div');
 const app=createApp({render:()=>h(PersonalContacts,{game:state.value,busy:false,onAct:(intent:Intent)=>{state.value=dispatch(state.value,{...intent,id:'friend-ui'});}})});
 app.mount(host);
 try {
  expect(host.textContent).toContain('尚未核验');
  const button=[...host.querySelectorAll('button')].find(b=>b.textContent?.includes('寄灵草2'))!;
  expect(button.disabled).toBe(false);button.click();await nextTick();
  expect(state.value.herbs).toBe(8);expect(button.disabled).toBe(true);
  expect(host.textContent).toContain('灵草已经捎去');expect(validState(state.value)).toBe(true);
 }finally{app.unmount();}
});

it('返渡当天可当面核验，未送达事实记入见闻，保存与重复命令安全',()=>{
 let s=advance(base,10);s.outerSea.location='ferry';
 const before=s.month;
 expect(friendPresence(s)).toBe('resting');
 expect(s.friendJourney.facts.at(-1)!.learnedAt).toBeNull();
 s=command(s,{kind:'visitFriend'},'visit');
 expect(s.friendJourney.visitedAt).toBe(before);
 expect(s.friendJourney.facts.every(f=>f.confirmedAt===before)).toBe(true);
 expect(s.month).toBe(before);expect(validState(s)).toBe(true);
 expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
 expect(command(s,{kind:'visitFriend'},'visit-again')).toBe(s);
 const home=advance(base,11);home.outerSea.location='home';
 expect(command(home,{kind:'visitFriend'},'remote')).toBe(home);
});
it('出行无人可见，旧约不能让她同时在结契庭院出现，错过仍能收信',()=>{
 const away=advance(base,5);away.nascentSoul.contactedAt=away.month;
 expect(friendPresence(away)).toBe('away');
 expect(companionContact(away).availableForMeeting).toBe(false);
 expect(nascentQuote(away,{kind:'contact'}).error).toBeTruthy();
 expect(command(away,{kind:'visitFriend'},'away-visit')).toBe(away);
 const complete=advance(base,21);
 expect(friendPresence(complete)).toBe('departed');
 expect(complete.correspondence.letters.some(l=>l.id==='friend:su:complete')).toBe(true);
 expect(companionContact(complete).availableForMeeting).toBe(true);
 complete.nascentSoul.contactedAt=base.month;
 expect(companionContact(complete).invitationCurrent).toBe(false);
 expect(companionContact(complete).present).toBe(false);
 complete.nascentSoul.contactedAt=complete.month;
 expect(companionContact(complete).invitationCurrent).toBe(true);
 const busy=structuredClone(base);busy.nascentSoul.ceremony='discussed';
 expect(advance(busy,5).friendJourney.startedAt).toBeNull();
});
it('拒绝缺少探望记录的 v52，不改动原有见闻',()=>{
 const old:any=withoutChronicle(advance(base,20));old.version=52;delete old.friendJourney.visitedAt;
 const original = structuredClone(old);
 expect(() => migrateSave(old)).toThrow("原档未修改");
 expect(old).toEqual(original);
});

it('旧信去路按当前见闻与航程更新，不误导玩家去已结束的探望',()=>{
 const s=advance(base,11);s.outerSea.location='home';
 const letter=s.correspondence.letters.find(l=>l.id==='friend:su:returned')!;
 expect(messageLead(s,letter)).toContain('单程6月');
 expect(messageLead(s,letter)).toContain('预计可赶上');
 const harbor=advance(base,13);
 harbor.lizhao.location='harbor';
 expect(messageLead(harbor,letter)).toContain('离照港');
 expect(messageLead(harbor,letter)).toContain('会错过');
 expect(messageLead(harbor,letter)).not.toContain('已在外海古渡');
 const court=advance(base,12);
 court.conclave.location='court';
 expect(messageLead(court,letter)).toContain('单程2月');
 expect(messageLead(court,letter)).toContain('预计可赶上');
 const late=advance(s,2);expect(messageLead(late,letter)).toContain('会错过');
 const end=advance(s,10);expect(messageLead(end,letter)).toContain('不必再赶去');
 const preparing=s.correspondence.letters.find(l=>l.id==='friend:su:preparing')!;
 expect(preparing.body).toContain(`第${s.friendJourney.startedAt!+3}月动身`);
});
