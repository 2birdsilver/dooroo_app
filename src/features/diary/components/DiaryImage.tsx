import React,{useState,useEffect} from 'react';
import {Image,View,Platform} from 'react-native';
export default function DiaryImage({uri,flush=false}:{uri:string;flush?:boolean}){
 const [ratio,setRatio]=useState(1);
 const [width,setWidth]=useState(0);
 useEffect(()=>{let active=true;setRatio(1);Image.getSize(uri,(w,h)=>{if(active&&w>0&&h>0)setRatio(w/h)},()=>{});return()=>{active=false}},[uri]);
 if(Platform.OS==='web')return <View style={{width:'100%',alignSelf:'stretch',overflow:'hidden',borderRadius:flush?0:10}}>{React.createElement('img',{src:uri,alt:'',style:{display:'block',width:'100%',height:'auto',maxWidth:'none',margin:0,padding:0,border:0}})}</View>;
 return <View style={{alignSelf:'stretch',width:'100%',overflow:'hidden',borderRadius:flush?0:10}} onLayout={e=>setWidth(e.nativeEvent.layout.width)}>
 <Image key={uri} source={{uri,cache:'default'}} onLoad={e=>{const source=e.nativeEvent.source;if(source?.width>0&&source?.height>0)setRatio(source.width/source.height)}} style={{width:width||'100%',height:width?width/ratio:undefined,aspectRatio:ratio,alignSelf:'stretch'}} resizeMode="cover"/>
 </View>;
}
