import type { State } from "../../world";
import { cause } from "../ruan/record";
import type { HearingMove } from "./record";

export function courtReply(s: State, move: HearingMove) {
  switch (move) {
    case "issueRuling":
      return cause(s) === "betray" && s.nascentJourney.ruan?.end === "admit"
        ? "两位掌案，我是在他交印以后动的手。这一笔，请照实写。"
        : "两位掌案，在下已无别的话要说了。请落印吧。";
    case "sealProof":
      return "掌案大人，容我把两道印合在一处。哪一道雷先落，诸位一看便知。";
    case "offerRemedy":
      return "劳烦把药分到各条船上。缺了哪一味，直接来找我。";
    case "workRemedy":
      return "诸位，把坏了的缆搬过来吧。我一根根接回去。";
  }
}
