import type {DiaryPhoto} from './diary';
export type PhotoDraft=DiaryPhoto & {localKey?:string; localUri?:string; file?:File};
export function mergePhotos(old:PhotoDraft[],next:PhotoDraft[]){const keys=new Set(old.map(p=>p.localKey||p.imageUrl));return [...old,...next.filter(p=>{const k=p.localKey||p.imageUrl;if(keys.has(k))return false;keys.add(k);return true})].slice(0,100);}
export function localDateTime(d:Date){return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,19);}
