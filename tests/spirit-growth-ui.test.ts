// @vitest-environment happy-dom
import { afterEach, it, expect } from 'vitest';
import { createApp,h,shallowRef,nextTick,type App } from 'vue';

import { journeyCheckpoint } from '../tools/foundation-journey-checkpoint';
import SpiritSummary from '../src/spirit/SpiritSummary.vue';
let app:App;
afterEach(()=>{app?.unmount();document.body.innerHTML='';});

it('常驻神识面板独立显示属性与习得成果，折叠旧回执并按需显示有效神识', async () => {
 const game = shallowRef(journeyCheckpoint());
 game.value = {...game.value, sense:16, spirit:{...game.value.spirit, manual:'learned', last:'旧档中的分念诀研修记录'}};
 app = createApp({render:() => h(SpiritSummary, {game:game.value, busy:false})});
 app.mount(document.body.appendChild(document.createElement('div')));
 const summary = document.querySelector('.spirit-summary')!;
 const stats = () => Array.from(summary.querySelectorAll('dl > div')).slice(0, 3).map(item => item.textContent);
 expect(stats()).toEqual(['神识16 / 30', '御器容量9', '护神抗性1']);
 expect(summary.textContent).not.toContain('有效神识');
 expect(summary.textContent).not.toContain('凝婴额外心神');
 expect(summary.textContent).toContain('分念诀已习得');
 const history = [...summary.querySelectorAll('details')].find(item => item.textContent?.includes('旧档中的分念诀研修记录'));
 expect(history?.open).toBe(false);
 game.value = {...game.value, spirit:{...game.value.spirit, trauma:1}};
 await nextTick();
 expect(summary.textContent).toContain('有效神识13');
 expect(stats()).toEqual(['神识16 / 30', '御器容量9', '护神抗性1']);
 expect(summary.querySelector('button')?.textContent).toContain('调息');
});
