import {createApp} from 'vue';
import {createPinia} from 'pinia';
import App from '../../src/App.vue';
import {save} from '../../src/save';
import {foundationSiteCheckpoint} from '../../tools/foundation-sites-checkpoint';
import {journeyPlayer} from '../../tools/foundation-journey-checkpoint';
import '../../src/style.css';import '../../src/scene.css';import '../../src/immersive.css';import '../../src/readability.css';
if(location.port!=='5239')throw new Error('Review port only');
const query=new URLSearchParams(location.search),battle=query.get('battle')||'deer',outcome=query.get('outcome')||'repair';
const key=`practice-${battle}-${outcome}-${query.get('run')||'1'}`;
if(!sessionStorage.getItem(key)){
 const p=journeyPlayer(foundationSiteCheckpoint('snow',true));
 p.cultivate(200);p.act({kind:'routePrepare',route:'snow',method:'service'});p.act({kind:'routeChoose',route:'snow',choice:'careful'});
 if(battle==='rescue'){
  p.act({kind:'sideResolve',side:'snow',outcome});p.act({kind:'revisit',side:'snow'});
  p.cultivate(280);p.fight('deer');
  while(p.state.herbs<6)p.send({type:'supplies'});
  p.act({kind:'routeProcess',route:'snow',method:'self'});p.act({kind:'travel',destination:'home'});
  p.act({kind:'mapPlan',plan:'public'});p.act({kind:'contact',contact:'letters'});p.act({kind:'depart'});
  p.cultivate(400);p.act({kind:'reunion'});p.act({kind:'expeditionPlan'});p.cultivate(420);
  p.act({kind:'travel',destination:'frontier'});p.act({kind:'report'});p.act({kind:'signal'});p.fight('frontier');p.act({kind:'mentor'});
 }
 await save(p.state);sessionStorage.setItem(key,'seeded');
}
createApp(App).use(createPinia()).mount('#app');
