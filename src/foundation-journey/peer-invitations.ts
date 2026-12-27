import type { State } from "../world";
import type { Move } from "../combat";
import { adultAgeMonths } from "../hero-age";
import { activityInterruption, sceneOwner } from "../scene-activity";
import { withinPeerYears } from "../arena/peer-dates";
import { companionPresent } from "../friend-journey/presence";
import { intentDuel } from "../proof-chronicle/intent-duel";

import {peerFacts} from "./peer-facts";
const patterns = {
  peiStone:[["guard","剑气贴地奔来，石屑打在靴面。"],["guard","第一道未尽，第二道已压上肩头。"],["strike","他剑尖回收，胸前空了一瞬。"]],
  suStone:[["discern","两道水影交错，只有一道在逆流。"],["strike","尺绳松了，绳结还没有收回。"],["guard","水势倒卷，双浪齐至。"],["discern","绳梢分作两点，水下另有一道暗影。"],["strike","两端同时绷紧，中间再没有遮掩。"]],
  heStone:[["guard","剑从肩头直压下来。"],["discern","剑锋未动，砖上却多了一重影子。"],["guard","他换到左手，重剑扫向腰际。"],["strike","回锋稍滞，肘下露了一线。"],["strike","剑势已老，他还在用力回拖。"]],
  yeStone:[["discern","七星齐明，却只有一枚钉没影子。"],["guard","阵钉齐落，封死左右。"],["strike","两枚钉之间，灵线断开了。"],["discern","阵心一分为二，听辨风向。"],["strike","阵眼悬空，正好一击。"]],
} as const;
export type Peer = keyof typeof patterns;
export type PeerAction = {kind:"peer";choice: Peer;moves:Move[]} | {kind:"laurel";choice:"peerWard"|"peerHerbs"};
type Letter = {choice:Peer; name:string; image:string; line:string};
export const peerWon = (s: State, key:keyof typeof peerFacts) => s.proofChronicle?.entries.some(e=>e.fact===key);
export function peerLetters(s:State): Letter[] {
  const q=s.foundationJourney, pact=s.secretPact;
  if (s.version<157 || s.social.gender!=="male" || s.realm!==1 || s.age<adultAgeMonths ||
      s.status!=="alive" || s.pending || s.social.scene || q.location!=="home" || q.duel ||
      s.ascension || s.shortLoops.work || pact.site!=="away" || sceneOwner(s) || activityInterruption(s)) return [];
  const list:Letter[]=[{choice:"peiStone",name:"裴逐风", image:"/art/characters/peizhufeng.webp",
    line:withinPeerYears(s) && s.social.arena.wins>=2 ? "裴逐风寄来的剑帖上只有一句话。「说好了换我来。试试这第三剑！」"
      : "试剑石上留着裴逐风炼气时的三剑。你将手掌贴上石面，那一抹寒光迎面而来。"}];
  if (q.heroine.meeting!=="none" && q.ferry>=4 && companionPresent(s) && q.cliff?.end!=="silence")
    list.push({choice:"suStone",name:"苏婉宁",image:"/art/companionship/shentinglan-travel.webp",
      line:q.bond==="covenant" ? "「输的人回去煮茶。先说好，台上不许让着我。」" : "「水下那两道影子，道友在岸上也分得清么？」"});
  if (pact.trial==="complete") {
    list.push({choice:"yeStone",name:"叶照",image:"/art/secret-pact/ye-zhao-field-v1.webp",
      line:"「先前我在照玄落钉，道友站在阵里。今日换你来破。」"});
    if (pact.outcome!=="left" && pact.outcome!=="retreated")
      list.push({choice:"heStone",name:"贺崇",image:"/art/secret-pact/he-chong-combat.webp",
        line:pact.outcome==="yield" ? "「简是你让的。这一场，我要你全力出手。」"
        : pact.aggressor==="player" ? "「照玄那天，我还没拔剑。今日可看仔细了。」"
        : pact.aggressor==="rival" ? "「你若还记着那一剑，今日便还给我。」" : "「你那招我琢磨出破法了。再来！」"});
  }
  return list;
}
export function peerExchange(s:State, key:Peer, moves:readonly Move[]) {
  if(!Object.hasOwn(patterns,key)) return;
  // A five-turn bout must be winnable without consuming herbs, even with a defensive main art.
  const hp = key === "peiStone" ? 64 : key === "heStone" ? 140 : 132;
  return intentDuel(s, moves, patterns[key], hp, key === "peiStone" ? 12 : 24);
}
export function earnedLaurel(s:State) {
  return s.foundationJourney.board.wins.length===5 && !peerWon(s,"peerWard") && !peerWon(s,"peerHerbs") &&
    (["heStone","suStone","yeStone"] as const).some(key=>peerWon(s,key));
}
export function peerError(s:State,a:PeerAction) {
  const letters=peerLetters(s);
  if (!letters.length) return "年满十八，筑基后回听松试剑台赴约";
  if (a.kind==="laurel") return earnedLaurel(s) && (a.choice==="peerWard" || a.choice==="peerHerbs") ? "" : "夺魁并胜过一位筑基道友后，方可择礼一次";
  return !peerWon(s,a.choice) && letters.some(l=>l.choice===a.choice) && peerExchange(s,a.choice,a.moves)?.outcome==="win" ? "" : "须亲手破招，胜帖只记一回";
}
export function peerAward(s:State,a:PeerAction) {
  if (a.kind==="laurel") {
    if(a.choice==="peerWard"){s.workshop.ward++;s.stones+=16;}
    else s.herbs+=10;
  }
  const q=s.foundationJourney;
  q.board.last=q.last=peerFacts[a.choice][1].replace("{name}","你")+(a.kind==="peer"?"胜帖已挂上榜侧。":a.choice==="peerWard"?"护脉丹 +1，灵石 +16。":"灵草 +10。");
  s.log.unshift({month:s.month,kind:"story",text:q.last});
  s.log=s.log.slice(0,180);
}
