import React,{useRef,useState} from 'react';
import {View,Text,Pressable} from 'react-native';
import {WebView} from 'react-native-webview';
import editorHtml from './generatedEditor';
import {pickPhotos,uploadPhoto} from '../api/photoPicker';
import {useAuth} from '../../user/context/AuthContext';
export default function TiptapEditor({initialContent,onChange}:{initialContent:string;onChange:(html:string)=>void}){
 const ref=useRef<WebView>(null),initial=useRef(initialContent);
 const {session}=useAuth();
 const [ready,Ready]=useState(false),[busy,Busy]=useState(false),[error,ErrorText]=useState('');
 const command=(type:string,value?:string)=>ref.current?.injectJavaScript('window.doorooCommand('+JSON.stringify({type,value})+');true;');
 async function image(){if(!session||busy)return;Busy(true);ErrorText('');try{for(const p of (await pickPhotos()).slice(0,10)){command('image',await uploadPhoto(p,session.token));}}catch{ErrorText('사진 첨부에 실패했습니다.');}finally{Busy(false)}}
 return <View style={{borderWidth:1,borderColor:'#e8ddd0',borderRadius:12,overflow:'hidden'}}><View style={{flexDirection:'row',gap:16,padding:12}}>{[['bold','B'],['italic','I'],['underline','U']].map(([type,label])=><Pressable key={type} disabled={!ready||busy} onPress={()=>command(type)}><Text style={{fontWeight:type==='bold'?'bold':'normal',fontStyle:type==='italic'?'italic':'normal',textDecorationLine:type==='underline'?'underline':'none'}}>{label}</Text></Pressable>)}<Pressable disabled={!ready||busy} onPress={image}><Text>{busy?'업로드 중':'사진 첨부'}</Text></Pressable></View>{!!error&&<Text>{error}</Text>}<WebView ref={ref} source={{html:editorHtml}} originWhitelist={['*']} onShouldStartLoadWithRequest={r=>r.url==='about:blank'||r.url.startsWith('data:text/html')} javaScriptEnabled style={{height:420}} onMessage={e=>{try{const m=JSON.parse(e.nativeEvent.data);if(m.type==='ready'){command('init',initial.current);Ready(true);}else if(m.type==='change'&&typeof m.html==='string')onChange(m.html);}catch{}}}/></View>;
}
