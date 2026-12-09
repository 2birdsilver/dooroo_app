import React,{useState,useEffect} from 'react';
import {Image,View} from 'react-native';
export default function DiaryImage({uri,flush=false}:{uri:string;flush?:boolean}){
 const [ratio,setRatio]=useState(1);
 const [width,setWidth]=useState(0);
 useEffect(()=>{setRatio(1)},[uri]);
 return <View style={{alignSelf:'stretch',width:'100%',overflow:'hidden',borderRadius:flush?0:10}} onLayout={e=>setWidth(e.nativeEvent.layout.width)}>
 <Image key={uri} source={{uri,cache:'default'}} onLoad={e=>{const source=e.nativeEvent.source;if(source?.width>0&&source?.height>0)setRatio(source.width/source.height)}} style={{width:width||'100%',height:width?width/ratio:undefined,aspectRatio:ratio,alignSelf:'stretch'}} resizeMode="contain"/>
 </View>;
}
