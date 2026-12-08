import React,{createContext,useContext,useEffect,useState} from 'react';
import {Platform} from 'react-native';
import * as SecureStore from 'expo-secure-store';
export interface UserInfo {id:number;loginId?:string|null;email:string|null;nickname:string}
type Session={token:string;user:UserInfo;spaceId:number};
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
export function AuthProvider({children}:{children:React.ReactNode}){
 const [session,setSession]=useState<Session|null>(null),[loading,setLoading]=useState(true);
 useEffect(()=>{(async()=>{try{const v=await storage.get();if(v){const saved:Session=JSON.parse(v);if(expiresAt(saved.token)>Date.now())setSession(saved);else await storage.remove();}}catch{}finally{setLoading(false)}})()},[]);
 useEffect(()=>{if(!session)return;const expire=()=>{setSession(null);storage.remove().catch(()=>{})};const delay=expiresAt(session.token)-Date.now();if(delay<=0){expire();return;}const timer=setTimeout(expire,Math.min(delay,2147483647));return()=>clearTimeout(timer)},[session]);
 return <Context.Provider value={{session,loading,login:async (s,remember=false)=>{if(remember)await storage.set(JSON.stringify(s));else await storage.remove();setSession(s)},logout:async()=>{await storage.remove();setSession(null)}}}>{children}</Context.Provider>;
}
export function useAuth(){const c=useContext(Context);if(!c)throw new Error('Missing AuthProvider');return c}
