// @vitest-environment happy-dom
import { clickSceneAction, openSceneNotes, skipFinishingStrike } from "./golden-scene-navigation";
import { createApp, h, nextTick, shallowRef } from "vue";
import { it, expect } from "vitest";
import { dispatch, migrateSave, validState, type Intent } from "../src/core";
import { conclaveEdition } from "../src/conclave/calendar";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import { chooseConclaveMove } from "../tools/conclave-checkpoint";
import Panel from "../src/conclave/ConclavePanel.vue";
it("来信赴会、两胜入境、温养与深处取法均通过真实按钮提交命令", async () => {
  const s = shallowRef(conclaveCheckpoint());
  let serial = 0;
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(Panel, {
        game: s.value,
        busy: false,
        onAct: (intent: Intent) => {
          const n = dispatch(s.value, {
            ...intent,
            id: `conclave-ui-${++serial}`,
          });
          expect(n).not.toBe(s.value);
          expect(validState(n)).toBe(true);
          s.value = n;
        },
      }),
  });
  app.mount(host);

  const click = (text: string) => clickSceneAction(host, text);
  const fund = async (n: number) => {
    while (s.value.stones < n) await click("丹元镇潮半年");
  };
  const herbs = async (n: number) => {
    while (s.value.herbs < n) {
      await fund(8);
      await click("购置灵草");
    }
  };
  const fight = async () => {
    expect(s.value.conclave.duel?.turn).toBe(0);
    while (s.value.conclave.duel) {
      const { turn } = s.value.conclave.duel;
      const move = chooseConclaveMove(s.value);
      await click(
        { guard: "守势 · 伤害", strike: "反击 · 伤害", discern: "辨影 · 伤害" }[
          move
        ],
      );
      if (s.value.conclave.duel) expect(s.value.conclave.duel.turn).toBe(turn + 1);
    }
    await skipFinishingStrike(host);
  };
  try {
    await openSceneNotes(host);
    expect(host.textContent).toContain("会期还有");
    await click("留居候会");
    await click("循道友来信");
    expect(host.querySelector('[data-hotspot=friends]')).toBeNull();
    for (const person of ['gu', 'ye']) {
      host.querySelector<HTMLButtonElement>(`button[data-hotspot=${person}]`)!.click();
      await nextTick();
      expect(host.querySelector('.narrative-inspector .scene-choice button')?.textContent).toContain('与各宗来客');
      expect(s.value.conclave.introduced).toBe(false);
    }
    await click("与各宗来客");
    expect(s.value.conclave.introduced).toBe(true);
    await herbs(16);
    await fund(12);
    await click("随顾沧遥");
    host.querySelector<HTMLButtonElement>("[data-hotspot=arena]")!.click();
    await nextTick();
    const arenaActions = [...host.querySelectorAll('.narrative-inspector .scene-choice button')];
    expect(arenaActions[0]?.textContent).toContain("登台争取");
    await click("登台争取");
    await fight();
    expect(host.querySelector('[data-hotspot="arena"] .hotspot-mark')).toBeNull();
    expect(host.querySelector('nav [data-hotspot="arena"]')).toBeTruthy();
    expect(host.querySelector('.narrative-world [data-hotspot="arena"]')).toBeNull();
    host.querySelector<HTMLButtonElement>("[data-hotspot=waiting-rival]")!.click();
    await nextTick();
    expect(host.querySelector('.npc-speech')?.textContent).toContain("两道霜痕");
    expect(host.querySelector('.narrative-inspector')?.textContent).toContain("登台争取");
    await click("登台争取");
    await fight();
    expect(s.value.conclave.wins).toBe(2);
    host.querySelector<HTMLButtonElement>("[data-hotspot=arena]")!.click();
    await nextTick();
    expect(host.textContent).toContain("诸宗大比");
    expect(host.textContent).not.toContain("自愿争优");
    for (const person of ['ye', 'gu']) {
      host.querySelector<HTMLButtonElement>(`[data-hotspot=${person}]`)!.click();
      await nextTick();
      expect(host.querySelector('.conclave-actions.route-choices')?.textContent).toContain('循主流抢渡');
    }
    const routes = host.querySelector(".conclave-actions.route-choices")!;
    expect(routes.textContent).toContain("背潮石道");
    expect(routes.textContent).toContain("循主流抢渡");
    expect(routes.textContent).toContain("整备");
    await click("背潮石道");
    await fund(10);
    await click("筹备归潮");
    await click("循已知路线");
    await click("迎战抱珠蜃母");
    expect(host.querySelector('.scene-landscape[style*="secret-realms/pearl.webp"]')).not.toBeNull();
    await fight();
    expect(s.value.conclave.depth).toBe(1);
    await fund(18);
    await click("温养定神珠");
    const treasure = host.querySelector<HTMLButtonElement>("[data-hotspot=treasure]")!;
    treasure.click();
    await nextTick();
    const loadout = host.querySelector(".field-loadout--focused")!;
    expect(loadout.textContent).toContain("整理随身器物");
    const choices = [...loadout.querySelectorAll(".field-item")];
    const pearl = choices.findIndex(item => item.textContent?.includes("定神珠"));
    expect(pearl).toBe(0);
    expect(choices[pearl]?.querySelector("button")?.disabled).toBe(true);
    expect(choices[1]?.textContent).toContain("已出战");
    expect(loadout.querySelector(".pearl-plan")?.textContent).toContain("凝神");
    expect(loadout.querySelector(".pearl-plan summary")?.textContent).toContain("改用定神珠");
    await fund(10);
    await herbs(8);
    await click("筹备归潮");
    await click("循已知路线");
    await click("以定神珠照阵");
    expect(host.querySelector('.scene-landscape[style*="secret-realms/mirror.webp"]')).not.toBeNull();
    await fight();
    expect(s.value.conclave.depth).toBe(2);
    await click("参悟抱元录");
    expect(s.value.conclave.method).toBe("inherit");
    await openSceneNotes(host);
    expect(host.textContent).toContain("尚未炼成丹药");
    expect(host.textContent).toContain("抱元凝神录");
  } finally {
    app.unmount();
  }
});

it("点击人物只打开现场，歇脚处换装走原命令且保留现场", async () => {
  const { conclavePlayer } = await import('../tools/conclave-checkpoint');
  const p = conclavePlayer(); p.arrive();
  const state = shallowRef(p.state), host = document.createElement('div');
  const intents: Intent[] = [];
  const app = createApp({render:()=>h(Panel,{game:state.value,busy:false,onAct:(intent:Intent)=>{
    intents.push(intent);
    state.value=dispatch(state.value,{...intent,id:`field-${intents.length}`});
    expect(validState(state.value)).toBe(true);
  }})});
  app.mount(host);
  try {
    const before=JSON.stringify(state.value);
    host.querySelector<HTMLButtonElement>('[aria-label="与顾沧遥交谈"]')!.click(); await nextTick();
    expect(host.querySelector('.narrative-inspector')?.textContent).toContain('随顾沧遥演练守势');
    expect(host.querySelector('.narrative-inspector')?.textContent).not.toContain('与叶问苓推演潮阵');
    host.querySelector<HTMLButtonElement>('[aria-label="与叶问苓交谈"]')!.click(); await nextTick();
    expect(host.querySelector('.narrative-inspector')?.textContent).toContain('与叶问苓推演潮阵');
    expect(host.querySelector('.narrative-inspector')?.textContent).not.toContain('随顾沧遥演练守势');
    expect(JSON.stringify(state.value)).toBe(before);
    expect(intents).toHaveLength(0);
    host.querySelector<HTMLButtonElement>('[data-hotspot="chamber"]')!.click(); await nextTick();
    expect(host.querySelector('.field-loadout')?.textContent).toContain('收回后器物基础修正差值');
    const primary=state.value.journey.equipped!;
    const month=state.value.month, seed=state.value.seed;
    const button=[...host.querySelectorAll<HTMLButtonElement>('.field-loadout button')].find(x=>x.textContent?.includes('收回'))!;
    expect(button.disabled).toBe(false); button.click(); await nextTick();
    expect(intents[0]).toEqual({type:'treasure',action:{kind:'withdraw',item:primary}});
    expect(state.value.journey.equipped).toBe(null);
    expect(state.value.month).toBe(month); expect(state.value.seed).toBe(seed);
    expect(host.querySelector('.field-loadout')).not.toBeNull();
    expect(host.querySelector('.narrative-inspector')?.textContent).toContain('会谷歇脚处');
  } finally {app.unmount();}
});

it('败退收势后显示复盘与原地整备，表现回调不关闭恢复面板', async()=>{
 const {conclavePlayer}=await import('../tools/conclave-checkpoint');
 const p=conclavePlayer();p.arrive();
 const s=shallowRef(p.state),host=document.createElement('div');let id=0;
 const app=createApp({render:()=>h(Panel,{game:s.value,busy:false,onAct:(intent:Intent)=>{s.value=dispatch(s.value,{...intent,id:`review-ui-${++id}`});}})});
 app.mount(host);
 try {
  await clickSceneAction(host,'登台争取');
  expect(host.querySelector('.combat-tell')?.textContent).toContain('印光一层层合拢');
  await clickSceneAction(host,'反击');
  expect(host.querySelector('.last-exchange')?.textContent).toContain('沿着印边散成了两股');
  s.value = migrateSave(JSON.parse(JSON.stringify(s.value))); await nextTick();
  expect(host.querySelector('.last-exchange')?.textContent).toContain('沿着印边散成了两股');
  while(s.value.conclave.duel) await clickSceneAction(host,'反击 · 伤害');
  await skipFinishingStrike(host);
  expect(host.textContent).toContain('调息与再战');
  expect(host.textContent).toContain('本场复盘：');
  expect([...host.querySelectorAll('button')].some(b=>b.textContent?.includes('静养一月'))).toBe(true);
  expect([...host.querySelectorAll('button')].some(b=>b.textContent?.includes('查看再战条件'))).toBe(true);
 } finally {app.unmount();host.remove();}
});

it('战中关闭用药会同步改变预览和实际命令，取胜后的对话引用本场记录',async()=>{
 const {conclavePlayer}=await import('../tools/conclave-checkpoint');
 const p=conclavePlayer();p.arrive();const s=shallowRef(p.state),host=document.createElement('div');let serial=0;
 const app=createApp({render:()=>h(Panel,{game:s.value,busy:false,onAct:(intent:Intent)=>{s.value=dispatch(s.value,{...intent,id:`conserve-ui-${++serial}`});}})});app.mount(host);
 try{
  await clickSceneAction(host,'登台争取');
  const herbs=s.value.herbs;
  const checkbox=host.querySelector<HTMLInputElement>('.battle-medicine input')!;checkbox.checked=false;checkbox.dispatchEvent(new Event('change',{bubbles:true}));await nextTick();
  expect(checkbox.checked).toBe(false);
  const guard=host.querySelector('[data-combat-command="guard"]')!;
  expect(guard.textContent).not.toContain('伤害');
  expect(guard.textContent).not.toContain('耗草');
  for(const label of ['辨影','反击','守势','反击','守势'])await clickSceneAction(host,label+' · 伤害');
  expect(s.value.herbs).toBe(herbs);expect(s.value.conclave.wins).toBe(1);
  expect(s.value.conclave.victories[0]?.herbs).toBe(0);
  await skipFinishingStrike(host);
  host.querySelector<HTMLButtonElement>('[data-hotspot=gu]')!.click();await nextTick();
  expect(host.textContent).toContain('走背潮石道时起始气势再 +4');
 }finally{app.unmount();host.remove();}
});

it('归潮阵前不展示会谷大比会册，宝物与路线采用实际金丹单位', async () => {
  const s=shallowRef(conclaveCheckpoint());
  s.value.conclave.location='court';s.value.conclave.introduced=true;s.value.conclave.wins=2;
  s.value.conclave.victories=[{kind:'contest',index:0,turns:3,moves:{guard:2,strike:1,discern:0},herbs:0}];
  const host=document.createElement('div');const app=createApp({render:()=>h(Panel,{game:s.value,busy:false})});app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="ye"]')!.click();await nextTick();
    expect(host.textContent).toContain('起始气势再 +400');
    expect(host.textContent).toContain('气势 +2000');
    expect(host.textContent).toContain('入境胜绩 2/2');
    expect(host.querySelector('.preparation-tradeoffs')?.hasAttribute('open')).toBe(false);
    s.value={...s.value,conclave:{...s.value.conclave,location:'vault',route:'shelter',supplies:true}};await nextTick();
    host.querySelector<HTMLButtonElement>('[data-hotspot="arena"]')!.click();await nextTick();
    expect(host.textContent).toContain('迎战抱珠蜃母');
    expect(host.querySelector('[aria-label="诸宗大比会册"]')).toBeNull();
  } finally {app.unmount();}
});

it("从斗法台回访程砚舟，指出阵钉后当面接话，散会后不再出现", async () => {
  const checkpoint = conclaveCheckpoint();
  const meeting = conclaveEdition(checkpoint, 1)!;
  const month = meeting.openAt + 3;
  checkpoint.age += month - checkpoint.month;
  checkpoint.month = month;
  checkpoint.outerSea.reminded = true;
  checkpoint.conclave.location = "court";
  checkpoint.conclave.introduced = true;
  checkpoint.conclave.wins = 2;
  checkpoint.conclave.tournament = { edition: 1, wins: 3, result: "champion", championEdition: 1 };
  const game = shallowRef(migrateSave(JSON.parse(JSON.stringify(checkpoint))));
  const issued: Intent[] = [];
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(Panel, { game: game.value, busy: false, onAct: (intent: Intent) => issued.push(intent) }) });
  app.mount(host);
  const click = async (root: ParentNode, label: string) => {
    const button = [...root.querySelectorAll("button")].find(b => b.textContent?.includes(label));
    expect(button, label).toBeDefined();
    button!.click();
    await nextTick();
  };
  try {
    const winner = host.querySelector<HTMLButtonElement>('button[data-hotspot="post-match"]');
    expect(winner?.querySelector('img')?.getAttribute('alt')).toContain('程砚舟');
    winner!.click(); await nextTick();
    const conversation = document.querySelector('[aria-label="诸宗大比 · 赛后相谈"]')!;
    const spoken = () => conversation.querySelector(".spoken-accessible")!.textContent;
    expect(spoken()).toContain("阵钉还在");
    await click(conversation, "循场边的脚印，指出阵钉的位置");
    expect(spoken()).toContain("原处留个墨点");
    await click(conversation, "拱手回礼");
    expect(spoken()).toContain("这枚阵钉该往里挪多少");
    await click(conversation, "回到现场");
    expect(document.body.contains(conversation)).toBe(false);
    expect(game.value).toEqual(checkpoint);
    expect(issued).toEqual([]);
    game.value = { ...game.value, month: meeting.closeAt };
    await nextTick();
    expect(host.querySelector('[data-hotspot="post-match"]')).toBeNull();
    expect(host.textContent).not.toContain("走到台边，与程砚舟相谈");
  } finally {
    app.unmount();
    host.remove();
  }
});
