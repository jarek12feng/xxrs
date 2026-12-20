import Phaser from "phaser";
import { openingWeather } from "./opening-weather";
import { breathDuration, drawFirstBreath } from "./first-breath";
import { approachFerry, type FerryPhase } from "./ferry-entrance";
import { ferryArrivalFoot, pouchLiftFrame } from "../initiation/arrival-presentation";
import { youthDailyAtlas } from "../presentation/practice-motion";
import type { SwordGaze } from "../field-signs/sword-flight";
import { bellPosition, drawBellResonance } from "./apothecary-bell";
import { createActorMotion } from "../presentation/actor-action/motion";
import { observeActionEnvironment } from "../presentation/actor-action/environment";
import { actorAppearance, characterArt, type CharacterId } from "../presentation/art";
import type { Adventure } from "../adventure";
import type { SceneObject } from "./opening";
import { createActionPlayer } from "./action-player";
import { planWalkWithin, sceneWalkArea } from "./navigation";
import { approachPoint, groundScale, coveredArtworkPoint, coveredWalkArea } from "./stage-geometry";
import { shrineGateCenter } from "./shrine-props";
const cordStrands = [[4, 0x451f19, .8], [2.8, 0x9c412e, 0], [.85, 0xcd7851, -.65]] as const;
const cordFolds = [
  [3, 10], [3, 18], [0, 23], [-4, 23], [-7, 19], [-6, 10], [0, 1],
  [-2, 11], [-5, 17], [-9, 18], [-11, 14], [-8, 7], [-2, 3],
  [2, 5], [5, 16], [4, 26], [7, 31],
] as const;

interface StageState { firstBreath?: boolean; prepared: boolean; rescued: boolean; method?: Adventure["method"]; hideSceneProps?: boolean; basketSearched?: boolean }
export interface StageConfig {
  firstBreath?: boolean;
  method?: Adventure["method"];
  image: string;
  hero: string;
  heroCharacter?: CharacterId;
  heroAction?: string;
  entry?: {x:number;y:number};
  heroWalk?: { url: string; frameWidth: number; frameHeight: number };
  onMotion?: (moving: boolean) => void;
  onPerformance?: (caption: string) => void;
  heroSequence?: {url:string;frameWidth:number;frameHeight:number};
  objects: SceneObject[];
  calm: boolean;
  gate: boolean;
  reduced: boolean;
  sceneKey?: string;
  prepared?: boolean;
  rescued?: boolean;
  hideSceneProps?: boolean;
}
export interface StageHandle {
  move(x: number, y: number): void;
  getPosition?(): {x:number;y:number};
  walkTo?(x: number, y: number, faceX?: number): void;
  nudge?(x: number, y: number): void;
  skipWalk?(): void;
  skipPerformance?(): void;
  playFirstBreath?(): void;
  liftPouch?(show: (frame?: ReturnType<typeof pouchLiftFrame>) => void): void;
  lookAtSword?(gaze?: SwordGaze): void;
  playFerryEntrance?(report: (phase: FerryPhase) => void): boolean;
  stop?(): void;
  focus?(id: string): void;
  setKeyboardFocus?(id?: string): void;
  settle(calm: boolean): void;
  sync?(state: StageState): void;
  destroy(): void;
}
export type StagePersonBounds = Record<string, {left: string; top: string; width: string; height: string}>;
// Renderer owns only pixels and ephemeral movement. It cannot dispatch or mutate a State.
export function mountStage(
  parent: HTMLElement,
  config: StageConfig,
  onReady: (people: StagePersonBounds) => void,
): StageHandle {
  const width = Math.max(1, parent.clientWidth || 1200);
  const height = Math.max(1, parent.clientHeight || 760);
  const unit = Math.min(width / 1200, height / 760);
  const drawWeather = openingWeather(width, height, unit);
  let actor: Phaser.GameObjects.Sprite | undefined;
  let shadow: Phaser.GameObjects.Ellipse | undefined;
  let readiness: Phaser.GameObjects.Ellipse | undefined;
  let ring: Phaser.GameObjects.Arc | undefined;
  let rescuedWorker: Phaser.GameObjects.Image | undefined;
  let current: Phaser.Scene | undefined;
  let destroyed = false;
  let performance: ReturnType<typeof createActionPlayer> | undefined;
  let settled = config.calm;
  let state: StageState = {
    firstBreath: config.firstBreath,
    method: config.method,
    prepared: config.prepared ?? false,
    rescued: config.rescued ?? false,
    hideSceneProps: config.hideSceneProps,
  };
  let floor = sceneWalkArea(config.sceneKey ?? "");
  const position = { x: width * (config.entry?.x ?? 35) / 100, y: height * (config.entry?.y ?? 84) / 100 };
  const people = new Map<string,Phaser.GameObjects.Image>();
  let ferryShadow: Phaser.GameObjects.Ellipse | undefined;
  let entrance: ReturnType<typeof approachFerry> | undefined;
  let actorMoving = false;
  let lift: ((delta: number) => void) | undefined;
  let shrineHerbs: Phaser.GameObjects.Image | undefined;
  let keyboardArt: Phaser.GameObjects.Image | undefined;
  const sceneProps: Array<Phaser.GameObjects.Image | Phaser.GameObjects.Ellipse> = [];
  let environment: ReturnType<typeof observeActionEnvironment> | undefined;
  let breathElapsed = breathDuration;
  let breathBack: Phaser.GameObjects.Graphics | undefined;
  const placeActor = () => {
    if (!actor) return;
    const listener = people.get("luchi");
    if (!entrance) listener?.setFlipX(position.x < listener.x);
    const scale = groundScale(position.y, height);
    actor
      .setPosition(position.x, position.y)
      .setOrigin(.5, 1)
      .setScale((220 * unit * scale) / actor.height)
      .setDepth(position.y);
    shadow
      ?.setPosition(position.x, position.y - 2 * unit)
      .setScale(scale)
      .setDepth(position.y - 2);
    readiness
      ?.setPosition(position.x, position.y)
      .setScale(scale)
      .setDepth(position.y - 3);
  };
  const motion = createActorMotion({
    initial: position,
    duration: (from, to) => Math.max(30, Math.hypot(to.x-from.x, to.y-from.y) / Math.max(.1, unit) / .24),
    show: next => {
      actorMoving = next.moving;
      Object.assign(position, next.position);
      if (actor) {
        const walking = next.moving && !!current?.textures.exists('hero-walk');
        actor.stop().setTexture(walking ? 'hero-walk' : 'hero', walking ? next.frame : undefined);
        actor.setFlipX(actorAppearance(config.heroCharacter ?? 'hero-male-qi', 'idle', next.facing, walking).flipX);
      }
      placeActor(); config.onMotion?.(next.moving);
    },
  });
  const applyState = () => {
    for (const prop of sceneProps) prop.setVisible(!state.hideSceneProps);
    rescuedWorker?.setVisible(state.rescued);
    readiness?.setVisible(state.prepared).setAlpha(state.rescued ? 0.12 : 0.3);
    if (!ring || !current) return;
    current.tweens.killTweensOf(ring);
    const quiet = settled || state.rescued;
    ring
      .setAlpha(1)
      .setFillStyle(0x71dfce, quiet ? 0.025 : 0.11)
      .setStrokeStyle(
        3 * unit,
        quiet ? 0xc6dab2 : 0x67e5d3,
        quiet ? 0.12 : 0.65,
      );
    if (!config.reduced && !quiet)
      current.tweens.add({
        targets: ring,
        alpha: 0.45,
        duration: 1400,
        yoyo: true,
        repeat: -1,
      });
  };
  class OpeningStage extends Phaser.Scene {
    private weather?: Phaser.GameObjects.Graphics;
    private preparation?: Phaser.GameObjects.Graphics;
    private bell = bellPosition(width, height);
    private bellSignalAt?: number;
    private cordSignalAt?: number;
    private drawReturnCord(g: Phaser.GameObjects.Graphics, time: number) {
      const guide = people.get(config.sceneKey === "shrine" ? "exit" : "luchi");
      if (!guide || !actor) return;
      const side = actor.x < guide.x ? -1 : 1;
      const x = guide.x + side * guide.displayWidth * .23;
      const y = guide.y - guide.displayHeight * .47;
      const linked = state.method === "guide" && Math.abs(actor.x - guide.x) <= width * .15 && Math.abs(actor.y - guide.y) <= height * .08;
      const endX = actor.x - side * actor.displayWidth * .25;
      const endY = actor.y - actor.displayHeight * .49;
      if (linked && performance?.active === "guide") this.cordSignalAt ??= time;
      else this.cordSignalAt = undefined;
      const elapsed = this.cordSignalAt === undefined ? Infinity : time - this.cordSignalAt;
      // Two pulls in the first beat, then slack while Lu Chi answers.
      const pull = elapsed < 700 ? Math.sin(Math.PI * elapsed / 350) ** 2 : 0;
      const slack = (29 - 22 * pull) * unit;
      // Drape two uneven folds below the grip, with a short loose end.
      for (const [weight, color, offset] of cordStrands) {
        g.lineStyle(weight * unit, color, 1);
        const top = y + offset * unit;
        g.beginPath();
        g.moveTo(x, top);
        for (const [dx, dy] of cordFolds) g.lineTo(x + dx * side * unit, top + dy * unit);
        if (linked) {
          g.moveTo(x, top);
          for (let i = 1; i <= 18; i++) {
            const t = i / 18;
            g.lineTo(x + (endX - x) * t, top + (endY - y) * t + 4 * t * (1 - t) * slack);
          }
        }
        g.strokePath();
      }
    }
    private drawPreparation(time: number) {
      if (!this.preparation) return;
      const g = this.preparation.clear();
      if (config.sceneKey === "shrine" && state.method === "guide" && !state.rescued) this.drawReturnCord(g, time);
      if (config.sceneKey !== "apothecary") return;
      this.drawReturnCord(g, time);
      if (!state.prepared) return;
      if (state.method === "medicine") {
        // Warm vapor rises from the actual furnace in the pharmacy background.
        for (let i = 0; i < 7; i++) {
          const phase = config.reduced ? i / 7 : ((time / 2200 + i / 7) % 1);
          g.fillStyle(0xe8d5ae, (1 - phase) * .18);
          g.fillEllipse(width * .17 + Math.sin(phase * 5 + i) * 9 * unit,
            height * .44 - phase * 100 * unit, (10 + phase * 18) * unit, 9 * unit);
        }
        g.fillStyle(0xf9bf63, .12);
        g.fillEllipse(width * .17, height * .52, 55 * unit, 28 * unit);
      } else if (state.method === "ward") {
        if (performance?.active === "ward") {
          this.bellSignalAt ??= time;
          drawBellResonance(g, this.bell, unit, time - this.bellSignalAt);
        } else {
          this.bellSignalAt = undefined;
        }
        if (actor) {
          const shoulderY = actor.y - actor.displayHeight * .70;
          g.lineStyle(2 * unit, 0xddeac7, .65);
          for (const side of [-1, 1]) {
            const edge = actor.x + side * actor.displayWidth * .18;
            g.beginPath();
            g.moveTo(edge - side * 8 * unit, shoulderY - 6 * unit);
            g.lineTo(edge, shoulderY);
            g.lineTo(edge + side * 5 * unit, shoulderY + 17 * unit);
            g.strokePath();
          }
        }
      }
    }
    preload() {
      this.load.image("backdrop", config.image);
      this.load.image("hero", config.hero);
      if (config.sceneKey === "ferry" && config.hideSceneProps && !config.reduced)
        this.load.spritesheet("luchi-walk", "/art/scene2d/luchi-walk.png", { frameWidth:384, frameHeight:512 });
      if (config.sceneKey === "ferry" && config.hideSceneProps && config.heroCharacter === "hero-male-youth" && !config.reduced) {
        this.load.image("look-up", characterArt(config.heroCharacter, "awaken"));
        this.load.spritesheet("pouch-reach", youthDailyAtlas, { frameWidth:512, frameHeight:512 });
      }
      if(config.sceneKey === "apothecary")this.load.image("wenheng", "/art/characters/wenheng.webp");
      if(config.sceneKey === "apothecary" || config.sceneKey === "shrine") this.load.spritesheet("opening-people", "/art/scene2d/opening-people-v1.png", {frameWidth:627,frameHeight:1254});
      if(config.heroSequence && (config.sceneKey === "apothecary" || config.sceneKey === "shrine")) this.load.spritesheet("hero-sequence",config.heroSequence.url,{frameWidth:config.heroSequence.frameWidth,frameHeight:config.heroSequence.frameHeight});
      if (config.heroWalk) this.load.spritesheet("hero-walk", config.heroWalk.url, { frameWidth: config.heroWalk.frameWidth, frameHeight: config.heroWalk.frameHeight });
      if (config.heroAction) this.load.image("hero-action", config.heroAction);
      for (const o of config.objects) if (o.art) this.load.image(o.id, o.art);
    }
    create() {
      if (destroyed) return;
      current = this;
      if (this.textures.exists("backdrop")) {
        const backdrop = this.add
          .image(width / 2, height / 2, "backdrop")
          .setDepth(-10);
        backdrop.setScale(
          Math.max(width / backdrop.width, height / backdrop.height),
        );
        // The red-rope trail enters along the central stone path, not the left cliff.
        // Keep the foot attached to the painted road when cover crops a narrow viewport.
        if (config.sceneKey === "forest" && floor) {
          floor = coveredWalkArea(width, height, backdrop.width, backdrop.height, floor);
          if (!config.entry) Object.assign(position, coveredArtworkPoint(width, height, backdrop.width, backdrop.height, {x:56,y:84}));
          const anchor = { x: position.x / width * 100, y: position.y / height * 100 };
          const safe = planWalkWithin(floor, anchor, anchor)[0];
          if (safe) Object.assign(position, { x: safe.x / 100 * width, y: safe.y / 100 * height });
        }
      }
      this.add
        .rectangle(width / 2, height / 2, width, height, 0x061c20, 0.06)
        .setDepth(-9);
      for (const o of config.objects) {
        if (!o.art || !this.textures.exists(o.id)) continue;
        const x = ((o.foot?.x ?? o.x) * width) / 100,
          y = ((o.foot?.y ?? o.y) * height) / 100;
        const scale = groundScale(y, height);
        const person = o.id === "luchi" || o.id === "exit";
        const propShadow = this.add
          .ellipse(
            x,
            y - 2 * unit,
            (person ? 72 : 52) * unit * scale,
            12 * unit * scale,
            0x061917,
            0.48,
          )
          .setDepth(y - 2);
        const art = this.add.image(x, y, o.id).setOrigin(0.5, 1).setDepth(y);
        sceneProps.push(art, propShadow);
        if (o.id === "luchi" && config.sceneKey === "ferry") ferryShadow = propShadow;
        art.setScale(((person ? 230 : 90) * unit * scale) / art.height);
        if(person)people.set(o.id,art);
        if(o.id === "herbs") shrineHerbs = art;
      }
      if(this.textures.exists("opening-people")) {
        if(config.sceneKey === "apothecary") {
          const npc=this.add.image(width*.22,height*.72,"wenheng").setOrigin(.5,.99).setDepth(height*.72);
          npc.setScale(230 * unit / (npc.height * .97));people.set("medicine",npc);
        }
        if(config.sceneKey === "shrine") {
          rescuedWorker=this.add.image(width*.34,height*.80,"opening-people",1).setOrigin(.5,.99).setDepth(height*.80);
          rescuedWorker.setScale(215 * unit / (rescuedWorker.height*.97));people.set("worker",rescuedWorker);
        }
      }
      if (config.gate) {
        const gate = shrineGateCenter(width, height);
        ring = this.add
          .circle(gate.x, gate.y, 106 * unit)
          .setDepth(0);
      }
      if (this.textures.exists("hero")) {
        readiness = this.add.ellipse(
          position.x,
          position.y,
          94 * unit,
          20 * unit,
          0xe9ca83,
          0.3,
        );
        shadow = this.add.ellipse(
          position.x,
          position.y,
          80 * unit,
          15 * unit,
          0x04100e,
          0.55,
        );
        actor = this.add
          .sprite(position.x, position.y, "hero")
          .setOrigin(0.5, 1);
        motion.reset(position);
        placeActor();
      }
      if (!config.reduced) {
        this.weather = this.add.graphics().setDepth(height + 1);
        this.cameras.main.fadeIn(260, 7, 21, 22);
      }
      this.preparation = this.add.graphics().setDepth(height);
      this.drawPreparation(0);
      applyState();
      performance=createActionPlayer(this,{initial:state,reduced:()=>config.reduced || !!environment?.reduced() || document.hidden,width,height,unit,sceneKey:config.sceneKey,
        hero:actor,worker:rescuedWorker,shadow,onCaption:config.onPerformance,
        restore:(sequence,reason)=>{
          if(sequence === "rescue" && reason !== "disposed" && reason !== "replaced") motion.reset({x:width*.41,y:height*.82});
          actor?.setTexture("hero");placeActor();applyState();}});
      const bounds: StagePersonBounds = {};
      for (const [id, person] of people) {
        const body = person.getBounds();
        bounds[id] = {
          left: body.x / width * 100 + "%",
          top: body.y / height * 100 + "%",
          width: body.width / width * 100 + "%",
          height: body.height / height * 100 + "%",
        };
      }
      onReady(bounds);
      if (document.hidden) this.game.loop.sleep();
    }
    update(time: number, delta: number) {
      motion.advance(delta);
      lift?.(delta);
      if (entrance?.(delta, state.basketSearched && !actorMoving)) {
        entrance = undefined;
        placeActor();
      }
      this.drawPreparation(time);
      if (!this.weather) return;
      const g = this.weather.clear();
      breathBack?.clear();
      if (environment?.reduced() || document.hidden) return;
      drawWeather(g, config.sceneKey, time, state.rescued);
      if (config.sceneKey === "ferry" || config.sceneKey === "invitation") {
        if (state.firstBreath && actor && breathElapsed < breathDuration) {
          breathBack ??= this.add.graphics();
          breathBack.setDepth(actor.depth-1);
          breathElapsed = Math.min(breathDuration, breathElapsed+delta);
          drawFirstBreath(breathBack,g,breathElapsed,actor.x,actor.y,actor.displayHeight,motion.snapshot.facing);
        }
        // Deterministic, sparse rain; render time is never a world clock.
        g.lineStyle(Math.max(1, unit), 0xb8d3d2, 0.13);
        for (let i = 0; i < 24; i++) {
          const x = (i * 137 + time * 0.018) % width;
          const y = (i * 83 + time * 0.18) % height;
          g.lineBetween(x, y, x - 5 * unit, y + 15 * unit);
        }
      } else if (config.sceneKey === "forest") {
        g.fillStyle(0xc0d6d1, 0.025);
        for (let i = 0; i < 4; i++)
          g.fillEllipse(
            width * (0.15 + i * 0.25) + Math.sin(time / 5000 + i) * 22 * unit,
            height * (0.55 + (i % 2) * 0.12),
            width * 0.45,
            90 * unit,
          );
      }
    }
  }
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width,
    height,
    backgroundColor: "#102823",
    banner: false,
    audio: { noAudio: true },
    fps: { target: 30 },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: OpeningStage,
  });
  const visibility = () => {
    if (document.hidden) game.loop.sleep();
    else game.loop.wake();
  };
  environment = observeActionEnvironment(() => {
    lift?.(Infinity);
    breathElapsed = breathDuration;
    motion.cancel();
    performance?.skip();
    // The game loop sleeps in a background tab. Resume the same exchange on return.
    if (!document.hidden) {
      entrance?.(Infinity);
      entrance = undefined;
    }
  });
  document.addEventListener("visibilitychange", visibility);
  function stopWalking() { motion.cancel(); }
  function walkTo(x: number, y: number, faceX?: number) {
    if (destroyed || document.hidden) return;
    lift?.(Infinity);
    performance?.skip();
    const route = floor ? planWalkWithin(floor, {x:position.x / width * 100,y:position.y / height * 100}, {x,y}) : [];
    if (!route.length) return;
    const points = route.map(p => ({x:p.x / 100 * width,y:p.y / 100 * height}));
    // The route planner may project the current point back onto the reviewed floor.
    motion.reset(points[0]!);
    motion.approach({path:points.slice(1).length ? points.slice(1) : points,
      faceX:faceX === undefined ? undefined : faceX / 100 * width,
      instant:!actor || !current?.textures.exists('hero-walk') || config.reduced || environment?.reduced()});
  }
  return {
    move(x,y) {
      const point=approachPoint(width,height,x,y);
      walkTo(point.x / width * 100,point.y / height * 100,x);
    },
    walkTo,
    liftPouch(show) {
      if (!actor || !current?.textures.exists("pouch-reach") || environment?.reduced() || document.hidden) return;
      const foot = ferryArrivalFoot();
      // A fast click from across the bank must not pull the bundle towards a distant actor.
      if (Math.abs(position.x / width * 100 - foot.x) > 1 || Math.abs(position.y / height * 100 - foot.y) > 1) return;
      const hero = actor;
      const size = hero.displayHeight;
      // The third daily pose reaches to the ground. Exclude the gathering basket
      // on the right of its cell and pivot at the planted foot.
      const kneel = current.add.image(position.x, position.y, "pouch-reach", 2)
        .setOrigin(.425, .969).setCrop(0, 0, 352, 512)
        .setScale(size / 461).setDepth(hero.depth);
      let elapsed = 0;
      lift = delta => {
        elapsed += delta;
        const frame = pouchLiftFrame(elapsed);
        if (frame.done) {
          lift = undefined;
          kneel.destroy();
          hero.setAlpha(1);
          show();
          return;
        }
        hero.setAlpha(1 - frame.reach);
        kneel.setAlpha(frame.reach).setAngle(-9 * frame.lift)
          .setPosition(position.x + size * (.055 * frame.carry - .015), position.y);
        show(frame);
      };
      lift(0);
    },
    lookAtSword(gaze) {
      if (!actor) return;
      if (!gaze) {
        actor.setAngle(0);
        if (actor.texture.key === "look-up") {
          motion.approach({ path: [position], faceX: width * .66, instant: true });
        }
        return;
      }
      if (motion.snapshot.moving || environment?.reduced() || config.reduced || document.hidden) return;
      if (!current?.textures.exists("look-up")) {
        actor.setFlipX(actorAppearance(config.heroCharacter ?? "hero-male-qi", "idle", gaze.direction).flipX);
        return;
      }
      actor.stop().setTexture("look-up").setFlipX(gaze.direction < 0).setAngle(gaze.tilt);
      placeActor();
    },
    playFerryEntrance(report) {
      const guide = people.get("luchi");
      if (!guide || !ferryShadow || config.reduced || environment?.reduced()) return false;
      if (!current?.textures.exists("luchi-walk")) return false;
      entrance = approachFerry(guide, ferryShadow, width, height, phase => {
        if (phase === "call" && !actorMoving && !state.basketSearched)
          motion.approach({ path:[position], faceX:guide.x, instant:true });
        report(phase);
      });
      return true;
    },
    playFirstBreath(){ if(!config.reduced && !environment?.reduced() && !document.hidden) breathElapsed=0; },
    skipPerformance(){lift?.(Infinity);breathElapsed=breathDuration; performance?.skip();},
    getPosition(){return {x:position.x / width * 100,y:position.y / height * 100};},
    setKeyboardFocus(id) {
      const art = id === "herbs" ? shrineHerbs : id ? people.get(id) : undefined;
      if (art === keyboardArt) return;
      keyboardArt?.setBlendMode(Phaser.BlendModes.NORMAL);
      keyboardArt = art;
      keyboardArt?.setBlendMode(Phaser.BlendModes.SCREEN);
    },
    focus(id){
      for(const [key,person] of people){
        person.clearTint();
        if(key===id){ person.setTint(0xffedc5);
          if(!config.reduced && current){current.tweens.killTweensOf(person);person.setAngle(0);current.tweens.add({targets:person,angle:2,duration:140,yoyo:true,onComplete:()=>person.setAngle(0)});}
        }
      }
    },
    nudge(x,y){walkTo(position.x / width * 100+x,position.y / height * 100+y);},
    skipWalk(){motion.skip();},
    stop:stopWalking,
    settle(calm) {
      settled = calm;
      applyState();
    },
    sync(next) {
      if (!next.firstBreath) breathElapsed=breathDuration;
      const justRescued = !state.rescued && next.rescued;
      const changed =
        (!state.prepared && next.prepared) || (!state.rescued && next.rescued);
      if (changed) stopWalking();
      state = { ...next };
      applyState();
      // A single dispersing ring only after the persisted rescue transition.
      // Loading an already rescued save does not replay it.
      if (justRescued && current && config.gate && !config.reduced) {
        const gate = shrineGateCenter(width, height);
        const release = current.add.circle(gate.x, gate.y, 106 * unit)
          .setStrokeStyle(3 * unit, 0xe6d7a4, .8).setDepth(height);
        current.tweens.add({ targets: release, scale: 1.6, alpha: 0, duration: 700,
          onComplete: () => release.destroy() });
      }
      performance?.sync(next);
    },
    destroy() {
      if (destroyed) return;
      lift?.(Infinity);
      stopWalking();
      destroyed = true;
      motion.dispose(); environment?.dispose();
      document.removeEventListener("visibilitychange", visibility);
      performance?.dispose();
      performance=undefined;
      game.destroy(true);
      current = undefined;
      actor = undefined;
      shadow = undefined;
      readiness = undefined;
      ring = undefined;
    },
  };
}
