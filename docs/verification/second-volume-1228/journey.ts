import { journey } from "./play";
for (const main of ["blade", "breath", "spring"])
  for (const style of process.env.PLAIN ? ["fair"] : ["fair", "give", "cold"])
    for (let i = 1; i <= Number(process.argv[2] || 1); i++) {
      const { state, ...summary } = journey(
        main,
        3571 * i,
        style,
        undefined,
        !!process.env.RELOAD,
        !!process.env.PLAIN,
      );
      console.log(JSON.stringify(summary));
    }
