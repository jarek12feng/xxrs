import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';
type Anchor = {x:number;y:number};
/** Stage-local rectangle (top-left origin) that speech must never cover. */
export interface BubbleAvoid { left:number; top:number; right:number; bottom:number; }
const EDGE=16;
const GAP=16;
const TOP_OBSTACLES = '.game-hud, .journey > nav, .story-chapters';
const STAGE_HEADINGS = '.scene-heading, .narrative-heading';
/** Speaker line and padding around the scrollable quote. */
const CHROME=110;
const SIDE_CHROME = 108;
/** Longest reading width for a spoken line; narrow stages keep the same margins. */
export const BUBBLE_WIDTH=460;
/** Ceiling for the quote body; the card grows upward before it starts to scroll. */
const BUBBLE_MAX_CONTENT=380;
const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value));
/** Converts the same actor/hotspot space into a bounded bubble and an exact tail.
 *  When an action panel is open, the quote yields to it instead of covering its controls. */
export function speechBubbleStyle(point: Anchor, width=1280, height=720, avoid?: BubbleAvoid, safeTop=0, faceClearance=0, hudTop=safeTop, headingRight=width) {
  let bubbleWidth=Math.min(BUBBLE_WIDTH,width-32);
  const x=point.x*width/100, y=point.y*height/100;
  let left=clamp(x-bubbleWidth/2,EDGE,width-bubbleWidth-EDGE);
  let bottom=height-y+38;
  let content=clamp(y-60,90,BUBBLE_MAX_CONTENT);
  if(avoid){
    const bottomEdge=height-bottom;
    const topEdge=bottomEdge-content-CHROME;
    const overlaps=left<avoid.right+GAP&&left+bubbleWidth>avoid.left-GAP
      &&topEdge<avoid.bottom+GAP&&bottomEdge>avoid.top-GAP;
    if(overlaps){
      const leftOf=avoid.left-GAP-bubbleWidth;
      const rightOf=avoid.right+GAP;
      if(leftOf>=EDGE)left=leftOf;
      else if(rightOf+bubbleWidth<=width-EDGE)left=rightOf;
      else bottom=Math.max(bottom,height-avoid.top+GAP);
      // Only a relocated quote needs to shrink; an untouched one keeps the
      // height it would have had without a panel.
      content=Math.min(content,Math.max(100,height-bottom-CHROME-24));
    }
  }
  // Reserve the actual HUD/navigation height, including large text and wrapped tabs.
  if (safeTop > 0) {
    bottom = Math.min(bottom, height-safeTop-CHROME-100-GAP);
    content = Math.min(content, Math.max(56,height-bottom-safeTop-CHROME-GAP));
  }
  // A protected face can use a side position when the space above the
  // portrait is too shallow. Prefer enough room for a normal short turn.
  let tailSide = 'bottom';
  let tailTop = 0;
  let bodyLimit: number | undefined;
  const overlapsControls = avoid && left < avoid.right + GAP && left + bubbleWidth > avoid.left - GAP
    && height - bottom > avoid.top - GAP && height - bottom - CHROME - content < avoid.bottom + GAP;
  if (faceClearance && (height - bottom > y - 32 || overlapsControls)) {
    const topLimit = Math.max(EDGE, safeTop + GAP);
    const widths = faceClearance > 100 ? [340, 460, 290] : [460, 340, 270];
    const upperLeft = Math.max(avoid?.left ?? 0, headingRight + GAP, x + faceClearance);
    const abovePanel = avoid && avoid.left > width * .4
      ? [{left: upperLeft, width: Math.min(600, avoid.right - upperLeft, width - upperLeft - EDGE), side: 'left', above: true}]
      : [];
    const candidates = widths.map(value => Math.min(bubbleWidth, value)).flatMap(cardWidth => [
      { left: x + faceClearance, width: cardWidth, side: 'left', above: false },
      { left: x - faceClearance - cardWidth, width: cardWidth, side: 'right', above: false },
    ]);
    const fits = [...abovePanel, ...candidates].flatMap(card => {
      if (card.width < 260 || card.left < EDGE || card.left + card.width > width - EDGE) return [];
      const crossesPanel = avoid && card.left < avoid.right + GAP && card.left + card.width > avoid.left - GAP;
      const end = crossesPanel ? avoid.top - GAP : height - EDGE;
      // Keep a wide portrait's side card near the speaker's eye line so
      // raised scene markers above the actor remain available.
      const preferredTop = y - (faceClearance > 100 ? 60 : 130);
      const minimumBody = faceClearance > 100 ? 56 : 94;
      const top = card.above ? Math.max(EDGE, hudTop + GAP) : Math.max(topLimit, Math.min(preferredTop, end - SIDE_CHROME - minimumBody));
      const body = Math.min(220, end - top - SIDE_CHROME);
      return body < 56 ? [] : [{ ...card, top, body }];
    });
    const side = fits[0];
    if (side) {
      bubbleWidth = side.width;
      left = side.left;
      bodyLimit = side.body;
      bottom = height - side.top - SIDE_CHROME - side.body;
      tailTop = clamp(y - side.top, 28, 80);
      tailSide = side.side;
    }
  }
  return {
    '--bubble-left': `${left}px`,
    '--bubble-bottom': `${bottom}px`,
    '--bubble-tail': `${clamp(x-left,16,bubbleWidth-32)}px`,
    ...(tailSide === 'bottom' ? {} : {
      '--bubble-top': `${height - bottom - SIDE_CHROME - bodyLimit!}px`,
      '--bubble-tail-top': `${tailTop}px`,
      '--bubble-side': tailSide,
    }),
    '--bubble-width': `${bubbleWidth}px`,
    '--bubble-content-height': `${bodyLimit ?? content}px`,
    // Dialogue controls need their own row; keep long skipped text inside the scene.
    '--bubble-dialogue-height': `${bodyLimit ?? Math.max(56, height-bottom-safeTop-CHROME-44-EDGE)}px`,
  };
}
/** Measures the scene and the optional interactive panel so the quote stays clear of it. */
export function useSpeechBubble(
  root:Ref<HTMLElement|undefined>,
  point:()=>Anchor|undefined,
  avoid?:()=>HTMLElement|undefined|null,
  faceClearance = 0,
) {
  const size=ref({width:1280,height:720});
  const reserved=ref<BubbleAvoid>();
  const safeTop=ref(0);
  const hudTop = ref(0);
  const headingRight = ref(0);
  let observer:ResizeObserver|undefined;
  let panelObserver:ResizeObserver|undefined;
  const measure=()=>{
    const stage=root.value;
    if(!stage?.clientWidth||!stage.clientHeight)return;
    size.value={width:stage.clientWidth,height:stage.clientHeight};
    const stageBox=stage.getBoundingClientRect();
    const shell=stage.closest('.immersive-shell');
    let top = 0;
    let hud = 0;
    let right = 0;
    const obstacles = [
      ...stage.querySelectorAll(STAGE_HEADINGS),
      ...(stage.closest('.modal') ? [] : shell?.querySelectorAll(TOP_OBSTACLES) ?? []),
    ];
    obstacles.forEach(el=>{
      const rect=el.getBoundingClientRect();
      if(rect.width && rect.height && rect.bottom>stageBox.top && rect.top<stageBox.bottom) {
        const bottom = rect.bottom - stageBox.top + GAP;
        top = Math.max(top, bottom);
        if (el.matches(STAGE_HEADINGS)) right = Math.max(right, rect.right - stageBox.left);
        else hud = Math.max(hud, bottom);
      }
    });
    safeTop.value = top;
    hudTop.value = hud;
    headingRight.value = right;
    const panel=avoid?.();
    if(panel?.isConnected){
      const box=stage.getBoundingClientRect(), rect=panel.getBoundingClientRect();
      // Hidden panels report no box; they do not reserve space.
      if(box.width&&box.height&&rect.width&&rect.height){
        reserved.value={left:rect.left-box.left,top:rect.top-box.top,right:rect.right-box.left,bottom:rect.bottom-box.top};
        return;
      }
    }
    reserved.value=undefined;
  };
  const trackPanel=()=>{
    panelObserver?.disconnect();
    panelObserver=undefined;
    const panel=avoid?.();
    if(panel&&typeof ResizeObserver!=='undefined'){
      panelObserver=new ResizeObserver(measure);
      panelObserver.observe(panel);
    }
    measure();
  };
  if(avoid)watch(()=>avoid(),trackPanel,{immediate:true});
  onMounted(()=>{
    measure();
    if(typeof ResizeObserver!=='undefined'&&root.value){
      observer=new ResizeObserver(measure);
      observer.observe(root.value);
      root.value.querySelectorAll(STAGE_HEADINGS).forEach(el=>observer!.observe(el));
      if (!root.value.closest('.modal')) root.value.closest('.immersive-shell')?.querySelectorAll(TOP_OBSTACLES).forEach(el=>observer!.observe(el));
    }
  });
  onBeforeUnmount(()=>{observer?.disconnect();panelObserver?.disconnect();});
  return computed(()=>point()?speechBubbleStyle(point()!,size.value.width,size.value.height,reserved.value,safeTop.value,faceClearance,hudTop.value,headingRight.value):undefined);
}
