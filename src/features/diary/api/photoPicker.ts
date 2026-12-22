import {Platform} from 'react-native';
import {File} from 'expo-file-system';
import {fetch} from 'expo/fetch';
import * as Picker from 'expo-image-picker';
import * as Media from 'expo-media-library/legacy';
import * as Manipulator from 'expo-image-manipulator';
import {localDateTime,type PhotoDraft} from '../types/photoDraft';
function exifTakenAt(exif:object|null|undefined):string|undefined{
 if(!exif)return undefined;
 for(const key of ['DateTimeOriginal','DateTimeDigitized','DateTime','CreateDate']){
  const value=(exif as Record<string,unknown>)[key];if(typeof value!=='string')continue;
  const m=value.match(/^(\d{4})[:\-](\d{2})[:\-](\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
  if(m&&Number(m[1])>0)return m[1]+'-'+m[2]+'-'+m[3]+'T'+m[4]+':'+m[5]+':'+(m[6]||'00');
 }
 return undefined;
}
export async function pickPhotos(limit:number):Promise<PhotoDraft[]>{
 const r=await Picker.launchImageLibraryAsync({mediaTypes:['images'],allowsMultipleSelection:true,selectionLimit:limit,quality:1,exif:true});
 if(r.canceled)return [];
 return Promise.all(r.assets.map(async a=>{
  let takenAt=exifTakenAt(a.exif);
  if(!takenAt&&a.assetId&&Platform.OS!=='web'){
   try{const info=await Media.getAssetInfoAsync(a.assetId,{shouldDownloadFromNetwork:false});takenAt=exifTakenAt(info.exif);if(!takenAt&&info.creationTime>0)takenAt=localDateTime(new Date(info.creationTime));}catch{/* Metadata may be unavailable under limited permissions. */}
  }
  return {imageUrl:a.uri,localUri:a.uri,localKey:a.assetId||a.uri,caption:'',takenAt};
 }));
}
const photoCache=new Map<string,{expires:number;photos:PhotoDraft[]}>();
export async function photosForDate(date:Date):Promise<PhotoDraft[]>{
 const permission=await Media.requestPermissionsAsync(false,['photo']);
 if(!permission.granted)throw new Error('사진 접근 권한이 필요합니다.');
 const start=new Date(date.getFullYear(),date.getMonth(),date.getDate()),end=new Date(date.getFullYear(),date.getMonth(),date.getDate()+1);
 const key=String(start.getTime()),cached=photoCache.get(key);
 if(permission.accessPrivileges==='all'&&cached&&cached.expires>Date.now())return cached.photos.map(p=>({...p}));
 const assets:Media.Asset[]=[];let cursor:string|undefined;
 do{
  const page=await Media.getAssetsAsync({first:100,after:cursor,mediaType:['photo'],sortBy:[[Media.SortBy.creationTime,false]]});
  let past=false;
  for(const a of page.assets){
   if(a.creationTime<start.getTime()){past=true;break;}
   if(a.creationTime>=end.getTime())continue;
   assets.push(a);
  }
  if(past)break;
  cursor=page.hasNextPage?page.endCursor:undefined;
 }while(cursor);
 const result:PhotoDraft[]=[];
 for(let i=0;i<assets.length;i+=6){
  const batch=await Promise.all(assets.slice(i,i+6).map(async a=>{
   let uri=a.uri;
   try{const info=await Media.getAssetInfoAsync(a,{shouldDownloadFromNetwork:false});uri=info.localUri||a.uri;}catch(e){console.warn('Photo asset info unavailable',a.id,e);}
   return {imageUrl:uri,localUri:uri,localKey:a.id,caption:'',takenAt:localDateTime(new Date(a.creationTime))};
  }));
  result.push(...batch);
 }
 result.sort((a,b)=>(a.takenAt||'').localeCompare(b.takenAt||''));
 if(permission.accessPrivileges==='all'&&end.getTime()<=Date.now()&&result.length){if(photoCache.size>=10)photoCache.clear();photoCache.set(key,{expires:Date.now()+30000,photos:result});}
 return result.map(p=>({...p}));
}
export async function uploadPhoto(p:PhotoDraft,token:string):Promise<string>{
 if(!p.localUri)return p.imageUrl;
 let source=p.localUri;if(source.startsWith('ph://')&&p.localKey){const info=await Media.getAssetInfoAsync(p.localKey,{shouldDownloadFromNetwork:true});source=info.localUri||source;}
 console.log('[Photo upload] compressing');
 let image=await Manipulator.manipulateAsync(source,[],{compress:.75,format:Manipulator.SaveFormat.JPEG});
 const maxBytes=500*1024;
 for(const [maxSide,quality] of [[1200,.75],[1000,.65],[800,.55],[600,.45],[480,.40],[360,.32],[240,.25],[160,.18]]){
  const bytes=new File(image.uri).size;if(typeof bytes==='number'&&bytes>0&&bytes<=maxBytes&&Math.max(image.width,image.height)<=1200)break;
  const scale=Math.min(1,maxSide/Math.max(image.width,image.height));
  image=await Manipulator.manipulateAsync(image.uri,[{resize:{width:Math.max(1,Math.round(image.width*scale)),height:Math.max(1,Math.round(image.height*scale))}}],{compress:quality,format:Manipulator.SaveFormat.JPEG});
 }
 const file=new File(image.uri);
 console.log('[Photo upload] compressed bytes:',file.size);
 if(typeof file.size!=='number'||file.size<=0)throw new Error('압축된 사진 파일을 읽지 못했습니다. 사진을 다시 선택해주세요.');
 if(file.size>maxBytes)throw new Error('사진 용량을 500KB 이하로 줄이지 못했습니다.');
 console.log('[Photo upload] creating multipart');
 const form=new FormData();form.append('file',file);
 console.log('[Photo upload] sending request');
 const r=await fetch((process.env.EXPO_PUBLIC_API_BASE_URL||'https://dooroo.onrender.com')+'/api/images/upload',{method:'POST',headers:{Authorization:'Bearer '+token},body:form});console.log('[Photo upload] HTTP status:',r.status);if(r.status===413)throw new Error('서버의 사진 업로드 용량 제한을 초과했습니다.');if(!r.ok)throw new Error('사진 업로드 실패 (HTTP '+r.status+')');return (await r.json()).url;
}
