import {SpaceThemeContext,useSpaceTheme,tintStyles} from '../../user/SpaceTheme';
import React,{useEffect,useState} from 'react';
import {View,Text,TextInput,Pressable,ActivityIndicator,StyleSheet} from 'react-native';
type Entry={id:number;nickname:string;content:string;createdAt:string;canEdit:boolean;canDelete:boolean};
type Page={content:Entry[];totalElements:number;last:boolean};
const base=(process.env.EXPO_PUBLIC_API_BASE_URL||'https://dooroo.onrender.com')+'/api';
export default function DiaryComments({diaryId,token}:{diaryId:number;token:string}){
 const palette=useSpaceTheme();const themed=tintStyles(s,palette);
 const [data,setData]=useState<Page|null>(null),[page,P]=useState(0),[revision,R]=useState(0),[draft,D]=useState(''),[edit,E]=useState<number|null>(null),[confirm,C]=useState<number|null>(null),[busy,B]=useState(false),[loading,L]=useState(true),[error,X]=useState('');
 const url='/diaries/'+diaryId+'/comments';
 async function request(path:string,method='GET',content?:string){
  const res=await fetch(base+path,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(content===undefined?{}:{body:JSON.stringify({content})})});
  if(!res.ok)throw new Error('댓글 요청 실패 (HTTP '+res.status+')');
  return res.status===204?null:res.json();
 }
 useEffect(()=>{let active=true;L(true);X('');request(url+'?page='+page).then((p:Page)=>{if(!active)return;if(page>0&&!p.content.length){P(page-1);return;}setData(p)}).catch(e=>{if(active)X(e.message)}).finally(()=>{if(active)L(false)});return()=>{active=false}},[diaryId,token,page,revision]);
 async function save(){if(busy||!draft.trim())return;B(true);X('');try{await request(edit===null?url:'/diary-comments/'+edit,edit===null?'POST':'PUT',draft.trim());if(edit===null)P(Math.floor((data?.totalElements??0)/10));D('');E(null);R(v=>v+1)}catch(e){X(e instanceof Error?e.message:'댓글 저장 실패')}finally{B(false)}}
 async function remove(id:number){B(true);X('');try{await request('/diary-comments/'+id,'DELETE');C(null);if(edit===id){E(null);D('')}R(v=>v+1)}catch(e){X(e instanceof Error?e.message:'댓글 삭제 실패')}finally{B(false)}}
 const button=(label:string,action:()=>void,disabled=false)=><Pressable disabled={disabled} onPress={action} style={[themed.button,disabled&&{opacity:.45}]}><Text style={{color:'#fff'}}>{label}</Text></Pressable>;
 return <View style={themed.wrap}><Text style={themed.heading}>💬 댓글 {data?.totalElements??''}</Text>{loading?<ActivityIndicator/>:data?.content.length?data.content.map(c=><View key={c.id} style={themed.card}><Text style={themed.heading}>{c.nickname}</Text><Text style={themed.caption}>{c.createdAt.replace('T',' ').slice(0,16)}</Text><Text style={themed.text}>{c.content}</Text><View style={themed.row}>{c.canEdit&&button('수정',()=>{E(c.id);D(c.content);C(null)},busy)}{c.canDelete&&button('삭제',()=>C(c.id),busy)}</View>{confirm===c.id&&<View style={themed.row}><Text>댓글을 삭제할까요?</Text>{button('삭제 확인',()=>remove(c.id),busy)}{button('취소',()=>C(null),busy)}</View>}</View>):<Text style={themed.caption}>아직 댓글이 없어요.</Text>}
 {!!data&&<View style={themed.row}>{button('이전',()=>P(v=>v-1),page===0||loading||busy)}<Text style={themed.caption}>{page+1} / {Math.max(1,Math.ceil(data.totalElements/10))}</Text>{button('다음',()=>P(v=>v+1),data.last||loading||busy)}</View>}
 <TextInput placeholderTextColor="#756456" multiline maxLength={1000} editable={!busy} value={draft} onChangeText={D} placeholder={edit===null?'따뜻한 댓글을 남겨주세요.':'댓글 수정'} style={themed.input}/><View style={themed.row}><Text style={themed.caption}>{draft.length}/1000</Text>{edit!==null&&button('취소',()=>{E(null);D('')},busy)}{button(edit===null?'댓글 등록':'수정 완료',save,busy||loading||!draft.trim())}</View>{!!error&&<><Text style={{color:'#a33124'}}>{error}</Text>{button('다시 조회',()=>R(v=>v+1),busy||loading)}</>}</View>
}
const s=StyleSheet.create({wrap:{borderTopWidth:1,borderColor:'#e8ddd0',paddingTop:16,gap:12},heading:{fontWeight:'600',color:'#3d2c1e',fontSize:15},caption:{fontSize:12,color:'#8b7767'},text:{color:'#3d2c1e',fontSize:14},card:{backgroundColor:'#f0e4d4',padding:12,borderRadius:10,gap:6},row:{flexDirection:'row',alignItems:'center',justifyContent:'flex-end',gap:8,flexWrap:'wrap'},button:{backgroundColor:'#777777',padding:8,borderRadius:8},input:{backgroundColor:'#fff',borderColor:'#d4b99a',borderWidth:1,borderRadius:10,minHeight:76,padding:12,textAlignVertical:'top',color:'#3d2c1e'}});