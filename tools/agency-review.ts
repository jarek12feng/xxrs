import { eventChoiceCheckpoint } from './event-choice-checkpoint';
import ready from '../docs/promotion-save-play-20261116/foundation-ready.json';
import { auctionFixture } from './auction-checkpoint';
import { commissionCheckpoint } from '../docs/feedback-commission-review-20261118/checkpoint';
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from '../src/App.vue';
import { migrateSave } from '../src/core';
import { save } from '../src/save';
import valley from '../docs/agency-review-20261118/valley-start.json';
import foundation from '../docs/agency-review-20261118/foundation-start.json';
import application from '../docs/agency-review-20261118/application-start.json';
import condensation from '../docs/agency-review-20261118/independent-ui-final.json';
import lizhao from '../docs/lizhao-continuation-20261113/normal-save-month2302.json';
import nascent from '../docs/promotion-save-play-20261116/nascent-ready.json';
import emerged from '../docs/promotion-save-play-20261116/nascent.json';
import '../src/style.css';
import '../src/scene.css';
import '../src/immersive.css';
import '../src/readability.css';
import '../src/start-screen.css';
if(location.hostname === '127.0.0.1' && location.port === '5287') {
  const nav=document.querySelector('#review-controls')!;
  nav.setAttribute('style','position:fixed;top:0;left:35%;z-index:99999;display:flex;flex-wrap:wrap;max-width:64%;gap:6px;background:#102720;padding:4px;font-size:12px');
  for(const [name,state] of [['渡口相谈',eventChoiceCheckpoint()],['筑基叩关',ready],['拍卖试用',auctionFixture('market',12)],['辨泉起点',valley],['无救援归流起点',foundation],['原主修试法',application],['凝丹面板',condensation],['离照',lizhao],['凝婴',nascent],['元婴出关',emerged]] as const) {
    const button=document.createElement('button');button.textContent=`隔离验收：${name}`;
    button.onclick=async()=>{await save(migrateSave(state));location.reload();};nav.append(button);
  }
  for (const [name, mode] of [['坊市短差','market'],['宗门委托','sect']] as const) {
    const button=document.createElement('button');button.textContent=`隔离验收：${name}`;button.onclick=async()=>{await save(commissionCheckpoint(mode));location.reload();};nav.append(button);
  }
  createApp(App).use(createPinia()).mount('#app');
} else document.querySelector('#app')!.textContent='仅限127.0.0.1:5287隔离验收，不接触正式存档。';
