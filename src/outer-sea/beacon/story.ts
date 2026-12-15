import type { State } from "../../world";
import { reunionAvailable } from "../../golden-reunion";
import { discoveries, lampPartner } from "./case";
import { reliefReady, finishedMirror, fleetHerbs, mirrorSense, surgePower } from "./record";
import { combatUnit } from "../../combat";

export type Beat = [string, string];
export function scenes(s: State, gate: boolean, practice: boolean): Beat[] {
  const r = s.outerSea.lamp;
  const su = lampPartner(s) === "su";
  if (!r)
    return [
      [
        "古渡 · 药船",
        reliefReady(s)
          ? "新扎的双灯照到桩底。两点朱红，一处随波碎了又合，一处紧贴着木头。"
          : "药船刚过两桩，灯芯便暗了。船夫翻出一张湿回单。水面浮着两点朱红，浪一来，只有一处散开。",
      ],
    ];
  if (!r.heard)
    return [
      ["蜡封竹筒", "回单上还沾着朱泥。「洄灯驿收讫。值守，闻渡。」一只手从你肩后探来。"],
      ["闻苇", "总算有人肯捞了。前两张，他们都当是水鬼讨钱，扔了。"],
      ["闻苇", "灯是我遮的。灯一灭，水底的石阶才看得清。印是我盖的。闻渡……是我爹。渡册上说他弃舟逃了。"],
      ["闻苇", "顾师父教我撑船，教我认字。那本册子，他从来不许我碰。你敢跟我下去么？"],
    ];
  if (!r.seal || !r.rope) {
    const beats: Beat[] = [];
    if (!r.seal && !r.rope) {
      beats.push(
        ["洄灯驿", discoveries.hear],
        ["闻苇", "娘给爹缝袖子，总拿红线打七个结。她说水底下黑，摸着也认得。"],
      );
      if (su) beats.push(["苏婉宁", "我顺着你们的灯下来的。这里头还有道闸在走水。听，三响一回。"]);
    } else beats.push(r.seal ? ["印匣", discoveries.seal] : ["绳桩", discoveries.rope]);
    beats.push([
      "闻苇",
      r.seal
        ? "闸上那条索子……怎么会有一截红的？"
        : r.rope
          ? "这线是娘搓的。柜上还有爹的印匣。"
          : "我只动过柜上那方印。方才有人在里头拽绳子，我没敢再往前走。",
    ]);
    return beats;
  }
  if (!r.rescue) {
    if (!gate) {
      const beats: Beat[] = [
        ["印匣与绳桩", "你将缺角的朱印合上回单。闸绳第七结里缠着一根红线，线头一直垂到水下。"],
      ];
      if (!su && reunionAvailable(s) && ["none", "invited"].includes(s.goldenStory.reunion.stage))
        beats.push(["闻苇", "侧堤有你那位姓苏的故人的消息。若想请她一同探闸，趁现在还来得及。我也能下水。"]);
      beats.push(
        su
          ? ["苏婉宁", "我去闸下取断线。你握着活结，试试……一拽，闸就咬紧。等我敲满三下，水要往回走。"]
          : ["闻苇", "我下去看看。你摸这活结，往岸上一拽，闸就咬紧。底下敲满三响，水就往回走。"],
      );
      return beats;
    }
    return [
      [
        "闸下",
        su
          ? "闸板猛落。苏婉宁一把将闻苇推出水口，自己半边衣袖却被绞了进去。水已漫到她的下颌。"
          : "闸板猛落。闻苇一把将竹筒抛上岸，袖子却被卷进了闸缝。水已漫到她的下颌。",
      ],
      ["绳上的手", "笃。笃。第三声隔了好久才响。水下一只手翻了过来，掌心朝外。你手里那道死紧的结，忽然松了一瞬。"],
    ];
  }
  if (!r.evidence) {
    const lines: Beat[] = [["闸下", discoveries[r.rescue]]];
    if (r.partner === "su") {
      if (su)
        lines.push(
          [
            "苏婉宁",
            r.rescue === "slack"
              ? "我在底下敲第三下，手已经抬不起来了。你竟听见了。"
              : "你再往回拽一寸，往后我就只能用左手给你画图了。",
          ],
          ["苏婉宁", "手给我。……你也一直在抖啊。"],
        );
      else lines.push(["潮尺旁的留字", "「你的手要是还抖，记得拿热水浸一浸。婉宁。」"]);
    }
    lines.push(
      [
        "闻苇",
        r.rescue === "haul"
          ? "方才那一拽，闸就往下咬。爹的袖子也卡在这儿……谁在岸上拽过他？"
          : "这半截袖子，是爹的。有人从岸上收紧了绳子。",
      ],
      ["闻苇", "底联上的墨都泡没了。那面蚌镜照过来的时候，我瞧见纸上有个「顾」字。"],
    );
    return lines;
  }
  if (!r.hearing)
    return [
      ["蚌镜", discoveries.develop],
      ["洄灯驿 · 底联", "「六舟俱出。又令闻渡留闸，候顾家第七舟。掌渡顾沧遥亲押。」"],
      ["闻苇", "顾家的船……师父说，那夜他也在岸上等我爹。走，陪我去问他。"],
    ];
  if (!r.verdict)
    return [
      ["古渡 · 船工案前", discoveries[r.hearing]],
      [
        "顾沧遥",
        r.hearing === "question"
          ? "你把门掩上吧。阿苇，钥匙你拿着。闸那头，我听见你爹敲了三下。"
          : "都别走。阿苇，把底联举高些。让后头的船工也看得见。",
      ],
      ["顾沧遥", "第七条船上，是我妹妹。我怕回水卷走她的船，明知道他还在底下，还是收了绳。"],
      ["闻苇", "那后来呢？我娘在渡口跪了一夜，连抚恤的米都没领到。谁写的「弃舟」？"],
      ["顾沧遥", "我写的。宗里来查，我舍不得这方印。"],
      ["闻苇", "我头一回写自己的名字，还是你握着我的手教的。师父，你现在写。写我爹的名字。"],
      ["闻苇", "底联只有一张。你陪我去渡堂改册，还是先送给我娘？留给娘，册上就还写着弃舟。那六家，我一家都要去。"],
    ];
  if (practice)
    return [["古渡 · 潮桩", "你把活结套上腕骨。两声闷响后，潮头撞来。第三声落下，木桩背后翻起一线白沫。"]];
  const result: Beat[] = [];
  if (!r.mirror)
    result.push(
      ["闻家旧账", discoveries[r.verdict]],
      [
        "闻苇",
        r.hearing === "question"
          ? "明早让他来摇桨。这一次，我掌舵。"
          : "这条船，我自己撑。他要来，就让他走堤上那条路。",
      ],
      [
        "叶问苓",
        `蚌镜只够用一处。装上船灯，药船夜里多跑一趟，照旧价每份多带灵草${fleetHerbs}。磨成掌镜，深廊借对潮势时辨潮神识另加${mirrorSense}。都得等到下个月。`,
      ],
    );
  else if (!finishedMirror(s)) result.push(["蚌镜", discoveries[r.mirror]]);
  else
    result.push([
      "古渡",
      r.mirror === "glass"
        ? "掌镜映着水底细纹。借对退潮，深廊的落叶下会亮起一道白线。"
        : "夜里又来了一班药船。船夫把多带的灵草搁上秤盘。",
    ]);
  if (!r.learned && r.mirror) result.push(["潮桩", "岸边传来极轻的三响。你记起闸下那只翻转的手。"]);
  else if (r.learned && r.mirror) result.push(["回澜劲", powerText]);
  return result;
}

export const powerText = `离照分潮禁阵、药池守炉傀儡每战初次涌起黑沫时，以守势反震，额外造成 ${surgePower * combatUnit(2)} 点伤害。每战至多一次。`;
