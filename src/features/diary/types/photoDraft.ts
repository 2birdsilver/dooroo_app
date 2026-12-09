import type {DiaryPhoto} from './diary';
export type PhotoDraft=DiaryPhoto & {localKey?:string; localUri?:string; file?:File};
export const MAX_DIARY_PHOTOS=20;
export function mergePhotos(old:PhotoDraft[],next:PhotoDraft[]){const keys=new Set(old.flatMap(p=>[p.localKey,p.imageUrl].filter(Boolean)));const legacyTimes=new Map<string,number>();for(const p of old){if(!p.localKey&&p.id!=null&&p.takenAt){const t=p.takenAt.slice(0,19);legacyTimes.set(t,(legacyTimes.get(t)||0)+1);}}return [...old,...next.filter(p=>{const k=p.localKey||p.imageUrl;if(keys.has(k)||keys.has(p.imageUrl))return false;const t=p.takenAt?.slice(0,19);if(t&&(legacyTimes.get(t)||0)>0){legacyTimes.set(t,legacyTimes.get(t)!-1);keys.add(k);return false;}keys.add(k);keys.add(p.imageUrl);return true})];}
export function localDateTime(d:Date){return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,19);}
