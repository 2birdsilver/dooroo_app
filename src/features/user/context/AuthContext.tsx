import React,{createContext,useContext,useEffect,useState,useRef} from 'react';
import {Platform,AppState} from 'react-native';
import {registerPush,unregisterPush} from './pushRegistration';
import * as SecureStore from 'expo-secure-store';
export interface UserInfo {id:number;loginId?:string|null;email:string|null;nickname:string}
type Session={token:string;user:UserInfo;spaceId:number;refreshToken?:string};
const key='dooroo_session';
const storage={
 get:()=>Platform.OS==='web'?Promise.resolve(localStorage.getItem(key)):SecureStore.getItemAsync(key),
 set:(v:string)=>Platform.OS==='web'?Promise.resolve(localStorage.setItem(key,v)):SecureStore.setItemAsync(key,v),
 remove:()=>Platform.OS==='web'?Promise.resolve(localStorage.removeItem(key)):SecureStore.deleteItemAsync(key)
};
function expiresAt(token:string):number{
 try{const raw=token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';let bits=0,value=0,out='';for(const c of raw){if(c==='=')break;const n=alphabet.indexOf(c);if(n<0)return 0;value=(value<<6)|n;bits+=6;if(bits>=8){bits-=8;out+=String.fromCharCode((value>>bits)&255)}}const exp=JSON.parse(out).exp;return typeof exp==='number'&&Number.isFinite(exp)?exp*1000:0}catch{return 0}
}
const Context=createContext<{session:Session|null;loading:boolean;login:(s:Session,remember?:boolean)=>Promise<void>;logout:()=>Promise<void>}|null>(null);
const base=(process.env.EXPO_PUBLIC_API_BASE_URL||'https://dooroo.onrender.com')+'/api/users';
async function request(path:string,body:object,token?:string){
 const r=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});
 if(!r.ok)throw Object.assign(new Error('인증 요청 실패'),{status:r.status});return r.status===204?{}:await r.json();
}
export function AuthProvider({children}:{children:React.ReactNode}){
 const [session,setSession]=useState<Session|null>(null),[loading,setLoading]=useState(true);
 const current=useRef<Session|null>(null),pending=useRef<Promise<void>|null>(null),generation=useRef(0);
 function apply(s:Session|null){current.current=s;setSession(s)}
 function renew(s:Session){if(pending.current)return pending.current;const g=generation.current;
 const task=(async()=>{try{if(!s.refreshToken){if(expiresAt(s.token)<=Date.now()){await storage.remove();if(g===generation.current)apply(null)}return;}
 const data=await request('/refresh',{refreshToken:s.refreshToken});const next={...s,...data};if(g!==generation.current){await request('/session/revoke',{refreshToken:next.refreshToken}).catch(()=>{});return;}await storage.set(JSON.stringify(next));if(g===generation.current)apply(next);
 }catch(e){if(g===generation.current&&(e as {status?:number}).status===401){await storage.remove();apply(null)}else if(g===generation.current&&expiresAt(s.token)>Date.now())apply(s);}})();
 pending.current=task;task.finally(()=>{if(pending.current===task)pending.current=null});return task;
 }
 useEffect(()=>{(async()=>{try{const v=await storage.get();if(v){const saved:Session=JSON.parse(v);current.current=saved;if(saved.refreshToken)await renew(saved);else if(expiresAt(saved.token)>Date.now())apply(saved);else await storage.remove();}}catch{}finally{setLoading(false)}})()},[]);
 useEffect(()=>{const check=()=>{const s=current.current;if(s&&expiresAt(s.token)-Date.now()<300000)void renew(s)};const timer=setInterval(check,30000);const sub=AppState.addEventListener('change',state=>{if(state==='active')check()});return()=>{clearInterval(timer);sub.remove()}},[]);
 useEffect(()=>{if(!session)return;let active=true;const sync=()=>{void registerPush(session.token,()=>active&&current.current?.user.id===session.user.id).catch(()=>{});};sync();const sub=AppState.addEventListener('change',state=>{if(state==='active')sync();});return()=>{active=false;sub.remove();};},[session?.token]);
 return <Context.Provider value={{session,loading,login:async(s,remember=false)=>{generation.current++;if(remember){const data=await request('/session',{},s.token);s={...s,refreshToken:data.refreshToken};await storage.set(JSON.stringify(s))}else await storage.remove();apply(s)},logout:async()=>{generation.current++;const s=current.current;current.current=null;if(s)await unregisterPush(s.token).catch(()=>{});await storage.remove();apply(null);if(s?.refreshToken)await request('/session/revoke',{refreshToken:s.refreshToken})}}}>{children}</Context.Provider>;
}
export function useAuth(){const c=useContext(Context);if(!c)throw new Error('Missing AuthProvider');return c}
