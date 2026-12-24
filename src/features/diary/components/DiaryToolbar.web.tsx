import type {Editor} from '@tiptap/react';
import React from 'react';
import {LuBold,LuItalic,LuUnderline} from 'react-icons/lu';
export default function DiaryToolbar({editor,borderColor='#e8ddd0'}:{editor:Editor;borderColor?:string}){
 return <div style={{display:'flex',gap:8,borderBottom:'1px solid '+borderColor,padding:8,alignItems:'center'}}>
 <button type="button" aria-label="굵게" onClick={()=>editor.chain().focus().toggleBold().run()}><LuBold size={18}/></button>
 <button type="button" aria-label="기울임" onClick={()=>editor.chain().focus().toggleItalic().run()}><LuItalic size={18}/></button>
 <button type="button" aria-label="밑줄" onClick={()=>editor.chain().focus().toggleUnderline().run()}><LuUnderline size={18}/></button>
 </div>;
}
