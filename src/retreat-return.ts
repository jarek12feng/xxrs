import type { State } from "./world";
import type { Letter } from "./correspondence/state";
import { deliveredLetters } from "./correspondence/digest";
import { letterTrace } from "./presentation/retreat/news";
import { retreatLetter } from "./presentation/retreat/timeline";

// Separate prose channels keep the selection stable without consuming gameplay RNG.
function pick(lines: readonly string[], seed: number, month: number, channel: number): string {
  let hash = (seed ^ Math.imul(month, 0x9e3779b1) ^ channel) >>> 0;
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return lines[((hash ^ (hash >>> 16)) >>> 0) % lines.length]!;
}
const seasonalReturns = [
  [
    "推开窗，檐下新叶透着浅绿，山风仍带凉意。你伸手接住一缕天光，才觉春日已至。",
    "收功时，远处传来几声鸟鸣。草木的清气随风入室，与你入定前已不相同。",
    "你理好衣袖起身，窗外正是一片新绿。经脉里的灵息渐缓，耳边的春声渐渐清晰。",
    "一阵细雨落在檐头。你静听片刻，才起身开门；雨后的山色，竟比记忆里更鲜明。",
  ],
  [
    "窗外蝉声正密，石阶被日头晒暖。你从静定中睁眼，先感到衣领间掠过的一阵风。",
    "日光从窗边移到膝前。你缓缓舒开手掌，才发现外头已是草木深浓的时节。",
    "收功后，暑气随着风涌进来。你在门边站了一会儿，让呼吸重新跟上山间的声响。",
    "远山笼着淡淡热雾。闭目时不觉昼夜，睁眼后，连树荫里的蝉声也显得热闹。",
  ],
  [
    "松影落过阶前，风里已有秋凉。你拢了拢衣袖，望着天边高而淡的云。",
    "一片枯叶擦过窗沿。你循声抬头，才发现山色已从浓绿转作深浅相间的金黄。",
    "收功时，窗外的天光澄澈得近乎陌生。秋风拂过额角，带走了最后一点入定后的恍惚。",
    "你推门而出，脚边一枚落叶被风卷走。山间没有谁催促，时节却早已向前走了。",
  ],
  [
    "窗纸映着淡淡天光，檐下风声比往常更清。你吐出一口浊气，慢慢将双手收回袖中。",
    "冷风钻过门隙，衣角轻轻一动。你睁开眼，才听清外头空而远的风声。",
    "冬日的光落在掌心，浅淡而清冷。你静坐片刻，待周身灵息平复，才起身整衣。",
    "推开门，寒意迎面而来。远山的轮廓格外分明，你把衣襟拢好，让目光越过眼前的山路。",
  ],
] as const;
const durationReturns = [
  [
    "一轮寒暑留在了周天之间。你活动了一下指节，将入关时的心绪慢慢拾回。",
    "这一坐，已不止数月。起身时衣袍垂落，你才重新觉出身外的轻重。",
    "你在心里将这些日子的行功重新过了一遍，随后松开眉间，望向门外。",
    "入关时还盘算着出门后的琐事，如今想来，倒不必急在这一刻。先站稳，再看看山外。",
  ],
  [
    "数年光阴，入定时不觉其长。待到起身，才觉得当年的纷扰已隔着一层山岚。",
    "几番寒暑都留在了这一场行功里。出门前，你先停下脚步，辨一辨如今的时节。",
    "你记得入关时最后看过的那片天色。如今再望出去，似曾相识，却已相隔数年。",
    "收功容易，从长久的寂静里走出来，却要多用片刻。你没有急着动身，先听了一会儿风。",
  ],
  [
    "漫长岁月收在一呼一吸之间。你低头看了看自己的双手，又望向门外，久久没有说话。",
    "入关那日的事仍记得分明。如今再想起来，却像是隔着很远的山路。",
    "入关时窗前的幼松如今已高过檐角。你站在门边看了一会儿，才抬脚往外走。",
    "多年不觉长，睁眼方知远。你整好衣襟，将心神从内景收回，重新交给眼前的天地。",
  ],
] as const;

/** Transient return impressions from actual elapsed time and saved work, never new world events. */
export function retreatReturn(before: State, after: State, arrived?: Letter[]): string[] {
  if (
    after.month - before.month < 12 ||
    after.status !== "alive" ||
    after.pending ||
    after.social.scene ||
    before.realm !== after.realm
  )
    return [];
  const elapsed = after.month - before.month;
  const season = Math.floor((after.month % 12) / 3);
  const duration = elapsed >= 120 ? 2 : elapsed >= 36 ? 1 : 0;
  const letter = retreatLetter(arrived ?? deliveredLetters(before, after), after.month);
  const news = letter && letterTrace(letter.id);
  const notes = [
    `${pick(seasonalReturns[season]!, before.seed, after.month, 1)}${news ?? pick(durationReturns[duration]!, before.seed, after.month, 2)}`,
  ];
  if (after.realm !== 1) return notes;
  const q = after.foundationJourney;
  if (after.estateLife.packing && q.growth.routes.snow.processed)
    notes.push(
      "翻到药庄那页封药记录，旁边已记着寒髓晶的处理法。先前学来的手法，已成为自己的修行所得。",
    );
  else if (after.estateLife.packing)
    notes.push(
      "行囊里还留着药庄的封药记录。若去雪线取髓，分层隔寒的手法能省两份辅草，不必再从头求教。",
    );
  else if (
    after.estateLife.completed.escort > 0 &&
    after.month >= after.estateLife.availableAt.escort
  )
    notes.push(
      "翻看旧印谱，上一回的逆流已经平复。药庄已有下一批可接，也可带着记录去请教岑霁，不必只守着蒲团。",
    );
  else if (q.heroine.map !== "none")
    notes.push(
      "收拾行囊时，交接过的路图仍在。公开的干道与未落墨的住处，各有各的分寸。",
    );
  else if (q.ferry >= 4)
    notes.push(
      "行囊里的离渡路簿还在。药庄、雪线与古道各有可用的主材，出关后可以择一路亲自去看。",
    );
  return notes;
}
