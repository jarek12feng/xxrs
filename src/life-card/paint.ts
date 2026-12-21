import { years, type Portrait } from "./portrait";

const width = 1080;
const ink = "#123931",
  gold = "#f2d292",
  paper = "#f4e8c9";
type Brush = CanvasRenderingContext2D;

async function picture(source: string) {
  if (!source) return;
  const image = new Image();
  image.src = source;
  try {
    await image.decode();
    return image;
  } catch {
    return;
  } // Art unavailable on a reduced installation. Keep the written record.
}

function font(c: Brush, px: number, strong = false) {
  c.font =
    (strong ? "600 " : "") + px + 'px "Songti SC", "STSong", "SimSun", serif';
}

function wrap(c: Brush, text: string, available: number) {
  const lines: string[] = [];
  let line = "";
  for (const char of text) {
    if (
      c.measureText(line + char).width > available &&
      !/[，。！？、」]/.test(char)
    ) {
      lines.push(line);
      line = "";
    }
    line += char;
  }
  if (line) lines.push(line);
  return lines;
}

// The horizontal scale uses the current lifespan. We never infer an old lifespan from the realm.
function timeline(c: Brush, p: Portrait, y: number) {
  const left = 100,
    span = width - left * 2;
  const x = (age: number) =>
    left + span * Math.min(1, Math.max(0, age / p.limit));
  c.fillStyle = paper;
  font(c, 37, true);
  c.fillText("境界与寿元", left, y);
  font(c, 28);
  c.textAlign = "right";
  c.fillText("寿限 " + years(p.limit), width - left, y);
  c.textAlign = "left";
  c.fillStyle = "#396052";
  c.fillRect(left, y + 177, span, 3);
  c.fillStyle = "#8db5a4";
  c.fillRect(left, y + 177, x(p.ageMonths) - left, 3);
  c.beginPath();
  let level = y + 158;
  const marks = p.chart.filter((r) => r.age >= 0);
  if (!p.chartComplete) {
    c.fillStyle = gold;
    c.fillRect(left, y + 147, x(p.ageMonths) - left, 6);
    c.fillStyle = paper;
    c.textAlign = "center";
    c.fillText("早年破境时日未记，卷中仅绘已度年月。", width / 2, y + 227);
    c.textAlign = "left";
    return;
  }
  for (const [i, row] of marks.entries()) {
    c.lineTo(x(row.age), level);
    if (i) level -= 33;
    c.lineTo(x(row.age), level);
  }
  c.lineTo(x(p.ageMonths), level);
  c.lineWidth = 5;
  c.strokeStyle = gold;
  c.stroke();
  c.fillStyle = gold;
  c.beginPath();
  c.arc(x(p.ageMonths), level, 9, 0, 2 * Math.PI);
  c.fill();
  for (const [i, row] of marks.entries()) {
    const at = left + i * 224;
    c.fillStyle = gold;
    font(c, 30, true);
    c.fillText(row.label, at, y + 230);
    c.fillStyle = paper;
    font(c, 26);
    c.fillText(years(row.age), at, y + 274, 205);
  }
}

export async function paint(p: Portrait, compact: boolean): Promise<Blob> {
  const [scene, hero, prop] = await Promise.all([
    picture(p.image),
    picture(p.hero),
    picture(p.prop),
  ]);
  const canvas = document.createElement("canvas");
  const c = canvas.getContext("2d");
  if (!c) throw Error("canvas");
  font(c, 32);
  const rows = (items: Portrait["records"]) =>
    items.map((r) => ({ ...r, lines: wrap(c, r.text, 630) }));
  const sections = compact
    ? []
    : [
        { title: "人间余响", pages: rows(p.memories) },
        { title: "故人今昔", pages: rows(p.people) },
        { title: "山河行迹", pages: rows(p.records) },
      ].filter((item) => item.pages.length > 0);
  font(c, 33);
  const verse = wrap(c, p.quote, prop ? 670 : 850);
  const content = 1110 + 49 * verse.length;
  const sectionHeight = sections.reduce(
    (total, item) =>
      total +
      103 +
      item.pages.reduce((h, row) => h + 45 * row.lines.length + 35, 0),
    0,
  );
  canvas.width = width;
  const h = (canvas.height = Math.max(1350, content + sectionHeight + 127));
  c.fillStyle = ink;
  c.fillRect(0, 0, width, h);
  if (scene) {
    const scale = Math.max(width / scene.width, 640 / scene.height);
    c.drawImage(
      scene,
      (width - scene.width * scale) / 2,
      0,
      scene.width * scale,
      scene.height * scale,
    );
  }
  const wash = c.createLinearGradient(0, 0, width, 0);
  wash.addColorStop(0, "#0b231cf5");
  wash.addColorStop(0.66, "#0d271b55");
  wash.addColorStop(1, "#0e31241a");
  c.fillStyle = wash;
  c.fillRect(0, 0, width, 640);
  if (hero) {
    const scale = Math.min(478 / hero.width, 480 / hero.height);
    c.save();
    c.translate(820, 0);
    c.scale(-1, 1);
    c.drawImage(
      hero,
      (-hero.width * scale) / 2,
      540 - hero.height * scale,
      hero.width * scale,
      hero.height * scale,
    );
    c.restore();
  }
  const mist = c.createLinearGradient(0, 315, 0, 640);
  mist.addColorStop(0, "#12393100");
  mist.addColorStop(0.8, ink);
  c.fillStyle = mist;
  c.fillRect(0, 315, width, h - 315);
  c.fillStyle = gold;
  font(c, 31);
  c.fillText(
    "青 玄 行 记    /    " + (compact ? "飞升纪念" : "问道录"),
    100,
    112,
  );
  c.fillStyle = paper;
  font(c, 84, true);
  c.fillText(p.name, 94, 252, 524);
  font(c, 56);
  c.fillText(p.headline, 99, 345);
  font(c, 33);
  c.fillStyle = gold;
  c.fillText(p.path, 100, 430, 620);
  c.strokeStyle = "#cfb67b99";
  c.lineWidth = 2;
  c.strokeRect(44, 44, width - 88, h - 88);
  c.strokeRect(52, 52, width - 104, h - 104);
  c.fillStyle = paper;
  font(c, 37, true);
  [p.age, p.elapsed, p.left].forEach((value, i) => {
    font(c, 28);
    c.fillStyle = gold;
    c.fillText(["年岁", "修行", "余寿"][i], 100 + i * 300, 527);
    font(c, 37, true);
    c.fillStyle = paper;
    c.fillText(value, 100 + i * 300, 584, 278);
  });
  timeline(c, p, 685);
  if (prop) c.drawImage(prop, 803, 987, 155, 155);
  c.fillStyle = gold;
  font(c, 29, true);
  c.fillText(p.gift ? "天外归信  ·  " + p.gift : "卷中一页", 100, 1040);
  if (p.gates.length) {
    c.textAlign = "right";
    font(c, 24);
    c.fillText(p.gates.join("    "), prop ? 782 : 980, 1040, prop ? 362 : 520);
    c.textAlign = "left";
  }
  font(c, 33);
  c.fillStyle = paper;
  verse.forEach((line, i) => c.fillText(line, 100, 1101 + i * 49));
  let top = content;
  for (const section of sections) {
    c.fillStyle = paper;
    font(c, 40, true);
    c.fillText(section.title, 100, top + 44);
    top += 103;
    for (const row of section.pages) {
      c.fillStyle = gold;
      font(c, 28, true);
      c.fillText(row.title, 100, top + 22, 213);
      c.fillStyle = paper;
      font(c, 32);
      for (const line of row.lines) {
        c.fillText(line, 325, top + 22);
        top += 45;
      }
      top += 35;
    }
  }
  c.fillStyle = gold;
  font(c, 25);
  c.fillText(
    p.seed === undefined
      ? "青玄行记    ·    一生一卷"
      : "建角种子    " + p.seed + "    ·    " + p.origin + "    ·    同种异途",
    100,
    h - 92,
  );
  c.fillStyle = "#a74431";
  c.fillRect(908, h - 145, 68, 68);
  c.fillStyle = paper;
  font(c, 26);
  c.fillText("青玄", 916, h - 117);
  c.fillText("行记", 916, h - 90);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(Error("png"))),
      "image/png",
    ),
  );
}
