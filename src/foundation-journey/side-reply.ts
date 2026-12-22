import { jiTitle, wenTitle } from "../recognition/mentors";
import type { State } from "../world";
import { estateChangedHands } from "./estate-shift";
import { snowHandedOver, snowPouchAge } from "./snow-reunion";
import type { Side } from "./state";

export function sideReply(s: State, side: Side) {
  const outcome = s.foundationJourney.sides[side].outcome;
  const done = s.foundationJourney.aftermath[side];
  switch (side) {
    case "inn":
      if (done)
        return outcome === "leave"
          ? "老伯，您这面真香。碗放哪儿？我去洗了。"
          : "多谢您的热汤。过浅滩的路我画给他们了，您也歇会儿吧。";
      return outcome === "leave"
        ? "老伯，路标挂好啦。嘘……您瞧，阿团睡着了。"
        : "老伯，您往里坐坐。等雨再大些，我瞧瞧还有哪儿漏。";
    case "estate": {
      const later = estateChangedHands(s);
      if (outcome === "heir")
        return done
          ? "这批药我验过了。往后大伙儿要是信得过我，尽管再来叫我。"
          : later
            ? "掌柜，把秤给我吧。先开最底下那一筐，旧根最容易混在那儿。"
            : "阙姑娘，您肯押上祖宅，大伙儿总算能领到工钱了。走，咱们去看看那批药。";
      if (outcome === "shared" && later)
        return done
          ? "许家那姑娘也来了？走，咱们去看看她收的药。"
          : "掌柜，您帮我拿一下外衫。我下田瞧瞧，苗挤成这样，水怕是过不去。";
      if (outcome === "shared")
        return done
          ? "许芦肯先让水啦？这几片新叶我就收下啦，替我谢谢他。"
          : "阙姑娘，这下许芦也有自己的木签啦。走，咱们听听他想怎么分水。";
      return done
        ? "药已经送到了。新站的事，就让他们自己拿主意吧。"
        : later
          ? "掌柜，桥上滑，我来抬前头吧。您慢点儿。"
          : "阙姑娘，不急。您想再待一会儿，我就陪您坐一会儿。等您想走了，咱们再抬。";
    }
    case "snow": {
      const later = snowHandedOver(s);
      if (outcome === "protect") {
        if (later)
          return done
            ? "你来摸摸这个结。换了厚手套也能一把抓住。"
            : snowPouchAge(s) !== undefined
              ? `好，我跟你去。${wenTitle(s)}留下的那道针脚，你也会缝么？`
              : "走吧。你拿绳头，我在石头那边接着。";
        return done
          ? "我还怕留得太长呢。试过这一回，才知道您留得正好。"
          : `${wenTitle(s)}，我陪您去。她家的门牌我已经遮好了，您放心。`;
      }
      if (outcome === "public") {
        if (later)
          return done
            ? "回去告诉那几个孩子，夜里来试时，记得多带盏灯。"
            : "我来带吧。先叫孩子们站到主门上，看看底下有几条路。";
        return done
          ? `${jiTitle(s)}，灯就留给他们吧。头一回值夜，我也怕看漏了人。`
          : `${jiTitle(s)}，两道令我都署了名。孩子们去西门时，我跟他们一道走。`;
      }
      return done
        ? "他刚才手还在抖，冻闸倒是开得稳稳当当。"
        : later
          ? "好，我到风口去。你叫师弟别急，等我招手再放绳。"
          : `${jiTitle(s)}，您在这儿看着吧。我去风口接他。`;
    }
  }
}
