import React,{useEffect,useRef,useState} from 'react';
import {Animated,PanResponder,View,Text,Platform,Keyboard} from 'react-native';
type Box={y:number;height:number};
type Drag={id:string;from:number;to:number;dy:number;boxes:Box[]};
type Props={ids:string[];disabled?:boolean;onMove:(from:number,to:number)=>void;onDragging:(active:boolean)=>void;render:(index:number,handle:React.ReactNode)=>React.ReactNode};
export default function PhotoDragList(props:Props){
 const latest=useRef(props);latest.current=props;
 const layouts=useRef<Record<string,Box>>({});
 const active=useRef<Drag|null>(null);const [drag,setDrag]=useState<Drag|null>(null);
 useEffect(()=>{if(Platform.OS!=='web'||!drag||typeof document==='undefined')return;const stop=(e:Event)=>e.preventDefault();const old=document.body.style.userSelect;document.body.style.userSelect='none';window.getSelection()?.removeAllRanges();document.addEventListener('selectstart',stop,true);document.addEventListener('dragstart',stop,true);return()=>{document.body.style.userSelect=old;document.removeEventListener('selectstart',stop,true);document.removeEventListener('dragstart',stop,true)}},[!!drag]);
 function begin(id:string){const p=latest.current;const from=p.ids.indexOf(id);const boxes=p.ids.map(k=>layouts.current[k]);if(p.disabled||from<0||boxes.some(b=>!b))return;Keyboard.dismiss();const d={id,from,to:from,dy:0,boxes};active.current=d;setDrag(d);p.onDragging(true);}
 function move(dy:number){const d=active.current;if(!d)return;const step=56;const offset=Math.sign(dy)*Math.floor(Math.abs(dy)/step);const to=Math.max(0,Math.min(d.boxes.length-1,d.from+offset));const next={...d,dy,to};active.current=next;setDrag(next);}
 function finish(commit:boolean){const d=active.current;active.current=null;setDrag(null);latest.current.onDragging(false);if(commit&&d&&d.from!==d.to&&latest.current.ids[d.from]===d.id)latest.current.onMove(d.from,d.to);}
 return <View style={{gap:14,overflow:'visible'}}>{props.ids.map((id,i)=>{let shift=0;if(drag){const h=drag.boxes[drag.from].height+14;if(i===drag.from)shift=drag.dy;else if(i>drag.from&&i<=drag.to)shift=-h;else if(i<drag.from&&i>=drag.to)shift=h;}return <Animated.View key={id} onLayout={e=>{layouts.current[id]={y:e.nativeEvent.layout.y,height:e.nativeEvent.layout.height};}} style={{transform:[{translateY:shift}],zIndex:drag?.id===id?100:0,elevation:drag?.id===id?8:0,opacity:drag?.id===id ? .95 : 1}}>{props.render(i,<Handle enabled={!props.disabled&&props.ids.length>1} onStart={()=>begin(id)} onMove={move} onEnd={finish}/>)}</Animated.View>})}</View>;
}
function Handle({enabled,onStart,onMove,onEnd}:{enabled:boolean;onStart:()=>void;onMove:(dy:number)=>void;onEnd:(commit:boolean)=>void}){
 const latest=useRef({enabled,onStart,onMove,onEnd});latest.current={enabled,onStart,onMove,onEnd};
 const responder=useRef(PanResponder.create({onStartShouldSetPanResponder:()=>latest.current.enabled,onMoveShouldSetPanResponder:()=>latest.current.enabled,onPanResponderGrant:()=>latest.current.onStart(),onPanResponderMove:(_,g)=>latest.current.onMove(g.dy),onPanResponderRelease:()=>latest.current.onEnd(true),onPanResponderTerminate:()=>latest.current.onEnd(false),onPanResponderTerminationRequest:()=>false})).current;
 return <View {...responder.panHandlers} accessible accessibilityLabel="사진을 끌어서 순서 변경" style={{minWidth:44,minHeight:40,flexDirection:'row',gap:3,justifyContent:'center',alignItems:'center',opacity:enabled?1:.4,...(Platform.OS==='web'?{userSelect:'none',touchAction:'none',cursor:enabled?'grab':'default'} as any:{})}}><Text selectable={false} style={{color:'#fff',fontSize:20,fontWeight:'700'}}>↕</Text><Text selectable={false} numberOfLines={1} style={{color:'#fff',fontSize:11,fontWeight:'600'}}>순서 변경</Text></View>;
}
