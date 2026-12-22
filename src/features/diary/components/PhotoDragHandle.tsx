import React,{useRef,useState} from 'react';
import {PanResponder,View,Text} from 'react-native';
export default function PhotoDragHandle({index,count,onMove,disabled,color='#fff'}:{index:number;count:number;onMove:(from:number,to:number)=>void;disabled?:boolean;color?:string}){
 const [offset,setOffset]=useState(0);const [active,A]=useState(false);const current=useRef({index,count,onMove,disabled});current.current={index,count,onMove,disabled};
 const target=(dy:number)=>Math.max(0,Math.min(current.current.count-1,current.current.index+Math.round(dy/80)));
 const responder=useRef(PanResponder.create({onStartShouldSetPanResponder:()=>!current.current.disabled&&current.current.count>1,onMoveShouldSetPanResponder:()=>!current.current.disabled&&current.current.count>1,onPanResponderGrant:()=>{A(true);setOffset(0)},onPanResponderMove:(_,gesture)=>setOffset(gesture.dy),onPanResponderRelease:(_,gesture)=>{A(false);setOffset(0);const from=current.current.index,to=target(gesture.dy);if(from!==to)current.current.onMove(from,to)},onPanResponderTerminate:()=>{A(false);setOffset(0)},onPanResponderTerminationRequest:()=>false})).current;
 return <View {...responder.panHandlers} accessible accessibilityLabel="사진 순서 변경" style={{minWidth:44,minHeight:40,justifyContent:'center',alignItems:'center',opacity:disabled||count<2?.4:1}}><Text style={{color,fontSize:active?13:22,fontWeight:'700'}}>{active?(target(offset)+1)+' / '+count:'☰'}</Text></View>;
}
