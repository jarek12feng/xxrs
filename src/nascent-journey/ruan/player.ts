import type { State } from "../../world";
import { cause, type RuanMove } from "./record";

export function answerRuan(s: State, move: RuanMove) {
  const why = cause(s);
  switch (move) {
    case "ruanTrace":
      if (why === "betray")
        return "阮芷，你来按印。我把手放在这儿。那一息我做了什么，你自己看。";
      if (why === "storm")
        return "谁说是你拖累了他？来，把两块印按进药泥里。咱们看看雷到底落在哪儿。";
      if (why === "defend")
        return "先把尺搁在界绳上。你看清了再写，哪怕只差一寸。";
      return "我记得那一招。咱们各按一枚印，看看最后还有没有收手的余地。";
    case "ruanBout":
      return why === "betray"
        ? "我接你的帖。你想问哪一剑，尽管使出来。"
        : "就从你师父停手的地方起吧。慢些，我陪你把这一招走完。";
    case "ruanAdmit":
      if (why === "duel") return "阵是我布的。给我笔，这一行我来写。";
      return "能收手。是我没收。把笔给我吧，这句话我亲自写给两宗。";
    case "ruanAlly":
      return why === "pact"
        ? "好，咱们一人写一半。下一对站上雷台的人，总得知道怎么停手。"
        : "好。你来起笔，我接下半招。等写完了，咱们再一道试试。";
    case "ruanSolo":
      return "我还想独自推一推这招。阮芷，往后的路就不劳你相送了。";
    case "ruanPart":
      return why === "betray"
        ? "我把帖还给你。余下的话，留到两宗堂上说吧。"
        : "收好你师父的东西吧。今夜就到这里，我先告辞了。";
  }
}
