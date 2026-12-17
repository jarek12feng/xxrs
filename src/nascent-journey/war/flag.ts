import { firstRosterEnds } from "../../timeline/first-roster";
import type { War } from "./record";

// The handover is measured from this particular first watch at the forge.
// Freeze it at the crossing so reading the record years later cannot change the crew.
export function flagBearer(w: War | undefined, month: number) {
  if (w?.scout === undefined) return;
  const months = (w.finale ?? month) - w.scout;
  if (months < 0) return;
  if (months >= firstRosterEnds)
    return {
      name: "执旗后辈",
      sign: "青旗换了新绸，杆上还系着一截打了结的旧布。",
      voice: "阿砚师祖留下的。带第一班岗，先学这道结。您瞧，我打得对么？",
      reply: "线头留一寸。手受伤的时候，用牙也解得开。",
      call: "阿砚师祖教过的，头一道浪交给我们！",
      memory: "后来在天门，接旗的后辈替我挡了头一道浪。",
    };
  const years = Math.floor(months / 12);
  if (years >= 20)
    return {
      name: "阿砚",
      sign: "一群小弟子正学着单手打结。领头的人把青旗换到左手，朝你摊开了右掌。",
      voice:
        "您替我裹伤，已有" +
        years +
        "年了。前辈，别当着徒弟的面说我那时候哭过。",
      reply: "我只记得，有个人攥着旗杆不松手。后来呢，这只手还疼么？",
      call: "小的们，听我数！一、二，压旗！",
      memory: "后来在天门，阿砚带着徒弟替我挡了头一道浪。",
    };
  return {
    name: "阿砚",
    sign: "青旗斜斜伸过来。执旗人摊开带疤的手，掌心托着一截打了结的布条。",
    voice: "前辈，还认得么？我练了好些遍，如今一只手也能系牢了。",
    reply: "阿砚？手给我看看。嗯，这个结打得比我好。",
    call: "前辈，让我替您接头一道浪吧！",
    memory: "后来在天门，他替我挡了头一道浪。",
  };
}
