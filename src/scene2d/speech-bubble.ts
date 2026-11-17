import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';
type Anchor = {x:number;y:number};
/** Stage-local rectangle (top-left origin) that speech must never cover. */
export interface BubbleAvoid { left:number; top:number; right:number; bottom:number; }
const EDGE=16;
const GAP=16;
/** Speaker line and padding around the scrollable quote. */
const CHROME=66;
/** Longest reading width for a spoken line; narrow stages keep the same margins. */
export const BUBBLE_WIDTH=460;
/** Ceiling for the quote body; the card grows upward before it starts to scroll. */
const BUBBLE_MAX_CONTENT=380;
const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value));
/** Converts the same actor/hotspot space into a bounded bubble and an exact tail.
 *  When an action panel is open, the quote yields to it instead of covering its controls. */
export function speechBubbleStyle(point: Anchor, width=1280, height=720, avoid?: BubbleAvoid) {
  const bubbleWidth=Math.min(BUBBLE_WIDTH,width-32);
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
  return {
    '--bubble-left': `${left}px`,
    '--bubble-bottom': `${bottom}px`,
    '--bubble-tail': `${clamp(x-left,16,bubbleWidth-32)}px`,
    '--bubble-width': `${bubbleWidth}px`,
    '--bubble-content-height': `${content}px`,
    // Dialogue controls need their own row; keep long skipped text inside the scene.
    '--bubble-dialogue-height': `${Math.max(56, height-bottom-CHROME-44-EDGE)}px`,
  };
}
/** Measures the scene and the optional interactive panel so the quote stays clear of it. */
export function useSpeechBubble(
  root:Ref<HTMLElement|undefined>,
  point:()=>Anchor|undefined,
  avoid?:()=>HTMLElement|undefined|null,
) {
  const size=ref({width:1280,height:720});
  const reserved=ref<BubbleAvoid>();
  let observer:ResizeObserver|undefined;
  let panelObserver:ResizeObserver|undefined;
  const measure=()=>{
    const stage=root.value;
    if(!stage?.clientWidth||!stage.clientHeight)return;
    size.value={width:stage.clientWidth,height:stage.clientHeight};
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
    }
  });
  onBeforeUnmount(()=>{observer?.disconnect();panelObserver?.disconnect();});
  return computed(()=>point()?speechBubbleStyle(point()!,size.value.width,size.value.height,reserved.value):undefined);
}
