import { materialSolution, type MaterialPractice } from './material-practice';
import { combatTools } from "../equipment/effects";
import { techniqueCombatProfile } from "../techniques";
import { studyForms } from "../techniques/continuity";
import type { State } from '../world';
import type { TeachingTopic } from './state';
import type { SpiritPractice } from './spirit-practice';
export type TeachingMove = `method-${string}` | `ground-${string}` | `pill${string}` | 'confirm'|'herb'|'ease'|'force'|'join'|'split'|'anchor'|'chase'|'listen'|'close'|'settle'|'mix'|'separate'|'drink'|'vent'|'seal'|'screen'|'stack';
export type TeachingSource = 'seat' | 'public';
export interface TeachingPractice { topic: TeachingTopic; source:TeachingSource; step:0|1; errors:number; feedback:string; spirit?:SpiritPractice; material?:MaterialPractice }
export interface TeachingResult { topic:TeachingTopic; errors:number }
export const teachingSolution=(topic:TeachingTopic):TeachingMove[]=>topic==='spirit' ? ['anchor','listen','listen','confirm','anchor','listen','ease','listen','confirm'] : [...materialSolution(topic,0),...materialSolution(topic,1)];
export const teachingHandover = 2400;
export function teachingSpeaker(s: State, source: TeachingSource) {
  const atSeat = source === 'seat';
  const available = s.realm === 2 && (atSeat
    ? s.conclave.location === 'court' && s.conclave.introduced
    : s.outerSea.location === 'ferry' && s.conclave.location === 'away' && s.outerSea.met);
  const present = available && atSeat && s.month < teachingHandover;
  return {
    available,
    present,
    name: present ? '沈观微' : '当值传讲人',
    actor: present ? '/art/review-fixes/shen-guanwei-teaching-v1.webp' : '/art/review-fixes/duty-envoy.webp',
  };
}

export function teachingGreeting(s: State, source: TeachingSource, finished?: TeachingResult): string[] {
  const { present } = teachingSpeaker(s, source);
  const trial = s.goldenStory.practice;
  if (trial?.source === source && trial.step === 1 && !trial.errors) {
    const line = {
      method: "这回水从左面来。你瞧，两股水挤在哪儿了？",
      spirit: "先别忙着听。石心那点光还稳得住么？",
      pill: "且慢，盏边还有一缕。你凑近看看。",
      ground: "堤外的水也起来了。岸上可还有路？",
    }[trial.topic];
    return [present ? line : "这一页旁边，沈前辈还添了一句。" + line];
  }
  if (trial?.source === source) return present
    ? ['我在这儿。方才哪处没看清？']
    : ['道友的试具还在。原册就摊在这一页，慢慢来。'];
  if (finished) {
    const line = {
      method: finished.errors ? '方才那股回水可急得很。你再瞧，环上还有一圈水印。' : '听，玉环还在响。两股水接上了。' ,
      spirit: finished.errors ? '方才潮声盖过来时，你是从哪一声里听出回音的？' : '潮歇了。方才那两声回响，你都听见了。' ,
      pill: finished.errors ? '瓶口这回干净了。拿近些，照着光再看一眼。' : '先别盖上。瞧，青金两线，到了瓶底还分得清。' ,
      ground: finished.errors ? '再看那道水痕。若迟上半步，灵药阵眼就得挨这一下了。' : '灵药阵眼稳了。你给岸上留的那条路，涨潮时也走得通。' ,
    }[finished.topic];
    return [present ? line : '且慢，容我添一笔。' + line];
  }
  const returned = s.goldenStory.teachingSources.includes(source);
  if (present) return returned
    ? ['你又来了。坐吧。上回那法子回去试了，可还顺手？']
    : ['这边避风些。道友，坐。', '心里正琢磨着什么？慢慢说。'];
  return returned
    ? ['我把您上回写的批注夹在簿里了。今儿接着往下记，还是另起一页？']
    : ['道友，案边还有个空座。沈前辈那册讲录归我管，您想翻哪一页？我替您找。'];
}

export function teachingIntroduction(s: State, topic: TeachingTopic, source: TeachingSource, fieldProof = false) {
  const { present, name } = teachingSpeaker(s, source);
  if (fieldProof) return `你把与苏婉宁在侧堤量过的数摊在案上。${name}循着尺数运了一回灵流：“这段你走过了。方才换势时，可有哪里跟先前不一样？”`;
  const setup = present ? '沈观微听完你的疑处，将一缕灵光引到石案上。' : '当值传讲人展开沈观微留下的论法实录，照着旧录点亮石案。';
  const show = {
    method: s.goldenStory.oldRecord ? '你将亲手核过的退潮旧录摊开，指给他看觉得滞涩的那一段。' : '你沿常用的功法行气，将觉得滞涩的地方指给他看。',
    spirit: s.conclave.depth === 2 ? '你说起归潮深处那阵潮压，还有神念散开的那一瞬。' : '你说起屏息凝神时，身外的潮声如何忽远忽近。',
    pill: s.conclave.depth === 2 ? '你把归潮所得灵髓的药性写在纸上，瓶口仍封着。' : '你把辨过的药性逐条写在纸上，留出一行还没看明白的药息。',
    ground: '你在案上画出灵流折回的地方，圈出关门之后还能走的退路。',
  }[topic];
  return show + setup + (present
    ? '“我瞧见了。你再做一遍，我在旁边看。”'
    : '“巧了，沈前辈也在这里画过一个圈！我把册子摊开，咱们一处处对着看。”');
}

// A demonstration replaces only the introductory exercise. Travel, teacher
// availability, fee and the second, changing exercise stay with the same ask.
export function teachingProof(s: State, topic: TeachingTopic) {
  switch (topic) {
    case "method": {
      const t = s.tideStudy;
      if (!t || t.form !== s.journey.main || !techniqueCombatProfile(s).mainActive ||
          t.lessons.filter(k => k === "insight").length < 2) return;
      const [, act, name] = studyForms[t.form];
      return { name, act: act + "石案上两股灵流一前一后，忽然在左脉撞到一处。" };
    }
    case "spirit":
      if (s.spirit.manual === "learned" && s.sense >= 18)
        return { name: "分念诀", act: "你分出两缕神念，石案两侧同时响了一声。案底随即涌起一股横潮。" };
      return;
    case "ground":
      if (combatTools(s).includes("tideSeal"))
        return { name: "镇潮印", act: "印底一沉，内圈的水纹平了。外圈却漫过了堤岸，淹住半条退路。" };
      return;
    case "pill":
      if (s.journey.support === "herb" || s.goldenStory.rubbings.includes("retain"))
        return { name: s.journey.support === "herb" ? "辨草录" : "药息拓本", act: "你从药气里拈出一丝浮毒。第二盏才揭盖，盏底那缕青烟便要随热气一同散去。" };
  }
}
