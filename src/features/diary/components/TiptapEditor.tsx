import React from 'react';
import {TextInput,Text,View} from 'react-native';
export default function TiptapEditor({initialContent,onChange}:{initialContent:string;onChange:(html:string)=>void}){
return <View><Text>모바일 편집기 준비 중 · HTML 편집</Text><TextInput defaultValue={initialContent} onChangeText={onChange} multiline style={{minHeight:400,borderWidth:1,borderColor:'#e8ddd0',padding:16,textAlignVertical:'top'}}/></View>;
}
