import * as Picker from 'expo-image-picker';
import * as Media from 'expo-media-library/legacy';
import * as Manipulator from 'expo-image-manipulator';
import {localDateTime,type PhotoDraft} from '../types/photoDraft';
export async function pickPhotos():Promise<PhotoDraft[]>{
 const r=await Picker.launchImageLibraryAsync({mediaTypes:['images'],allowsMultipleSelection:true,selectionLimit:100,quality:1});
 return r.canceled?[]:r.assets.map(a=>({imageUrl:a.uri,localUri:a.uri,localKey:a.assetId||a.uri,caption:''}));
}
export async function photosForDate(date:Date):Promise<PhotoDraft[]>{
 const permission=await Media.requestPermissionsAsync(false,['photo']);
 if(!permission.granted)throw new Error('사진 접근 권한이 필요합니다.');
 const start=new Date(date.getFullYear(),date.getMonth(),date.getDate()),end=new Date(date.getFullYear(),date.getMonth(),date.getDate()+1);
 const result:PhotoDraft[]=[];let cursor:string|undefined;
 do{const page=await Media.getAssetsAsync({first:100,after:cursor,mediaType:['photo'],sortBy:[[Media.SortBy.creationTime,true]]});
 for(const a of page.assets){if(a.creationTime<start.getTime()||a.creationTime>=end.getTime())continue;let uri=a.uri;try{const info=await Media.getAssetInfoAsync(a);uri=info.localUri||a.uri;}catch(e){console.warn('Photo asset info unavailable',a.id,e);}result.push({imageUrl:uri,localUri:uri,localKey:a.id,caption:'',takenAt:localDateTime(new Date(a.creationTime))});if(result.length>=100)return result;}
 cursor=page.hasNextPage?page.endCursor:undefined;}while(cursor);
 return result;
}
export async function uploadPhoto(p:PhotoDraft,token:string):Promise<string>{
 if(!p.localUri)return p.imageUrl;
 const image=await Manipulator.manipulateAsync(p.localUri,[],{compress:.75,format:Manipulator.SaveFormat.JPEG});
 const form=new FormData();form.append('file',{uri:image.uri,name:'photo.jpg',type:'image/jpeg'} as unknown as Blob);
 const r=await fetch((process.env.EXPO_PUBLIC_API_BASE_URL||'https://dooroo.onrender.com')+'/api/images/upload',{method:'POST',headers:{Authorization:'Bearer '+token},body:form});if(!r.ok)throw new Error('사진 업로드 실패');return (await r.json()).url;
}
