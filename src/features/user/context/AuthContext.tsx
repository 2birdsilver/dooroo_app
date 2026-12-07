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
const Context=createContext<{session:Session|null;loading:boolean;login:(s:Session)=>Promise<void>;logout:()=>Promise<void>}|null>(null);
export function AuthProvider({children}:{children:React.ReactNode}){
 const [session,setSession]=useState<Session|null>(null),[loading,setLoading]=useState(true);
 useEffect(()=>{(async()=>{try{const v=await storage.get();if(v)setSession(JSON.parse(v));}catch{}finally{setLoading(false)}})()},[]);
 return <Context.Provider value={{session,loading,login:async s=>{await storage.set(JSON.stringify(s));setSession(s)},logout:async()=>{await storage.remove();setSession(null)}}}>{children}</Context.Provider>;
}
export function useAuth(){const c=useContext(Context);if(!c)throw new Error('Missing AuthProvider');return c}
