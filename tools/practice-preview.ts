import { createApp, h, ref } from 'vue';
import PracticeStage from '../src/PracticeStage.vue';
import { practiceScenes } from '../src/presentation/practice-scene';
import type { Activity } from '../src/core';
import '../src/style.css';
import '../src/immersive.css';
const activity = ref<Activity>('work'), serial = ref(0), playing = ref(true), realm = ref(0);
createApp({ render: () => h('main', { class: 'immersive-shell cultivation-exploring', style: 'position:fixed;inset:0' }, [
  h('nav', { style:'position:fixed;top:12px;left:20px;z-index:20;display:flex;gap:8px' }, [
    ...Object.entries(practiceScenes).map(([key, scene]) => h('button', { style:'color:#ead9ae;background:#17382b;padding:8px;border:1px solid #b69e6b', onClick: () => { activity.value = key as Activity; serial.value++; playing.value = true; } }, scene.name)),
    h('button', { style:'color:#ead9ae;background:#17382b;padding:8px;border:1px solid #b69e6b', onClick: () => { playing.value = !playing.value; } }, '暂停／继续'),
  ]),
  h('nav', { style:'position:fixed;top:62px;left:20px;z-index:20;display:flex;gap:8px' }, ['炼气','筑基','金丹','元婴'].map((name,index) => h('button', { style:'color:#ead9ae;background:#17382b;padding:8px;border:1px solid #b69e6b', onClick: () => { realm.value=index; serial.value++; playing.value=true; } },name))),
  h('section', { class: 'cultivation-room desktop-scene' }, [h(PracticeStage, { activity: activity.value, serial: serial.value, playing: playing.value, continuous:true, gender:'male', realm:realm.value, month:36, elapsedMonths:1 })]),
]) }).mount('#app');
