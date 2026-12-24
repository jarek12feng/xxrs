const crab = {
  guard: {
    tell: "铜蟹前足钉进石槽，两只巨螯夹浪合击。",
    miss: "左螯刚擦过衣袖，右螯已带着浪头钳住了肩。",
  },
  discern: {
    tell: "三只金轮在水里转动，浮沫却只沿最暗的石槽往里走。",
    miss: "亮起来的金轮只是倒影。暗槽掀起水脊，从侧面打来。",
  },
  strike: {
    tell: "铜蟹双螯错开，甲下的金轮停了一息。",
    miss: "甲片已合，螯背将你推下石阶。",
  },
};
const dragon = {
  guard: {
    tell: "蛟尾挟潮横扫，浪尖齐到了你肩头。",
    miss: "蛟尾还没扫到，压在鳍前的潮头已先撞上你肩口。",
  },
  discern: {
    tell: "水幕里浮出九颗明珠，只有一处倒影逆流而上。",
    miss: "珠影随水散尽，逆流深处的暗涌撞上你胸口。",
  },
  strike: {
    tell: "鳞蛟昂首换气，颔下护着明珠的逆鳞张开了。",
    miss: "逆鳞铿然扣合，斜出的金鳍将你逼离断桥。",
  },
};
export function seaBattleCues(depth: number) {
  return depth === 1 ? crab : dragon;
}
