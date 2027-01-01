import type { State } from "../world";
import { active } from "../economy/peers/house";
import { tools } from "../threshold/items";
import { layer, plate } from "../horizon-cinema/layers";
import { ink, layers, ease, light, type Context } from "../threshold/brush";
import { veil } from "./threshold";
import { letterIn } from "../high-realms/home-letter";

// These are the traces of committed actions. An earlier save may only know
// the location, in which case the cut shows the place without inventing a gift.
export function echoes(s?: State) {
  const h = s?.high?.homeward;
  const has = (key: string) => s?.high?.marks.includes(key);
  const blade = s?.story.luchi === "foundation";
  const boat = s?.qiJourney.volume?.flags;
  const reply = s && h?.reply && letterIn(s,h.reply);
  const pear =
    h?.pear === "keepPear"
      ? "展开拓纸，掌中还是那道横线。"
      : h?.pear === "traceDoor"
        ? "府门的拓纸贴着老树。"
        : h?.pear === "nursePear"
          ? "新芽顶了顶你的指尖。"
          : h?.pear === "waterPear"
            ? "树根下，细泉流过旧刻。"
            : "梨树下，那一横只到腰间。";
  const cup =
    h?.cup === "traceSword"
      ? blade
        ? "拓纸上，空了半寸。"
        : "三道剑痕透过薄纸。"
      : h?.cup === "nameSword"
        ? blade
          ? "听潮十二式，陆迟。"
          : "石墩上，多了「陆迟」二字。"
        : h?.cup === "oldKnot"
          ? has("cable")
            ? "红绳又换了一回。"
            : "「槐娘」二字，年年有人描。"
          : h?.cup === "oldPact"
            ? "风吹起了旧药签。"
            : h?.cup === "pour" && blade
              ? "「别等满潮。」"
              : "渡口，茶香还在。";
  const blood = has("heDead");
  const sword =
    h?.sword === "leaveLamp"
      ? "袖中还暖着那一点余雷。"
      : h?.sword === "recordDuel"
        ? blood
          ? "那一战，末尾是你的姓名。"
          : "剑影停在离地三寸。"
        : h?.sword === "takeStroke"
          ? blood
            ? "最后那一剑，偏了半分。"
            : "袖里，北台剑意未散。"
          : h?.sword === "tryOldForm"
            ? "旧招又走了一遍。"
            : blood
              ? "断剑前，你俯身一揖。"
              : h?.sword === "salute" && s && active(s, "he")
                ? "北台上，两只酒盏轻轻一碰。"
                : "山风过了北台。";
  const hall = h?.relic
    ? "掌中空了。山下，宝光初亮。"
    : h?.legacy === "nextYear"
      ? "孩子踮脚去够最后一笔。"
      : h?.legacy === "finishBook"
        ? s?.nascentSoul?.failures
          ? "卷首，先写失手的那一刻。"
          : "朱笔圈出第一道雷。"
        : h?.legacy === "passArt"
          ? "演法台下，有人跟着起手。"
          : h?.legacy === "oldStep"
            ? "石阶下，又有人学了去。"
            : "听松山门，灯火未歇。";
  const river =
    h?.answer === "boardAgain"
      ? "“若再来一次，我仍会上那条船。”"
      : h?.answer === "newRoad"
        ? "“往后的路，容我换个走法。”"
        : boat?.boat
          ? "断缆那天，你抓住了船工的手。"
          : boat?.rope
            ? "断缆那天，青线铜扣还硌着掌心。"
            : "江上，又来了一艘药舟。";
  return {
    lines: [
      reply && reply.turned ? "阿禾把信翻过来，读完了另一面。" :
      reply ? (h?.petal?.endsWith("Family") ? "父亲" : h?.petal?.endsWith("Book") ? "孩子们" : "阿禾")+
        "读到了「"+reply.send.name+"」那一页。" : pear,
      h?.tea==="half" && h.cup!=="nameSword" ? "留给陆迟的半盏，盛着江月。" : cup,
      sword, hall, river
    ],
    delivered:!!reply,
    pupils:h?.sword==="recordDuel" && !blood,
    taught:h?.legacy && h.legacy!=="prior" ? s?.journey?.main : undefined,
    ferry:h?.cup==="nameSword",
    petal: h?.petal,
    relic: h?.relic,
    broken: !!blood,
  };
}

export function verse(c: Context, line: string, a: number) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha *= a;
  const bg = c.createLinearGradient(0, 636, 0, 916);
  bg.addColorStop(0, "#06182100");
  bg.addColorStop(0.57, "#061821b9");
  bg.addColorStop(1, "#06182165");
  c.fillStyle = bg;
  c.fillRect(0, 636, 1600, 264);
  ink(c, line, 800, 1, 44);
  c.restore();
}

function petals(c: Context, t: number) {
  for (let i = 0; i < 54; i++) {
    const u = (i * 0.719 + t * (0.096 + (i % 5) * 0.025)) % 1;
    c.save();
    c.translate(
      ((i * 293 + 230 * u + 35 * Math.sin(t * 1.62 + i)) % 1710) - 58,
      u * 1000 - 65,
    );
    c.rotate(t * 1.5 + i);
    c.fillStyle = i % 3 ? "#fffef3" : "#ffecd7";
    c.beginPath();
    c.ellipse(
      0,
      0,
      1 + Math.abs(Math.sin(i + t * 3)) * ((i % 6) + 2),
      4 + (i % 11),
      0,
      0,
      2 * Math.PI,
    );
    c.fill();
    c.restore();
  }
}

export async function oldViews(c: Context, memory: ReturnType<typeof echoes>) {
  const [relic, orchard, letter, after, [tree, shore, table, sword, court, path, lamp]] =
    await Promise.all([
      memory.relic
        ? layer(tools[memory.relic as keyof typeof tools])
        : undefined,
      memory.petal ? layer("memory-cinema/orchard-years") : undefined,
      memory.delivered ? layer("memory-cinema/pear-reply") : undefined,
      memory.delivered && (memory.pupils || memory.ferry || memory.taught) ? layer("memory-cinema/afterward") : undefined,
      layers(
        "nascent-journey/pear-orchard",
        "cloud-prologue/river-shore",
        "nascent-crossing/ceremony-tea-v1",
        "items/sword",
        "conclave/court-empty-v1",
        "gate-cinema/path",
        "items/spirit-lantern",
      ),
    ]);
  function panel(img:HTMLImageElement,n:number,alpha:number) {
    if(alpha<=0)return;
    const w=Math.floor(img.width/2),h=Math.floor(img.height/2);
    c.save();
    c.globalAlpha*=alpha;
    c.drawImage(img,n%2*w+2,Math.floor(n/2)*h+2,w-4,h-4,0,0,1600,900);
    c.restore();
  }
  return (t: number) => {
    const i = Math.min(3, Math.floor(t / 2.5)),
      u = t - 2.5 * i;
    if (i === 0) {
      plate(c, tree, 1.4 - u * 0.13, 1270, 449);
      if (orchard && memory.petal) {
        // The very same hand or book the player chose. Keep the two rows
        // of the painted sheet separate even when scaled to fullscreen.
        const n=memory.petal.endsWith("Book") ? 3 : memory.petal.endsWith("Family") ? 1 : 2;
        panel(letter??orchard,n,1);
        panel(orchard,0,1-ease(u,.48,.93));
      }
      light(c, 390, 100, 790, 0.27);
      petals(c, u);
    } else if (i === 1) {
      plate(c, shore, 1.18 + u * 0.04, 780, 400);
      const width = 1620 + u * 64;
      c.drawImage(
        table,
        800 - width * 0.5,
        291 + u * 6,
        width,
        (width * 342) / 512,
      );
      for (let j = 0; j < 12; j++) {
        const rise = (u * 0.68 + j * 0.088) % 1;
        light(
          c,
          800 - width * 0.096 + 12 * Math.sin(j * 0.45 + u),
          560 - 183 * rise,
          19 + rise * 59,
          0.18 * (1 - rise),
        );
      }
    } else if (i === 2) {
      plate(c, court, 1.45 - u * 0.115, 780, 780);
      veil(c, 0.28, "#172334");
      c.save();
      c.translate(755 + u * 36, 503);
      c.scale(1, 0.46);
      c.rotate(0.52);
      if (memory.broken) {
        c.beginPath();
        c.rect(-655, -616, 1300, 557);
        c.clip();
      }
      c.drawImage(sword, -526, -526, 1052, 1052);
      c.restore();
      const sweep = ease(u, 0.42, 1.45);
      light(
        c,
        1060 - 629 * sweep,
        460 + 79 * sweep,
        154,
        Math.sin(sweep * Math.PI) * 0.92,
      );
    } else {
      plate(c, path, 1.08 + u * 0.055, 1116, 498);
      veil(c, 0.22, "#24172a");
      const swing = 0.035 * Math.sin(2 * u);
      c.save();
      c.translate(390, -28);
      c.rotate(swing);
      c.drawImage(lamp, -371, 0, 742, 742);
      light(c, -31, 384, 275, 0.58 + 0.07 * Math.sin(u * 6));
      c.restore();
      if (relic) {
        light(c, 1068, 400, 270, 0.52);
        c.drawImage(relic, 886, 238 - 22 * u, 364, 364);
      }
    }
    if(after){
      const arrival=ease(u,.36,.9);
      if(i===1 && memory.ferry)panel(after,0,arrival);
      if(i===2 && memory.pupils)panel(after,1,arrival);
      if(i===3 && memory.taught)panel(after,memory.taught==="breath"?2:3,arrival);
    }
    verse(c, memory.lines[i], ease(u, 0.12, 0.38) - ease(u, 2.04, 2.38));
    veil(
      c,
      0.74 * (ease(u, 2.17, 2.5) + (i ? 1 - ease(u, 0, 0.29) : 0)),
      "#ead9ba",
    );
  };
}
