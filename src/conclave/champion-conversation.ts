import type { State } from "../core";
import { rivalImage } from "../golden-scene/presentation";
import { characterArt, characterFlip, heroArt } from "../presentation/art";
import type { OccasionChoice } from "../presentation/occasion";
import { conclaveEdition } from "./calendar";
import { tournamentFoe } from "./tournament";

const exchanges: Record<string, {
  opening: string;
  exchange: Omit<OccasionChoice, "id">;
  respect: string;
  farewell: string;
}> = {
  顾沧遥: {
    opening: "哎，先别下台！方才换印的时候，你险些把我脚跟掀起来。来，搭住我的腕子，咱俩慢慢过一遍。",
    exchange: {
      label: "搭住顾沧遥的腕，看他换印",
      speech: "摸到了么？换到这里，肩先松了，脚底那股劲就接不上。等我把脚跟压实，你再推一次。",
    },
    respect: "哈哈，再拜下去天都黑了！改日来澄渊，咱们挑个涨潮的时候再试。",
    farewell: "好，我收一收料单就回堤上。赶得及的话，还能接他们最后一船石料。",
  },
  纪闻霜: {
    opening: "道友，剑上这层霜还没化。你站到斜光里，我把两道霜影再分给你看。",
    exchange: {
      label: "移到斜光里，辨两道霜影",
      speech: "顺着剑脊看，那道影先过砖缝。脚下有霜声的这一道，才随我的步子。听，我再踏一次。",
    },
    respect: "受教了。容我拭剑还礼。",
    farewell: "承你吉言。给师门的信我写了一半，今夜把会谷这一场也写进去。",
  },
  陆寒松: {
    opening: "等一等。方才两道霜影贴在一处，你是怎么认出剑尖的？",
    exchange: {
      label: "指给他看砖缝里的霜痕",
      speech: "原来如此。剑影虽分，寒气却只凝在一处。明日晨课，我再试试隔空凝霜。",
    },
    respect: "多谢指教。改日上雪岭，容我再讨一剑。",
    farewell: "后会有期。我得赶在山门落锁前，把这场剑谱带回去。",
  },
  程砚舟: {
    opening: "别动，阵钉还在。劳驾，就站在你那道脚印上。打那儿看，哪一处照不进灯火？",
    exchange: {
      label: "循场边的脚印，指出阵钉的位置",
      speech: "就是这枚？好，往里挪半寸，原处留个墨点。劳驾换到我这边，再看这盏灯能照到哪儿。",
    },
    respect: "哦，失礼了。我还在算这枚阵钉该往里挪多少呢。",
    farewell: "借你吉言。等我把钉位拓下来，回衡璇再起这座阵。",
  },
  叶问苓: {
    opening: "快，帮我把阵盘端平了！盘沿上还剩一滴水呢。趁它没干，咱俩拿潮图对一对。",
    exchange: {
      label: "扶住阵盘，与叶问苓对照潮图",
      speech: "盘先别斜。这滴水绕外缘，先碰的是背潮口。你按一下图角，我把盘沿的刻度抄到这儿。",
    },
    respect: "哎，小心袖子！我刚标了背潮口，墨还湿着呢。",
    farewell: "好，我把图收回图筒。船工等着这页刻度，下一阵潮前还来得及给他们看。",
  },
};

export function championConversation(s: State) {
  const edition = s.conclave.tournament?.championEdition;
  if (edition == null || s.status !== "alive" || s.pending || s.realm !== 2 || s.conclave.location !== "court" || s.conclave.duel) return null;
  const meeting = conclaveEdition(s, edition);
  if (!meeting || s.month < meeting.openAt || s.month >= meeting.closeAt) return null;
  const foe = tournamentFoe(s, edition, 2);
  const conversation = exchanges[foe.name];
  if (!conversation) return null;
  return {
    title: "诸宗大比 · 赛后相谈",
    background: "/art/conclave/court-empty-v1.webp",
    speaker: foe.name,
    partner: rivalImage(foe.name),
    hero: characterArt(heroArt(s)),
    heroFacing: characterFlip(heroArt(s), "idle", 1),
    opening: conversation.opening,
    choices: [
      { id: "respect", label: "拱手回礼，谢过切磋", speech: conversation.respect },
      { id: "reflect", ...conversation.exchange },
      { id: "farewell", label: "祝对方此行顺遂", speech: conversation.farewell },
    ] satisfies OccasionChoice[],
  };
}
