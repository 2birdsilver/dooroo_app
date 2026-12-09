import React,{useRef,useState} from 'react';
import {View,Text,Pressable} from 'react-native';
import {WebView, type WebViewProps} from 'react-native-webview';
const EditorWebView = WebView as unknown as React.ComponentType<WebViewProps & React.RefAttributes<WebView>>;
import editorHtml from './generatedEditor';
export default function TiptapEditor({initialContent,onChange}:{initialContent:string;onChange:(html:string)=>void}){
 const ref=useRef<WebView>(null),initial=useRef(initialContent);
 const [ready,Ready]=useState(false);
 const command=(type:string,value?:string)=>ref.current?.injectJavaScript('window.doorooCommand('+JSON.stringify({type,value})+');true;');
 return <View style={{borderWidth:1,borderColor:'#e8ddd0',borderRadius:12,overflow:'hidden'}}><View style={{flexDirection:'row',gap:16,padding:12}}>{[['bold','B'],['italic','I'],['underline','U']].map(([type,label])=><Pressable key={type} disabled={!ready} onPress={()=>command(type)}><Text style={{fontWeight:type==='bold'?'bold':'normal',fontStyle:type==='italic'?'italic':'normal',textDecorationLine:type==='underline'?'underline':'none'}}>{label}</Text></Pressable>)}</View><EditorWebView ref={ref} source={{html:editorHtml}} injectedJavaScript={`document.querySelectorAll('[contenteditable],textarea,input').forEach(el=>el.setAttribute('autocapitalize','none'));true;`} originWhitelist={['*']} onShouldStartLoadWithRequest={r=>r.url==='about:blank'||r.url.startsWith('data:text/html')} javaScriptEnabled style={{height:105,flex:0}} onMessage={e=>{try{const m=JSON.parse(e.nativeEvent.data);if(m.type==='ready'){ref.current?.injectJavaScript("document.querySelectorAll('[contenteditable],textarea,input').forEach(el=>el.setAttribute('autocapitalize','none'));true;");command('init',initial.current);Ready(true);}else if(m.type==='change'&&typeof m.html==='string')onChange(m.html);}catch{}}}/></View>;
}
