import * as Picker from 'expo-image-picker';
import imageCompression from 'browser-image-compression';
import type {PhotoDraft} from '../types/photoDraft';
async function captureDate(file:Blob):Promise<string|undefined>{
 try{
  const data=await file.arrayBuffer();
  const bytes=new Uint8Array(data);
  // EXIF TIFF date strings are ASCII, including in JPEG APP1 and HEIF EXIF items.
  const raw=new TextDecoder('latin1').decode(bytes);
  const matches=raw.match(/\b(?:19|20)\d{2}:\d{2}:\d{2} \d{2}:\d{2}:\d{2}\b/g);
  const value=matches?.[0];
  return value?value.slice(0,10).replace(/:/g,'-')+'T'+value.slice(11):undefined;
 }catch{return undefined}
}
export async function pickPhotos(limit:number):Promise<PhotoDraft[]>{
 const r=await Picker.launchImageLibraryAsync({mediaTypes:['images'],allowsMultipleSelection:true,selectionLimit:limit});
 return r.canceled?[]:Promise.all(r.assets.map(async a=>({imageUrl:a.uri,localUri:a.uri,localKey:a.file?[a.file.name,a.file.size,a.file.lastModified].join(':'):a.uri,file:a.file,caption:'',takenAt:await captureDate(a.file||await (await fetch(a.uri)).blob())})));
}
export async function photosForDate(_date:Date):Promise<PhotoDraft[]>{throw new Error('날짜별 자동 불러오기는 모바일 앱에서 지원합니다.');}
export async function uploadPhoto(p:PhotoDraft,token:string):Promise<string>{
 if(!p.localUri)return p.imageUrl;
 const file=p.file||new File([await (await fetch(p.localUri)).blob()],'photo.jpg',{type:'image/jpeg'});
 const compressed=await imageCompression(file,{maxSizeMB:.5,maxWidthOrHeight:1200,useWebWorker:true});
 if(compressed.size>500*1024)throw new Error('사진 용량을 500KB 이하로 줄이지 못했습니다.');
 const form=new FormData();form.append('file',compressed,compressed.name);
 const r=await fetch((process.env.EXPO_PUBLIC_API_BASE_URL||'https://dooroo.onrender.com')+'/api/images/upload',{method:'POST',headers:{Authorization:'Bearer '+token},body:form});if(!r.ok)throw new Error('사진 업로드 실패');return (await r.json()).url;
}
