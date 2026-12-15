import type { State } from "../../world";
import type { MessageDraft } from "../../correspondence/sources";
import { passageMonths } from "./record";

export function snowLetters(s: State): MessageDraft[] {
  const r = s.conclave.snowCase;
  if (r?.learned === undefined || s.month < r.learned + passageMonths) return [];
  function letter(id: string, received: number, title: string, body: string): MessageDraft {
    return {
      id: "snow-case:" + id,
      received,
      kind: "reply",
      sender: "阮芷",
      title,
      body,
      destination: "story",
      reliability: "personal",
      expires: null,
    };
  }
  const out = [
    letter(
      "boat",
      r.learned + passageMonths,
      r.art === "trail" ? "补过的鞋底" : "向左半分",
      r.art === "trail"
        ? "离照港的船夫一眼就认得那块补丁。你若也来，找船边那个提红药箱的人。"
        : "我在离照港教人照残篇接脉，有人送回一页批注。这字我认得。你有空，来船边看看。",
    ),
  ];
  const ledger =
    s.secretPact.aggressor === "player"
      ? "你肯当众认那桩旧事，我也敢把自己的错说给众人听了。"
      : s.secretPact.aggressor === "rival"
        ? "师父毁约那一页，我也当众念了。"
        : "";
  if (r.answered !== undefined && s.month > r.answered)
    out.push(
      letter(
        "reply",
        r.answered + 1,
        "两长一短",
        r.answer === "sign"
          ? ledger +
              "船家把你我的证词抄给各渡。方砚要回了自己的名字。他说肯再同我出一趟船，还是从前那样，他敲两长一短，我回三声。"
          : "我独自把赔罪书念完了。散场时有人敲了两长一短。我回了三声。船没有靠岸，倒是有一双旧鞋，端端正正摆在我门口。",
      ),
    );
  return out;
}
