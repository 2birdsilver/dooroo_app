import {Platform} from 'react-native';
import * as SecureStore from 'expo-secure-store';
const key='dooroo_push_token';
const preference='dooroo_push_disabled';
export async function pushEnabled(){return Platform.OS==='android'&&(await SecureStore.getItemAsync(preference))!=='1';}
export async function setPushEnabled(enabled:boolean,auth:string){if(Platform.OS!=='android')return;await SecureStore.setItemAsync(preference,enabled?'0':'1');if(enabled)await registerPush(auth,()=>true);else await unregisterPush(auth);}
const endpoint=(process.env.EXPO_PUBLIC_API_BASE_URL||'https://dooroo.onrender.com')+'/api/notifications/push-token';
let queue:Promise<void>=Promise.resolve();
function serial(fn:()=>Promise<void>){const next=queue.then(fn);queue=next.catch(()=>{});return next;}
async function request(method:string,auth:string,token:string){
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),8000);
 try{const response=await fetch(endpoint,{method,headers:{Authorization:'Bearer '+auth,'Content-Type':'application/json'},body:JSON.stringify({token}),signal:controller.signal});if(!response.ok)throw new Error('Push registration failed');}finally{clearTimeout(timer);}
}
export function registerPush(auth:string,active:()=>boolean){
 if(Platform.OS!=='android')return Promise.resolve();
 return serial(async()=>{
  if(!active()||!await pushEnabled())return;
  const n=await import('expo-notifications');
  await n.setNotificationChannelAsync('dooroo',{name:'두루 알림',importance:n.AndroidImportance.DEFAULT});
  let permission=await n.getPermissionsAsync();
  if(!permission.granted&&permission.canAskAgain)permission=await n.requestPermissionsAsync();
  if(!active()||!await pushEnabled())return;
  const old=await SecureStore.getItemAsync(key);
  if(!permission.granted){if(old){await request('DELETE',auth,old);await SecureStore.deleteItemAsync(key);}return;}
  const token=(await n.getExpoPushTokenAsync({projectId:'ba00591a-07b7-48c9-b47d-d9a431809733'})).data;
  if(!active()||!await pushEnabled())return;
  if(old&&old!==token)await request('DELETE',auth,old);
  await SecureStore.setItemAsync(key,token);
  await request('PUT',auth,token);
 });
}
export function unregisterPush(auth:string){
 if(Platform.OS!=='android')return Promise.resolve();
 return serial(async()=>{const token=await SecureStore.getItemAsync(key);if(token){await request('DELETE',auth,token);await SecureStore.deleteItemAsync(key);}});
}
