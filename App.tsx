import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
export default function App() {
  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <Text style={s.logo}>dooroo</Text>
    <View style={s.card}><Text style={s.title}>나의 미니홈피</Text><Text style={s.body}>소중한 하루를 기록하는 공간</Text></View>
    <View style={s.card}><Text style={s.title}>나의 기록</Text><Text style={s.body}>아직 작성된 일기가 없어요.</Text></View>
    <Text style={s.footer}>미니홈피 · 일기 · 캘린더 · 그룹 · 방명록</Text>
  </ScrollView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:'#f6f7f2'},content:{width:'100%',maxWidth:720,alignSelf:'center',padding:24,paddingTop:64,gap:20},logo:{fontSize:36,fontWeight:'700',color:'#52765b'},card:{backgroundColor:'#fff',padding:24,borderRadius:18,gap:10},title:{fontSize:22,fontWeight:'600',color:'#24382b'},body:{fontSize:15,color:'#657268'},footer:{fontSize:13,color:'#657268',textAlign:'center'}});
