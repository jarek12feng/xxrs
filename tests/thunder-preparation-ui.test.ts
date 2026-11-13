// @vitest-environment happy-dom
import { createApp, h, nextTick } from 'vue';
import { expect, it } from 'vitest';
import NascentPanel from '../src/nascent-soul/NascentPanel.vue';
import { lizhaoFixture } from '../tools/lizhao-fixture';
it('雷前问法能进入既有器谱，查看不自动发宝或改变存档，器室主角使用实际图像', async () => {
  const s = lizhaoFixture();
  s.nascentSoul.thunder.discovered = true;
  const before = JSON.stringify(s);
  const host = document.createElement('div');
  document.body.append(host);
  const app = createApp({render:()=>h(NascentPanel,{game:s,busy:false})});
  app.mount(host);
  const click = async (label:string) => {
    const b = [...host.querySelectorAll('button')].find(b=>b.textContent?.includes(label));
    expect(b,label).toBeTruthy(); b!.click(); await nextTick();
  };
  try {
    await click('元婴玉简与试雷台');
    expect(host.textContent).toContain('雷前问法');
    expect(host.textContent).toContain('离照器室');
    await click('请看旧器谱与温养台');
    expect(host.textContent).toContain('翻阅旧器谱');
    const hero = host.querySelector<HTMLImageElement>('.artifact-hero')!;
    expect(hero.getAttribute('src')).toBe('/art/hero-v2/golden-idle.webp');
    expect(hero.style.transform).toBe('scaleX(-1)');
    expect(JSON.stringify(s)).toBe(before);
  } finally {app.unmount();host.remove();}
});

it('叩关面板在结婴后不再显示行功准备与三段征象', async () => {
  const { shallowRef } = await import('vue');
  const state = shallowRef(lizhaoFixture());
  const host = document.createElement('div'); document.body.append(host);
  const app = createApp({render:()=>h(NascentPanel,{game:state.value,busy:false})});
  app.mount(host);
  try {
    const chamber = [...host.querySelectorAll('button')].find(b=>b.textContent?.includes('灵地与护持'))!;
    expect(chamber).toBeTruthy(); chamber.click(); await nextTick();
    expect(host.textContent).toContain('三段行功共用有限丹元');
    state.value = {...state.value, realm:3}; await nextTick();
    expect(host.textContent).not.toContain('三段行功共用有限丹元');
    expect(host.querySelector('.channeling-forecast')).toBeNull();
  } finally {app.unmount();host.remove();}
});
