// @vitest-environment happy-dom
import {afterEach,expect,it,vi} from 'vitest';
import {createApp,h,nextTick,type App} from 'vue';
import {createCultivator} from '../tools/cultivator-fixture';
import SavePanel from '../src/SavePanel.vue';
const slots=vi.hoisted(()=>({rows:[] as any[]}));
vi.mock('../src/save-slots',()=>({listSlots:async()=>slots.rows,readSlot:vi.fn(),writeSlot:vi.fn()}));
let app:App;
afterEach(()=>{app?.unmount();document.body.innerHTML='';});
it('存档分别展示筑基、金丹和元婴，避免高境界被标成筑基',async()=>{
 slots.rows=[1,2,3].map((realm)=>{
  const state=createCultivator('行远','wood',87);state.realm=realm as 1|2|3;
  return {id:`manual-${realm}`,slot:{state,savedAt:0}};
 });
 app=createApp({render:()=>h(SavePanel,{game:null,busy:false})});
 app.mount(document.body.appendChild(document.createElement('div')));
 await nextTick();await nextTick();
 const cards=[...document.querySelectorAll('.save-card')];
 expect(cards[0]?.textContent).toContain('筑基');
 expect(cards[1]?.textContent).toContain('金丹');
 expect(cards[2]?.textContent).toContain('元婴');
});
