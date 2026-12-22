import {useSpaceTheme} from '../../user/SpaceTheme';
import React from 'react';
import {useEditor,EditorContent} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import DiaryToolbar from './DiaryToolbar.web';
export default function TiptapEditor({initialContent,onChange}:{initialContent:string;onChange:(html:string)=>void}){
 const palette=useSpaceTheme();const ink=palette[0]==='#20232d'?'#edf0f7':'#3d2c1e';
 const editor=useEditor({extensions:[StarterKit,Image.configure({allowBase64:false})],content:initialContent,onUpdate:({editor})=>onChange(editor.getHTML()),editorProps:{attributes:{style:'min-height:100px;padding:16px;outline:none;overflow-wrap:anywhere'}}});
 if(!editor)return null;
 return <div style={{border:'1px solid '+palette[2],backgroundColor:palette[0],color:ink,borderRadius:12,overflow:'hidden'}}><style>{'.dooroo-editor img{max-width:100%;height:auto}.dooroo-editor p{margin:0}'}</style><DiaryToolbar editor={editor}/><EditorContent editor={editor} className="dooroo-editor"/></div>;
}
