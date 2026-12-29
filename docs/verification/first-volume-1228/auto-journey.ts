import { play } from "./play";
for (const main of ["blade", "breath", "spring"])
  for (const style of ["fair", "cold", "give", "break"])
    for (let n = 1; n <= Number(process.argv[2] || 20); n++) {
      const { state, ...summary } = play(main, 3571 * n, style);
      console.log(JSON.stringify(summary));
    }
