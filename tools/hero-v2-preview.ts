import { createApp, h, ref, onMounted, onUnmounted } from 'vue';
import WalkingActor from '../src/scene2d/WalkingActor.vue';
import CharacterSprite from '../src/presentation/CharacterSprite.vue';
import ActionFeedback from '../src/ActionFeedback.vue';
import { heroArt, type Pose } from '../src/presentation/art';
import '../src/style.css';
const realm = ref(-1), serial = ref(0), show = ref(false);
const walking = ref(false), frame = ref(0), facing = ref(1);
const poses: [Pose,string][] = [['idle','站立'],['attack','出招'],['guard','守势'],['hurt','受击'],['settle','入定'],['meditate','行功'],['awaken','出关']];
createApp({setup(){let timer:number;onMounted(()=>{timer=window.setInterval(()=>{if(walking.value)frame.value=(frame.value+1)%8;},130);});onUnmounted(()=>clearInterval(timer));},render:()=>h('main',{style:'max-width:1280px;margin:auto;padding:24px'},[
 h('h1','主角四境造型 · 隔离验收'), h('p','仅展示素材与表现，不读写游戏存档。'),
 h('nav',[h('button',{onClick:()=>{realm.value=-1;walking.value=false;}},'四境对照'),...['炼气','筑基','金丹','元婴'].map((name,i)=>h('button',{onClick:()=>{realm.value=i;walking.value=false;serial.value++;}},name)),h('button',{onClick:()=>{serial.value++;show.value=true;}},'播放闭关'),h('button',{onClick:()=>{walking.value=!walking.value;realm.value=Math.max(0,realm.value);}},'查看行走'),h('button',{onClick:()=>facing.value*=-1},'转向')]),
 walking.value ? h('div',{style:'position:relative;height:430px;background:#1a2c30;border:1px solid #8a997255'},h(WalkingActor,{character:heroArt('male',realm.value),label:'主角行走',position:{x:50,y:90},moving:true,frame:frame.value,facing:facing.value})) : realm.value < 0 ? h('div',{style:'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px'},['炼气 · 素青','筑基 · 青白纹饰','金丹 · 玉青银云','元婴 · 月白黛蓝'].map((name,i)=>h('section',{style:'background:#1a2c30;padding:12px;border:1px solid #8a997255'},[h('h3',name),h('div',{style:'height:430px'},h(CharacterSprite,{character:heroArt('male',i),pose:'idle',label:name}))]))) : h('div',{style:'display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:12px'},poses.map(([pose,name])=>h('section',{style:'background:#1a2c30;border:1px solid #8a997255;padding:8px'},[h('h3',name),h('div',{style:'height:290px'},h(CharacterSprite,{character:heroArt('male',realm.value),pose,label:name}))]))),
 show.value?h('div',{class:'feedback-layer'},h(ActionFeedback,{key:serial.value,expanded:true,onClose:()=>show.value=false,receipt:{title:'出关 · 灵息渐稳',ritual:null,tone:'success',months:60,changes:[],notes:['此处仅演示主角三段闭关姿态。'],cost:'',next:'收拾行装，再赴山外。',retreat:{startMonth:11,startAge:360,months:60,requestedMonths:60,gender:'male',realm:Math.max(0,realm.value)}}})):null,
])}).mount('#app');
