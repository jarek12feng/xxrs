import type { State } from "../core";
import { rivalImages } from "../golden-scene/presentation";
import { characterArt, heroArt } from "../presentation/art";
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
    opening: "道友，且留一步。澄渊守堤，换印时手动，脚跟可不能动。搭一下我的腕，我慢着做一遍。",
    exchange: {
      label: "搭住顾沧遥的腕，看他换印",
      speech: "摸到了么？换到这里，肩先松了，脚底那股劲就接不上。等我把脚跟压实，你再推一次。",
    },
    respect: "这一礼我收了。下回你来澄渊的堤上，我在真潮里做给你看。",
    farewell: "好，我收一收料单就回堤上。赶得及的话，还能接他们最后一船石料。",
  },
  纪闻霜: {
    opening: "道友，剑上这层霜还没化。你站到斜光里，我把两道霜影再分给你看。",
    exchange: {
      label: "移到斜光里，辨两道霜影",
      speech: "顺着剑脊看，那道影先过砖缝。脚下有霜声的这一道，才随我的步子。听，我再踏一次。",
    },
    respect: "道友有礼。待我把剑上这点霜拭净，也还你一礼。",
    farewell: "承你吉言。给师门的信我写了一半，今夜把会谷这一场也写进去。",
  },
  程砚舟: {
    opening: "且别拂去脚印，阵钉还在。借你站过的那一边，指给我看看，哪里照不进灯火？",
    exchange: {
      label: "循场边的脚印，指出阵钉的位置",
      speech: "就是这枚？好，往里挪半寸，原处留个墨点。劳驾换到我这边，再看这盏灯能照到哪儿。",
    },
    respect: "道友客气。这枚阵钉我先不收，等台边的人走散，再量一次。",
    farewell: "借你吉言。等我把钉位拓下来，回衡璇再起这座阵。",
  },
  叶问苓: {
    opening: "来，替我扶一下阵盘。盘沿还有一滴水，潮图先摊平，我与你对一对。",
    exchange: {
      label: "扶住阵盘，与叶问苓对照潮图",
      speech: "盘先别斜。这滴水绕外缘，先碰的是背潮口。你按一下图角，我把盘沿的刻度抄到这儿。",
    },
    respect: "道友客气。图先别卷，背潮口的墨还湿着。",
    farewell: "好，我把图收回图筒。船工等着这页刻度，下一阵潮前还来得及给他们看。",
  },
};

export function championConversation(s: State) {
  const edition = s.conclave.tournament?.championEdition;
  if (edition == null || s.status !== "alive" || s.pending || s.realm !== 2 || s.conclave.location !== "court" || s.conclave.duel) return null;
  const meeting = conclaveEdition(s, edition);
  if (!meeting || s.month < meeting.openAt || s.month >= meeting.closeAt) return null;
  const foe = tournamentFoe(edition, 2);
  const conversation = exchanges[foe.name];
  if (!conversation) return null;
  return {
    title: "诸宗大比 · 赛后相谈",
    background: "/art/conclave/court-empty-v1.webp",
    speaker: foe.name,
    partner: rivalImages[foe.index],
    hero: characterArt(heroArt(s.social.gender, s.realm)),
    opening: conversation.opening,
    choices: [
      { id: "respect", label: "拱手回礼，谢过切磋", speech: conversation.respect },
      { id: "reflect", ...conversation.exchange },
      { id: "farewell", label: "祝对方此行顺遂", speech: conversation.farewell },
    ] satisfies OccasionChoice[],
  };
}
