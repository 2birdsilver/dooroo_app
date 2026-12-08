import React,{useState,useEffect} from 'react';
import {Image} from 'react-native';
export default function DiaryImage({uri,flush=false}:{uri:string;flush?:boolean}){
 const [ratio,setRatio]=useState(1);
 useEffect(()=>{setRatio(1)},[uri]);
 return <Image source={{uri}} onLoad={e=>{const {width,height}=e.nativeEvent.source;if(width>0&&height>0)setRatio(width/height)}} style={{width:'100%',aspectRatio:ratio,borderRadius:flush?0:10}} resizeMode="contain"/>;
}
