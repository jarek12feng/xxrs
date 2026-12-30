import { run } from "../high-1229/play";

console.log("seed,main,exchange,month,age,end,work,losses,receivers");
for (const [i, seed] of [
  9337, 64229, 29173, 56873, 38947, 68669, 73783, 19447, 93961,
].entries()) {
  const main = ["blade", "breath", "spring"][i % 3]!;
  for (const trades of [false, true]) {
    const names: string[] = [];
    let work = 0;
    const r = run(
      main,
      seed,
      "friend",
      (_, action) => {
        if (/^work\d+$/.test(action)) work += Number(action.slice(4));
        if (action.startsWith("teachMove-")) names.push(action.slice(10));
      },
      {},
      (s, p) => {
        if (!trades || p.v.duel || s.injury) return;
        const short = s.stones < (s.realm === 2 ? 8000 : 40000);
        if (short)
          return p.list.find((a) => a.id.startsWith("teachMove-") && !a.blocked)
            ?.id;
      },
    );
    if (r.end !== "ascend") throw Error("未飞升");
    console.log(
      [
        seed,
        main,
        trades,
        r.month,
        14 + Math.floor(r.month / 12),
        r.end,
        work,
        r.losses,
        names.join("/"),
      ].join(","),
    );
  }
}
