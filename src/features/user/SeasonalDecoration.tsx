import React,{useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,AppState,Easing,Platform,Text,View} from 'react-native';
import * as SecureStore from 'expo-secure-store';
const key='dooroo-season-motion';
let enabled=true;const listeners=new Set<(v:boolean)=>void>();
function publish(v:boolean){enabled=v;listeners.forEach(fn=>fn(v))}
let loaded=false;
async function load(){if(loaded)return;loaded=true;try{const v=Platform.OS==='web'?globalThis.localStorage?.getItem(key):await SecureStore.getItemAsync(key);if(v==='false')publish(false)}catch{}}
export function useSeasonMotion(){const [value,setValue]=useState(enabled);useEffect(()=>{listeners.add(setValue);void load();return()=>{listeners.delete(setValue)}},[]);return value}
export function setSeasonMotion(v:boolean){publish(v);try{if(Platform.OS==='web')globalThis.localStorage?.setItem(key,String(v));else void SecureStore.setItemAsync(key,String(v)).catch(()=>{})}catch{}}
const seasons:Record<string,{glyphs:string[];colors:string[];duration:number}> = {
 SPRING:{glyphs:['❀','✿','❀','·'],colors:['#d58da5','#e8a9ba','#b86e8c'],duration:12500},
 SUMMER:{glyphs:['❧','🍃','✧','❧'],colors:['#65994f','#477b3d','#a0b85e'],duration:13500},
 AUTUMN:{glyphs:['🍂','🍁','❧','·'],colors:['#b98150','#bd683c','#c89b52'],duration:11500},
 WINTER:{glyphs:['❄','❅','·','❆'],colors:['#8da4bd','#a9c1d9','#597b9b'],duration:15000},
 CHRISTMAS:{glyphs:['❄','✧','✦','❅'],colors:['#8da4bd','#bd9445','#a94343','#38634c'],duration:13000}
};
export function SeasonalDecoration({theme}:{theme:string}){
 const season=seasons[theme];const motion=useSeasonMotion();const [active,setActive]=useState(AppState.currentState==='active');const [reduced,setReduced]=useState(true);
 const tracks=useRef([new Animated.Value(0),new Animated.Value(0),new Animated.Value(0)]).current;
 useEffect(()=>{let alive=true;void AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(alive)setReduced(v)}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);const app=AppState.addEventListener('change',v=>setActive(v==='active'));return()=>{alive=false;sub.remove();app.remove()}},[]);
 const running=!!season&&motion&&active&&!reduced;
 useEffect(()=>{if(!running||!season)return;const loops=tracks.map((v,i)=>{v.setValue(0);return Animated.loop(Animated.timing(v,{toValue:1,duration:season.duration+i*2300,easing:Easing.linear,useNativeDriver:Platform.OS!=='web',isInteraction:false}))});loops.forEach(l=>l.start());return()=>{loops.forEach(l=>l.stop());tracks.forEach(v=>v.setValue(0))}},[theme,running,tracks]);
 if(!season||(!running&&theme!=='CHRISTMAS'))return null;
 return <View pointerEvents="none" accessible={false} style={{height:52,width:'100%',overflow:'hidden',alignItems:'center',justifyContent:'center'}}>
 {theme==='CHRISTMAS'&&<View style={{flexDirection:'row',alignItems:'center',gap:12}}><Text style={{color:'#bd9445',fontSize:12}}>✧</Text><Text style={{fontSize:23}}>🎄</Text><Text style={{color:'#bd9445',fontSize:12}}>✧</Text></View>}
 {running&&Array.from({length:10},(_,i)=>{
 const v=tracks[i%3];const side=i<5;const lane=i%5;const phase=(i%3)*.12;const sparkle=(theme==='CHRISTMAS'||theme==='SUMMER')&&i%3===2;
 const inputRange=[0,phase+.12,.48,.78,1];
 return <Animated.Text key={i} style={{position:'absolute',top:0,...(side?{left:4+lane*15}:{right:4+lane*15}),fontSize:10+(i%4)*2,color:season.colors[i%season.colors.length],opacity:v.interpolate({inputRange,outputRange:sparkle?[0,.22,.52,.16,0]:[0,.32,.43,.30,0]}),transform:[{translateY:v.interpolate({inputRange:[0,.5,1],outputRange:sparkle?[12+lane*3,8+lane*3,12+lane*3]:[-18-lane*6,18-lane*2,65]})},{translateX:v.interpolate({inputRange:[0,.33,.66,1],outputRange:[0,side?9:-9,side?-4:4,side?12:-12]})},{rotate:v.interpolate({inputRange:[0,1],outputRange:[i%2?'−20deg'.replace('−','-'):'15deg',i%2?'55deg':'-45deg']})},{scale:v.interpolate({inputRange:[0,.5,1],outputRange:sparkle?[.65,1.25,.65]:[.85,1,.9]})}]}}>{season.glyphs[i%season.glyphs.length]}</Animated.Text>})}
 </View>
}
