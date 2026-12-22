import React,{useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,AppState,Easing,Platform,View} from 'react-native';
import * as SecureStore from 'expo-secure-store';
const key='dooroo-season-motion';
let enabled=true;const listeners=new Set<(v:boolean)=>void>();
function publish(v:boolean){enabled=v;listeners.forEach(fn=>fn(v))}
let loaded=false;
async function load(){if(loaded)return;loaded=true;try{const v=Platform.OS==='web'?globalThis.localStorage?.getItem(key):await SecureStore.getItemAsync(key);if(v==='false')publish(false)}catch{}}
export function useSeasonMotion(){const [value,setValue]=useState(enabled);useEffect(()=>{listeners.add(setValue);void load();return()=>{listeners.delete(setValue)}},[]);return value}
export function setSeasonMotion(v:boolean){publish(v);try{if(Platform.OS==='web')globalThis.localStorage?.setItem(key,String(v));else void SecureStore.setItemAsync(key,String(v)).catch(()=>{})}catch{}}
type Season='SPRING'|'SUMMER'|'AUTUMN'|'WINTER'|'CHRISTMAS';
const seasons:Record<Season,{colors:string[];duration:number}>={SPRING:{colors:['#d58da5','#f1b9c9','#a86b81'],duration:12500},SUMMER:{colors:['#65994f','#477b3d','#a0b85e'],duration:13500},AUTUMN:{colors:['#b98150','#bd683c','#c89b52'],duration:11500},WINTER:{colors:['#8da4bd','#a9c1d9','#597b9b'],duration:15000},CHRISTMAS:{colors:['#38634c','#a94343','#bd9445'],duration:13000}};
function Leaf({color,angle=0,size=12}:{color:string;angle?:number;size?:number}){return <View style={{width:size,height:size*.55,backgroundColor:color,borderTopLeftRadius:size,borderBottomRightRadius:size,transform:[{rotate:angle+'deg'}]}}><View style={{position:'absolute',left:2,right:2,top:size*.27,height:.7,backgroundColor:'#ffffff66'}}/></View>}
function Flower({color,size=14}:{color:string;size?:number}){return <View style={{width:size,height:size}}>{Array.from({length:5},(_,i)=><View key={i} style={{position:'absolute',width:size*.38,height:size*.48,borderRadius:size*.24,backgroundColor:color,left:size*.31+Math.sin(i*2*Math.PI/5)*size*.27,top:size*.26-Math.cos(i*2*Math.PI/5)*size*.27,transform:[{rotate:i*72+'deg'}]}}/>)}<View style={{position:'absolute',left:size*.39,top:size*.39,width:size*.22,height:size*.22,borderRadius:size,backgroundColor:'#e7bb72'}}/></View>}
function Snow({color,size=13}:{color:string;size?:number}){return <View style={{width:size,height:size,alignItems:'center',justifyContent:'center'}}>{[0,60,120].map(a=><View key={a} style={{position:'absolute',width:size,height:1.2,backgroundColor:color,borderRadius:1,transform:[{rotate:a+'deg'}]}}/>)}</View>}
function Star({color,size=10}:{color:string;size?:number}){return <View style={{width:size,height:size,alignItems:'center',justifyContent:'center'}}><View style={{position:'absolute',width:2,height:size,backgroundColor:color,borderRadius:2}}/><View style={{position:'absolute',width:size,height:2,backgroundColor:color,borderRadius:2}}/></View>}
function Pine({color}:{color:string}){return <View style={{width:30,height:23}}><View style={{position:'absolute',left:2,top:11,width:27,height:1.5,backgroundColor:color,transform:[{rotate:'-12deg'}]}}/>{Array.from({length:5},(_,i)=><React.Fragment key={i}><View style={{position:'absolute',left:3+i*5,top:3,width:1.5,height:12,backgroundColor:color,transform:[{rotate:'-42deg'}]}}/><View style={{position:'absolute',left:3+i*5,top:10,width:1.5,height:11,backgroundColor:color,transform:[{rotate:'42deg'}]}}/></React.Fragment>)}</View>}
function Motif({theme,color,index=0}:{theme:Season;color:string;index?:number}){if(theme==='SPRING')return <Flower color={color} size={12+index%3*3}/>;if(theme==='WINTER'||theme==='CHRISTMAS')return index%3===2?<Star color={color}/>:<Snow color={theme==='CHRISTMAS'?'#9eb4bc':color} size={10+index%3*3}/>;return <Leaf color={color} size={12+index%3*3} angle={index%2?25:-25}/>}
export function SeasonalDecoration({theme}:{theme:string}){
 const kind=theme as Season;const season=seasons[kind];const motion=useSeasonMotion();const [active,setActive]=useState(AppState.currentState==='active');const [reduced,setReduced]=useState(true);
 const tracks=useRef([new Animated.Value(0),new Animated.Value(0),new Animated.Value(0)]).current;
 useEffect(()=>{let alive=true;void AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(alive)setReduced(v)}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);const app=AppState.addEventListener('change',v=>setActive(v==='active'));return()=>{alive=false;sub.remove();app.remove()}},[]);
 const running=!!season&&motion&&active&&!reduced;
 useEffect(()=>{if(!running||!season)return;const loops=tracks.map((v,i)=>{v.setValue(0);return Animated.loop(Animated.timing(v,{toValue:1,duration:season.duration+i*2300,easing:Easing.linear,useNativeDriver:Platform.OS!=='web',isInteraction:false}))});loops.forEach(l=>l.start());return()=>{loops.forEach(l=>l.stop());tracks.forEach(v=>v.setValue(0))}},[theme,running,tracks]);
 if(!season)return null;
 return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={{height:58,width:'100%',overflow:'hidden'}}>
 <View style={{position:'absolute',left:0,right:0,top:5,height:32,flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
 {[0,1].map(side=><View key={side} style={{width:94,height:32,transform:[{scaleX:side?-1:1}]}}>
 <View style={{position:'absolute',left:0,top:15,width:86,height:1.2,backgroundColor:kind==='CHRISTMAS'?'#647658':season.colors[0],opacity:.65,transform:[{rotate:'12deg'}]}}/>
 {[0,1,2].map(i=><View key={i} style={{position:'absolute',left:i*26,top:3+i*3,transform:[{rotate:(i*14-12)+'deg'}]}}>{kind==='CHRISTMAS'?<Pine color={season.colors[0]}/>:<Motif theme={kind} color={season.colors[i]} index={i}/>}</View>)}
 {kind==='CHRISTMAS'&&[0,1,2].map(i=><View key={i} style={{position:'absolute',left:12+i*25,top:18+i*2,width:5,height:5,borderRadius:3,backgroundColor:'#a94343'}}/>)}
 </View>)}
 </View>
 {kind==='CHRISTMAS'&&<View style={{position:'absolute',top:13,left:'29%',right:'29%',height:24,flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderTopWidth:1,borderColor:'#64765866'}}>{Array.from({length:5},(_,i)=><Animated.View key={i} style={{width:7,height:9,borderRadius:5,backgroundColor:i%2?'#a94343':'#d9b66b',opacity:running?tracks[i%3].interpolate({inputRange:[0,.3,.65,1],outputRange:[.35,1,.45,.35]}):.75,transform:[{translateY:3+i%2*4}]}}/>)}</View>}
 {running&&Array.from({length:8},(_,i)=>{const v=tracks[i%3];const side=i<4;const lane=i%4;const sparkle=(kind==='CHRISTMAS'||kind==='SUMMER')&&i%3===2;return <Animated.View key={i} style={{position:'absolute',top:0,...(side?{left:8+lane*19}:{right:8+lane*19}),opacity:v.interpolate({inputRange:[0,.2,.55,.8,1],outputRange:[0,.35,.5,.3,0]}),transform:[{translateY:v.interpolate({inputRange:[0,.5,1],outputRange:sparkle?[15,25,15]:[-18-lane*4,24-lane*2,66]})},{translateX:v.interpolate({inputRange:[0,.5,1],outputRange:[0,side?10:-10,0]})},{rotate:v.interpolate({inputRange:[0,1],outputRange:['-20deg','55deg']})},{scale:v.interpolate({inputRange:[0,.5,1],outputRange:sparkle?[.6,1.2,.6]:[.85,1,.9]})}]}}>{sparkle?<Star color={kind==='CHRISTMAS'?'#bd9445':'#a0b85e'}/>:<Motif theme={kind} color={season.colors[i%3]} index={i}/>}</Animated.View>})}
 </View>
}
