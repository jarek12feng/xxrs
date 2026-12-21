import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { createApp, h, shallowRef, nextTick, type App } from "vue";
import { existsSync } from "node:fs";
import { dispatch, type Intent } from "../src/core";
import Panel from "../src/qi-journey/QiJourneyPanel.vue";
import { qiSites } from "../src/qi-journey/content";
import { qiPeople } from "../src/qi-journey/people";
import { qiPower } from "../src/qi-journey/rules";
import { qiReviewCheckpoint } from "../docs/feedback-qi-review-20261118/checkpoint";
let app: App;
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
});
it("offers a way back to practice before the first preparation threshold", async () => {
  const game = createGame("初访山道", "wood");
  let returned = false;
  app = createApp({ render: () => h(Panel, { game, busy: false, onFacilities: () => { returned = true; } }) });
  app.mount(document.body.appendChild(document.createElement("div")));
  document.querySelector<HTMLButtonElement>('[data-hotspot="prepare"]')!.click();
  await nextTick();
  const options = document.querySelector('[aria-label="现场操作"]')!;
  expect(options.textContent).toContain("修为 0 / 120");
  [...options.querySelectorAll("button")].find(button => button.textContent?.includes("回洞府修行"))!.click();
  expect(returned).toBe(true);
});
it("compares preparation routes at the spring and carries the lesson into entry", async () => {
  const s = createGame("界面", "wood");
  s.qi = 120;
  s.herbs = 10;
  s.stones = 40;
  s.study = 2;
  s.sense = 8;
  s.adventure.step = "done";
  s.story.stage = "resolved";
  s.journey.main = "spring";
  const game = shallowRef(s);
  let id = 0;
  app = createApp({
    render: () =>
      h(Panel, {
        game: game.value,
        busy: false,
        onAct: (c: Intent) =>
          (game.value = dispatch(game.value, { ...c, id: `ui${++id}` })),
      }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  const hotspot = (text: string) => Array.from(document.querySelectorAll("button")).find(b => b.textContent?.includes(text))!;
  hotspot("药谷淬脉泉").click();
  await nextTick();
  const buttons = () => Array.from(document.querySelectorAll("button"));
  expect(game.value).toBe(s);
  expect(buttons().some((b) => b.textContent?.startsWith("药理护身"))).toBe(false);
  const section = document.querySelector('[aria-label="晋升成长路线"]')!;
  expect(section.textContent).toContain("走通一条即可");
  expect(section.textContent).toContain("尚未选择路线");
  expect([...section.querySelectorAll("summary")].map(summary => summary.textContent)).toEqual(expect.arrayContaining([
    expect.stringContaining("气势上限 +6"),
    expect.stringContaining("基础护甲 +1"),
    expect.stringContaining("基础伤害 +1"),
  ]));
  const medicine = Array.from(section.querySelectorAll("details")).find((d) =>
    d.querySelector("summary")?.textContent?.includes("药谷修行"),
  )!;
  (
    Array.from(medicine.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("认识许照岚"),
    ) as HTMLButtonElement
  ).click();
  await nextTick();
  expect(game.value.qiJourney.people.scout).toBe(true);
  (
    Array.from(medicine.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("备护身药"),
    ) as HTMLButtonElement
  ).click();
  await nextTick();
  expect(game.value.qiJourney.preparations[0]!.medicine).toBe(1);
  expect(document.body.textContent).toContain("药谷修行 1 / 3");
  (
    Array.from(medicine.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("辨兽踪"),
    ) as HTMLButtonElement
  ).click();
  await nextTick();
  expect(game.value.qiJourney.preparations[0]!.medicine).toBe(2);
  expect(medicine.textContent).toContain("护药实战");
  hotspot("护药实战").click();
  await nextTick();
  expect(document.querySelector(".herb-trial-feedback")?.textContent).toContain("护住药篓三次");
  hotspot("凝神辨影").click();
  await nextTick();
  expect(game.value.qiJourney.trialProgress).toBe(1);
  expect(document.querySelector(".herb-trial-feedback")?.textContent).toContain("从草响里找准真身");
  hotspot("守势化劲").click();
  await nextTick();
  hotspot("破绽反击").click();
  await nextTick();
  expect(game.value.qiJourney.preparations[0]!.medicine).toBe(3);
  expect(game.value.qiJourney.last).toMatch(/^你趁灵貂落地未稳抢攻，逼它离开药篓，药篓保住了。/);
  document.querySelector<HTMLButtonElement>('[data-combat-skip]')?.click();
  await nextTick();
  hotspot("药谷淬脉泉").click();
  await nextTick();
  const entry = document.querySelector('[aria-label="淬脉泉入谷办法"]')!;
  const vigor = qiPower(game.value, 'medicine').hp;
  expect(entry.textContent).toContain("药谷守势已计入下方气势（+6）");
  const enter = [...entry.querySelectorAll('button')].find(button => button.textContent?.includes('药理护身'))!;
  expect(enter.textContent).toContain(`入谷气势 ${vigor}`);
  expect(enter.disabled).toBe(false);
  const beforeEntry = game.value;
  enter.click();
  await nextTick();
  expect(game.value.qiJourney.duel?.hp).toBe(vigor);
  expect(game.value.stones).toBe(beforeEntry.stones - qiSites[0].fee);
  expect(game.value.month).toBe(beforeEntry.month + 1);
});

it('shows the missing refinement fee and reports only the root actually gained', async () => {
  const s = createGame('归泉', 'wood');
  s.adventure.step = 'done';
  s.story.stage = 'resolved';
  s.qi = 239;
  s.herbs = 12;
  s.stones = 20;
  s.study = 2;
  s.foundation = 22;
  s.qiJourney.essence = true;
  const game = shallowRef(s);
  let prepared = false;
  app = createApp({ render: () => h(Panel, {
    game: game.value,
    busy: false,
    onFacilities: () => { prepared = true; },
    onAct: (intent: Intent) => { game.value = dispatch(game.value, { ...intent, id: 'ui-refine' }); },
  }) });
  app.mount(document.body.appendChild(document.createElement('div')));
  const material = document.querySelector<HTMLButtonElement>('button.field-material')!;
  expect(material.getAttribute('aria-label')).toContain('凝露草 · 待炼化');
  material.click();
  await nextTick();
  const panel = document.querySelector('[aria-label="炼化凝露草"]')!;
  const buttons = [...panel.querySelectorAll('button')];
  const refine = buttons.find(button => button.textContent?.includes('自行炼化'))!;
  expect(refine.disabled).toBe(true);
  expect(refine.textContent).toContain('还差 4枚下品灵石');
  buttons.find(button => button.textContent?.includes('回洞府筹备'))!.click();
  expect(prepared).toBe(true);
  expect(game.value).toBe(s);

  game.value = dispatch(s, { type: 'advance', activity: 'work', months: 1, id: 'ui-refine-wage' });
  await nextTick();
  expect(refine.disabled).toBe(false);
  const beforeRefine = game.value;
  refine.click();
  await nextTick();
  expect(game.value.month).toBe(beforeRefine.month + 1);
  expect(game.value.stones).toBe(beforeRefine.stones - 24);
  expect(game.value.herbs).toBe(beforeRefine.herbs - 4);
  expect(game.value.qiJourney.essence).toBe(false);
  expect(game.value.qiJourney.gates).toBe(1);
  expect(game.value.foundation).toBe(24);
  expect(game.value.qiJourney.last).toContain('根基 +2');
  expect(game.value.qiJourney.last).toContain('淬脉行气');
});

it.each([
  ['money', 'none'],
  ['medicine', 'none'],
  ['medicine', 'dan'],
] as const)('can use the first spring molt (%s, %s) without leaving the foothills or advancing time on inspection', async (reward, branch) => {
  const s = qiReviewCheckpoint('scales');
  Object.assign(s, { stones: 19, herbs: 1, study: 4 });
  s.journey.branch = branch;
  s.journey.contribution = branch === 'none' ? 0 : 2;
  const game = shallowRef(s);
  let serial = 0;
  app = createApp({ render: () => h(Panel, {
    game: game.value, busy: false,
    onAct: (intent: Intent) => {
      game.value = dispatch(game.value, { ...intent, id: `spring-trade-${serial++}` });
    },
  }) });
  app.mount(document.body.appendChild(document.createElement('div')));
  document.querySelector<HTMLButtonElement>('button.field-material')!.click();
  await nextTick();
  const button = (text: string) => [...document.querySelectorAll('button')].find(b => b.textContent?.trim().startsWith(text));
  const click = async (text: string) => {
    expect(button(text)?.disabled, text).toBe(false);
    button(text)!.click();
    await nextTick();
  };
  expect(button('自行炼化')!.textContent).toContain('还差 5枚下品灵石、3 株灵草');
  expect(button('请师门护脉')!.textContent).toContain(branch === 'none' ? '尚未入门' : '还差 2 点贡献');
  expect(button('请坊市匠师')!.textContent).toContain('还差 29枚下品灵石');
  expect(button('买灵草 4')!.textContent).toContain('买后自炼还差 13枚下品灵石');
  await click('带蟒蜕');
  expect(game.value).toBe(s);
  expect(button('交付蟒蜕 · 灵石')?.disabled).toBe(true);
  expect(button('交付蟒蜕 · 灵石')?.textContent).toContain('灵石 +24');
  expect(button('交付蟒蜕 · 回春散')?.textContent).toContain('回春散 +2 · 灵草 +4');
  expect(button('识兽练习')?.textContent).toContain('灵草 −3');
  await click('认识许照岚');
  await click(reward === 'money' ? '交付蟒蜕 · 灵石' : '交付蟒蜕 · 回春散');
  expect(button('交付蟒蜕')).toBeUndefined();
  expect(button('认识许照岚')).toBeUndefined();
  expect(document.querySelector('.qi-people')!.textContent).toContain('蟒蜕已换');
  await click('回看凝露草');
  expect(button('带蟒蜕')).toBeUndefined();
  if (reward === 'money') {
    expect(game.value.stones).toBe(43);
    await click('买灵草 4');
    expect(document.querySelector('.spring-refinement [role="status"]')?.textContent).toContain('袋中共 5 株');
    expect(game.value.stones).toBe(35);
    expect(game.value.month).toBe(s.month + 2);
  } else {
    expect(game.value.stones).toBe(19);
    expect(game.value.growth.medicines.healing).toBe(s.growth.medicines.healing + 2);
    expect(button('交给季衡')?.textContent?.includes('贡献 +2')).toBe(branch !== 'none');
    await click('交给季衡');
    expect(game.value.growth.medicines.healing).toBe(s.growth.medicines.healing);
    expect(game.value.stones).toBe(43);
    expect(game.value.qiJourney.commissions).toContain('healing');
    expect(button('请师门护脉')?.disabled).toBe(branch === 'none');
    expect(button('交给季衡')).toBeUndefined();
  }
  await click('自行炼化');
  expect(game.value).toMatchObject({
    stones: reward === 'money' ? 11 : 19, herbs: 1, month: s.month + (reward === 'money' ? 3 : 4),
    qiJourney: { essence: false, gates: 1, people: { scales: false, scoutReward: reward } },
  });
});

it('separates the vault gate from a read-only look at the optional cave road', async () => {
  const s = createGame('初访内府', 'wood');
  s.adventure.step = 'done';
  s.story.stage = 'resolved';
  s.story.choice = 'missed';
  s.qi = 239;
  s.qiJourney.gates = 1;
  const intents: Intent[] = [];
  app = createApp({ render: () => h(Panel, {
    game: s, busy: false, onAct: (intent: Intent) => intents.push(intent),
  }) });
  app.mount(document.body.appendChild(document.createElement('div')));
  document.querySelector<HTMLButtonElement>('[data-hotspot="journey"]')!.click();
  await nextTick();
  const panel = document.querySelector('[aria-label="凝元内府行前"]')!;
  expect(panel.textContent).toContain('还差 1');
  expect(panel.textContent).toContain('洞府丹炉独自重返青石遗府');
  expect(panel.textContent).toContain('药谷、宗门、散修择一');
  expect(panel.textContent).toContain('石涧药窟可选');
  expect(panel.textContent).not.toContain('药理护身');
  [...panel.querySelectorAll('button')].find(button => button.textContent?.includes('查看石涧药窟去路'))!.click();
  await nextTick();
  expect(document.body.textContent).toContain('沿药路前往石涧');
  expect(intents).toEqual([]);
});

it('an eligible cultivator can enter without the cave and receives the quoted vigor', async () => {
  const s = createGame('径往内府', 'wood');
  s.adventure.step = 'done';
  s.story.stage = 'resolved';
  s.story.choice = 'gift';
  s.qi = 240;
  s.sense = 8;
  s.study = 2;
  s.stones = 19;
  s.journey.main = 'spring';
  s.qiJourney.gates = 1;
  s.qiJourney.preparations[1]!.wander = 3;
  s.journey.known = ['spring', 'guard', 'lantern'];
  const game = shallowRef(s);
  app = createApp({ render: () => h(Panel, {
    game: game.value, busy: false,
    onAct: (intent: Intent) => { game.value = dispatch(game.value, { ...intent, id: 'ui-vault-' + intent.type }); },
  }) });
  app.mount(document.body.appendChild(document.createElement('div')));
  document.querySelector<HTMLButtonElement>('[data-hotspot="journey"]')!.click();
  await nextTick();
  const panel = document.querySelector('[aria-label="凝元内府行前"]')!;
  const choices = panel.querySelectorAll<HTMLButtonElement>('.vault-support button');
  expect([...choices].map(b => b.textContent)).toEqual(['装配护身诀 · 护体', '装配照夜篇 · 辨影']);
  choices[0]!.click();
  await nextTick();
  expect(game.value.journey.support).toBe('guard');
  expect(game.value.month).toBe(s.month);
  expect(game.value.stones).toBe(s.stones);
  expect(panel.querySelector('.vault-support')).toBeNull();
  const enter = [...panel.querySelectorAll('button')].find(button => button.textContent?.includes('识阵寻隙'))!;
  const vigor = qiPower(s, 'array').hp;
  expect(enter.textContent).toContain(`入府气势 ${vigor}`);
  expect(enter.disabled).toBe(false);
  enter.click();
  await nextTick();
  expect(game.value.qiJourney.duel?.hp).toBe(vigor);
  expect(game.value.qiJourney.narrative.phase).toBe('unknown');
  expect(game.value.month).toBe(s.month + 1);
  expect(game.value.stones).toBe(s.stones - qiSites[1].fee);
});

it("all NPC portraits and distinct enemies reference shipped assets", () => {
  const paths = [
    ...Object.values(qiPeople).map((n) => n.image),
    ...qiSites.flatMap((s) => s.enemies.map((e) => e.image)),
  ];
  expect(new Set(paths).size).toBe(6);
  for (const path of paths)
    expect(existsSync(`public${path}`), path).toBe(true);
});
