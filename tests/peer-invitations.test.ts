import { expect, it } from "vitest";
import { dispatch, migrateSave, validState } from "../src/core";
import { journeyCheckpoint, journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { challenges, rankIds } from "../src/foundation-journey/content";
import { peerExchange, peerLetters } from "../src/foundation-journey/peer-invitations";
import type {Move} from "../src/combat";
import {hasFact} from "../src/proof-chronicle/rules";
import {cliffHeart} from "../src/foundation-journey/tide-cliff/heart";

it("试剑石只收实际打赢的一局，不能伪报出招或重复领奖",()=>{
  const s=journeyCheckpoint();
  expect(peerLetters(s).map(p=>p.choice)).toContain("peiStone");
  const moves:Move[]=[];
  const post=()=>({type:"proofChronicle",action:{kind:"peer",choice:"peiStone",moves},id:"peer"} as const);
  expect(dispatch(s,post())).toBe(s);
  for(let i=0;i<5;i++){
    const tell=peerExchange(s,"peiStone",moves)!.tell;
    if(!tell || peerExchange(s,"peiStone",moves)!.outcome==="win") break;
    moves.push(tell);
  }
  expect(peerExchange(s,"peiStone",moves)?.outcome).toBe("win");
  const n=dispatch(s,post());
  expect(hasFact(n,"peiStone")).toBe(true);
  expect(validState(n)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(n)))).toEqual(n);
  expect(()=>migrateSave({...n,version:156})).toThrow();
  expect(dispatch(n,{...post(),id:"dup"})).toBe(n);
  expect(dispatch(s,{...post(),action:{...post().action,choice:"heStone"}})).toBe(s);
  moves.push("discern");
  expect(dispatch(s,post())).toBe(s);
  expect(n.month).toBe(s.month);
  expect(n.herbs).toBe(s.herbs);
});

it("争峰有实绩才可在凝丹第二段借道心平复紊乱",()=>{
  const foundation = journeyCheckpoint();
  foundation.proofChronicle = { entries: [{ fact: "foundation", realm: 1, month: foundation.month }] };
  const s=dispatch(foundation,{type:"proofChronicle",action:{kind:"vow",choice:"summit"},id:"vow"});
  const rite={...s,ascension:{realm:1 as const,step:1,strain:2,history:[]}};
  expect(cliffHeart(rite)).toEqual([]);
  rite.foundationJourney.board.wins=["rank1","rank2","rank3"];
  expect(cliffHeart(rite)[0]).toMatchObject({strain:-2,herbs:0});
});

it.each(["spring", "blade", "breath"] as const)("%s 夺魁后回山，不用灵草也能应完三封同境战帖，择礼不能重领", main => {
  const player = journeyPlayer(journeyCheckpoint("male", true, "wood", main));
  player.fight("culmination");
  for (const id of rankIds) {
    player.cultivate(challenges[id].cultivation);
    player.fight(id);
  }
  player.act({kind:"travel", destination:"home"});
  const start = player.state;
  const ward = {type:"proofChronicle",action:{kind:"laurel",choice:"peerWard"},id:"ward"} as const;
  const herbs = {type:"proofChronicle",action:{kind:"laurel",choice:"peerHerbs"},id:"herbs"} as const;
  expect(dispatch(start, ward)).toBe(start);
  const opponents = peerLetters(start).filter(letter => letter.choice !== "peiStone");
  expect(opponents).toHaveLength(3);
  let game = start;
  for (const {choice} of opponents) {
    const moves: Move[] = [];
    while (moves.length < 5) {
      const turn = peerExchange(game,choice,moves)!;
      if (turn.outcome !== "ongoing") break;
      moves.push(turn.tell!);
    }
    expect(peerExchange(game,choice,moves)?.outcome, choice).toBe("win");
    game = dispatch(game, {type:"proofChronicle",action:{kind:"peer",choice,moves},id:choice});
    expect(hasFact(game, choice)).toBe(true);
    expect(validState(game)).toBe(true);
  }
  expect(game.month).toBe(start.month);
  expect(game.herbs).toBe(start.herbs);
  const first = dispatch(game,ward);
  const other = dispatch(game,herbs);
  expect(first.workshop.ward).toBe(game.workshop.ward + 1);
  expect(first.stones).toBe(game.stones + 16);
  expect(other.herbs).toBe(game.herbs + 10);
  expect(dispatch(first,herbs)).toBe(first);
  expect(dispatch(other,ward)).toBe(other);
  for (const result of [first,other]) expect(migrateSave(JSON.parse(JSON.stringify(result)))).toEqual(result);
}, 60000);
