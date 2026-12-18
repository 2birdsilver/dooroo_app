import React from 'react';
import {View} from 'react-native';

export default function DiaryListSkeleton({color,own=false}:{color:string;own?:boolean}){
  return <View accessible accessibilityLabel="일기 목록 불러오는 중" accessibilityState={{busy:true}}>
    {Array.from({length:5},(_,i)=><View key={i} style={{gap:8,paddingVertical:14,borderBottomWidth:1,borderBottomColor:color}}>
      <View style={{flexDirection:'row',alignItems:'center',gap:14}}>
        <View style={{width:110,height:12,borderRadius:4,backgroundColor:color}}/>
        {own&&<><View style={{flex:1}}/><View style={{width:24,height:12,borderRadius:4,backgroundColor:color}}/><View style={{width:24,height:12,borderRadius:4,backgroundColor:color}}/></>}
      </View>
      <View style={{flexDirection:'row',gap:12,alignItems:'center'}}>
        <View style={{width:88,height:88,borderRadius:4,backgroundColor:color}}/>
        <View style={{flex:1,minWidth:0,gap:8}}>
          <View style={{flexDirection:'row',alignItems:'center',gap:6}}>
            <View style={{flex:1,height:17,borderRadius:4,backgroundColor:color}}/>
            <View style={{width:24,height:20,borderRadius:4,backgroundColor:color}}/>
          </View>
          <View style={{width:'80%',height:14,borderRadius:4,backgroundColor:color}}/>
        </View>
      </View>
    </View>)}
  </View>;
}
