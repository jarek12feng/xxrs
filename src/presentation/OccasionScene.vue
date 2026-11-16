<script setup lang="ts">
import {ref,onMounted,onBeforeUnmount,watch} from 'vue';
import type {OccasionChoice} from './occasion';
const props=defineProps<{title:string;background:string;speaker:string;opening:string;choices:OccasionChoice[];hero?:string;partner?:string;partnerFacing?:number;busy?:boolean}>();
const emit=defineEmits<{close:[]}>();
const speech=ref(props.opening),root=ref<HTMLElement>();
let previous:HTMLElement|null=null;
let backgroundElements:{element:HTMLElement;inert:boolean}[]=[];
watch(()=>props.opening,()=>speech.value=props.opening);
onMounted(()=>{previous=document.activeElement instanceof HTMLElement?document.activeElement:null;backgroundElements=[...document.body.children].filter((element):element is HTMLElement=>element instanceof HTMLElement && element!==root.value).map(element=>({element,inert:element.inert}));
backgroundElements.forEach(({element})=>{element.inert=true;});
root.value?.focus();window.addEventListener('keydown',keyboard,true);});
onBeforeUnmount(()=>{window.removeEventListener('keydown',keyboard,true);backgroundElements.forEach(({element,inert})=>{element.inert=inert;});if(previous?.isConnected)previous.focus();});
function keyboard(event:KeyboardEvent){
 if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();emit('close');return;}
 trap(event);
}
function trap(event:KeyboardEvent){
 if(event.key!=='Tab')return;
 const buttons=[...root.value!.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
 const first=buttons[0],last=buttons.at(-1);
 if(event.shiftKey && (document.activeElement===first||document.activeElement===root.value)){event.preventDefault();last?.focus();}
 else if(!event.shiftKey && (document.activeElement===last||document.activeElement===root.value)){event.preventDefault();first?.focus();}
}
</script>
<template>
<Teleport to="body">
<section ref="root" tabindex="-1" class="occasion-scene" role="dialog" aria-modal="true" :aria-label="title" :style="{backgroundImage:`url(${background})`}">
  <h2>{{title}}</h2>
  <img v-if="hero" class="occasion-hero" :src="hero" alt="你"/>
  <img v-if="partner" class="occasion-partner" :style="{transform:`scaleX(${partnerFacing ?? 1})`}" :src="partner" :alt="speaker"/>
  <div class="occasion-speech" aria-live="polite"><strong>{{speaker}}</strong><p>“{{speech}}”</p></div>
  <div class="occasion-options"><button v-for="choice in choices" :key="choice.id" :disabled="busy" @click="speech=choice.speech">{{choice.label}}</button><button @click="emit('close')">回到现场 · Esc</button></div>
</section>
</Teleport>
</template>
<style scoped>
.occasion-scene{position:fixed;inset:0;z-index:115;pointer-events:auto;background:#10221e center/cover;color:#f5e9cc;outline:none;isolation:isolate}
.occasion-scene:after{content:'';position:absolute;inset:0;background:linear-gradient(#06151455,transparent 30%,transparent 70%,#061514b0);z-index:-1;pointer-events:none}
h2{position:absolute;left:3%;top:3%;margin:0;font-size:clamp(20px,2vw,30px);text-shadow:0 2px 5px #000}
.occasion-speech{position:absolute;right:3%;top:3%;width:min(440px,37%);padding:14px 20px;border-left:2px solid #d0b57c;background:#10251eea;line-height:1.7}.occasion-speech strong{color:#ead49c}.occasion-speech p{margin:5px 0 0}
.occasion-options{position:absolute;bottom:3%;left:5%;right:5%;display:flex;justify-content:center;flex-wrap:wrap;gap:12px}.occasion-options button{padding:12px 18px;background:#132b25f0;border:1px solid #b8a57e;color:#f5e9cc;font:inherit;cursor:pointer}.occasion-options button:focus-visible{outline:3px solid #ffe1a0;outline-offset:3px}
.occasion-hero,.occasion-partner{position:absolute;bottom:19%;height:60%;width:26%;object-fit:contain}.occasion-hero{left:23%;transform:scaleX(-1)}.occasion-partner{left:52%}
@media(max-width:800px){.occasion-speech{top:10%;width:50%;font-size:14px}.occasion-options{gap:5px}.occasion-options button{padding:8px;font-size:13px}}
</style>
