// @vitest-environment happy-dom
import { fightingThunder } from "./realm-fixtures";
import { createApp, h, nextTick, ref } from 'vue';
import { it, expect, vi, beforeEach, afterEach } from 'vitest';
import CombatBar from '../src/scene2d/combat/CombatBar.vue';
import { provideBattleTempo } from '../src/scene2d/combat/battle-tempo';
import { loadPlans } from '../src/scene2d/combat/auto-preferences';
import { recordBattleTurn } from '../src/scene2d/combat/battle-contribution';
import { rescueCheckpoint } from '../tools/early-combat-checkpoint';
import { migrateSave } from '../src/core';
const thunder = fightingThunder();

beforeEach(()=>{vi.useFakeTimers();localStorage.clear()});
afterEach(()=>vi.useRealTimers());
function mount(mortal = '') {
  const host=document.body.appendChild(document.createElement('div'));
  const turn=ref(4), herbs=ref(8), pauseReason=ref(''), unsafe=ref(false);
  const played:string[]=[];
  const app=createApp({setup(){
    provideBattleTempo();
    return ()=>h(CombatBar,{
      turn:turn.value,player:32,playerMax:60,enemy:60,enemyMax:60,enemyName:'守阵人',tell:'侧身',
      autoBattle:{key:'review',previous:'none',herbs:herbs.value,mortal,pauseReason:pauseReason.value},
      options:['strike','guard','discern','vialStream','qiWave'].map((id,i)=>({
        id,label:id,category:i>2?'art' as const:undefined,warning:unsafe.value?'致命':'',
        forecast:{damage:10-i,incoming:0,herbs:id==='vialStream'?1:0,healing:0},
      })),
      onMove:(id:string)=>{played.push(id);turn.value++;if(id==='vialStream')herbs.value--;if(played.length===8)pauseReason.value='请亲自选定阵眼';},
    });
  }});
  app.mount(host);
  const field=(label:string)=>host.querySelector<HTMLInputElement|HTMLSelectElement>('[aria-label="'+label+'"]')!;
  const click=async(label:string)=>{
    const b=[...host.querySelectorAll('button')].find(b=>b.textContent?.trim()===label);
    expect(b,label).toBeDefined();b!.click();await nextTick();
  };
  const select=async(label:string,value:string)=>{
    const el=field(label);expect(el,label).toBeTruthy();el.value=value;el.dispatchEvent(new Event('change'));await nextTick();
  };
  return {host,click,field,select,played,pauseReason,unsafe,herbs,close(){app.unmount();host.remove();}};
}

it('中途接管后，首招只出一次，第二至第四招循环，跳过也必须等新回合并停在分支',async()=>{
  const s=mount();
  try {
    await s.click('自动斗法');
    await s.click('添一招');
    for(const [number,id] of [['一','strike'],['二','guard'],['三','qiWave'],['四','discern']])await s.select('起手第'+number+'招',id);
    await s.select('循环起点','1');
    await s.click('手动斗法');
    await s.click('自动斗法');
    expect(s.field('循环起点').value).toBe('1');
    expect(s.field('起手第四招').value).toBe('discern');
    await s.click('开始斗法');
    await s.click('跳至结算');
    await vi.advanceTimersByTimeAsync(5000);
    expect(s.played).toEqual(['strike','guard','qiWave','discern','guard','qiWave','discern','guard']);
    expect(s.host.textContent).toContain('请亲自选定阵眼');
    expect(s.host.querySelector('.duel-plan.running')).toBeNull();
  } finally{s.close();}
});

it('循环接头也检查前置，耗草上限按整场累计，耗尽以后安全变招',async()=>{
  const s=mount();
  try {
    await s.click('自动斗法');
    await s.select('起手第一招','guard');
    await s.select('起手第二招','qiWave');
    await s.select('起手第三招','strike');
    await s.select('循环起点','1');
    expect(s.host.textContent).toMatch(/循环.*守势/);
    expect(s.host.querySelector<HTMLButtonElement>('.primary')!.disabled).toBe(true);
    await s.select('起手第二招','strike');
    await s.select('起手第三招','vialStream');
    await s.select('本场灵草上限','2');
    await s.click('开始斗法');
    await s.click('跳至结算');
    await vi.advanceTimersByTimeAsync(4000);
    expect(s.played.filter(id=>id==='vialStream')).toHaveLength(2);
    expect(s.herbs.value).toBe(6);
    expect(s.played).toHaveLength(8);
  } finally{s.close();}
});

it('生死战每次开打都要明确确认，换方案及遇险时收回确认，跳过不执行致命一合',async()=>{
  const s=mount('气势耗尽即陨落');
  try {
    await s.click('自动斗法');
    const risk=()=>s.field('知晓身陨风险') as HTMLInputElement;
    expect(risk().checked).toBe(false);
    await s.click('开始斗法');
    expect(s.played).toHaveLength(0);
    risk().click();await nextTick();
    await s.select('斗法方案','1');
    expect(risk().checked).toBe(false);
    risk().click();await nextTick();
    await s.click('开始斗法');
    await vi.advanceTimersByTimeAsync(205);
    expect(s.played).toHaveLength(1);
    s.unsafe.value=true;
    await s.click('跳至结算');
    await vi.advanceTimersByTimeAsync(5000);
    expect(s.played).toHaveLength(1);
    expect(risk().checked).toBe(false);
    expect(s.host.textContent).toContain('请手动应对');
    expect(localStorage.getItem('qingxuan.auto-combat.v2')).not.toMatch(/mortal|accepted|limit/);
  } finally{s.close();}
});

it('只在本场忽略缺招可正常开打，保留原有本机预案',async()=>{
  const old=JSON.stringify({active:0,slots:[{name:'灵钟',opening:['bellWard','','']}]});
  localStorage.setItem('qingxuan.auto-combat.v2',old);
  const s=mount();
  try {
    await s.click('自动斗法');
    expect(s.host.querySelector<HTMLButtonElement>('.primary')!.disabled).toBe(true);
    await s.click('本场临机应变');
    await s.click('开始斗法');
    await vi.advanceTimersByTimeAsync(225);
    expect(s.played).toEqual(['strike']);
    expect(localStorage.getItem('qingxuan.auto-combat.v2')).toBe(old);
  } finally{s.close();}
});

it('兼容三招旧预案，损坏的循环位置和超长招序不会导致无限计划',()=>{
  localStorage.setItem('qingxuan.auto-combat.v2',JSON.stringify({slots:[{opening:['guard','strike','']},{opening:Array(50).fill('discern'),repeatFrom:49}]}));
  const {slots}=loadPlans();
  expect(slots[0].repeatFrom).toBeNull();
  expect(slots[1].opening).toHaveLength(18);
  expect(slots[1].repeatFrom).toBeNull();
});

it('删除循环起点后不意外切换为另一种循环，最多可排十八招',async()=>{
  const s=mount();
  try {
    await s.click('自动斗法');
    await s.select('循环起点','2');
    await s.click('删末招');
    expect(loadPlans().slots[0].repeatFrom).toBeNull();
    for(let i=0;i<17;i++) await s.click('添一招');
    expect(s.host.querySelectorAll('.opening select')).toHaveLength(18);
    expect(loadPlans().slots[0].opening).toHaveLength(18);
  } finally{s.close();}
});

it('新接入的山祠与雷劫也按落地招式记录战后贡献，不把撤离算作出招',()=>{
  const s=rescueCheckpoint();
  const rescue=recordBattleTurn(undefined,s,{type:'adventure',action:'guard'},false);
  expect(rescue?.entries[0].name).toBe('稳住断门');
  expect(recordBattleTurn(rescue,s,{type:'adventure',action:'retreat'},false)).toBe(rescue);
  const battle=migrateSave(thunder);
  const t=recordBattleTurn(undefined,battle,{type:'nascentSoul',action:{kind:'thunderMove',move:'discern',useHerbs:true}},true);
  expect(t?.entries[0].name).toBe('辨势导雷');
  expect(t?.turns).toBe(1);
});
