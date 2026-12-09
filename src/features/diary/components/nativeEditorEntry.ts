import {Editor} from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
const bridge=()=> (window as any).ReactNativeWebView;
const send=(data:unknown)=>bridge()?.postMessage(JSON.stringify(data));
const editor=new Editor({element:document.getElementById('editor')!,extensions:[StarterKit,Image.configure({allowBase64:false})],content:'',onUpdate:({editor})=>send({type:'change',html:editor.getHTML()})});
(window as any).doorooCommand=(message:{type:string;value?:string})=>{
 switch(message.type){
 case 'init':editor.commands.setContent(message.value||'',{emitUpdate:false});break;
 case 'bold':editor.chain().focus().toggleBold().run();break;
 case 'italic':editor.chain().focus().toggleItalic().run();break;
 case 'underline':editor.chain().focus().toggleUnderline().run();break;
 case 'image':if(message.value?.startsWith('https://'))editor.chain().focus().setImage({src:message.value}).run();break;
 }
};
send({type:'ready'});
