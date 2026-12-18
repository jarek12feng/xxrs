import { heroArt, heroFlightAppearance } from "../presentation/art";

/** Profile shots use the travelling character. The camera keeps the back
 * view on the approach to the wall and cuts to this view over the water. */
export async function flightProfile(realm: 2 | 3) {
  const image = new Image();
  image.src = heroFlightAppearance(heroArt("male", realm)).src;
  await image.decode();
  return (c: CanvasRenderingContext2D, x: number, y: number, height: number) => {
    const width = height * image.width / image.height;
    c.drawImage(image, x - width / 2, y - height / 2, width, height);
  };
}
