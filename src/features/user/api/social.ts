import type {UserInfo} from '../context/AuthContext';

export type SocialProvider = 'KAKAO' | 'NAVER';
export type SocialSession = {token:string;user:UserInfo;spaceId:number};
const base=(process.env.EXPO_PUBLIC_API_BASE_URL||'https://dooroo.onrender.com')+'/api/users/social';

async function request<T>(path:string,method:string,body?:object,token?:string):Promise<T>{
 const response=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
 if(!response.ok){
  const messages:Record<number,string>={400:'입력 정보를 확인해 주세요.',401:'인증에 실패했습니다.',404:'연동된 계정이 없습니다.',409:'이미 가입되었거나 연동된 계정입니다.',503:'소셜 로그인 준비 중입니다.'};
  throw Object.assign(new Error(messages[response.status]||'소셜 인증 요청에 실패했습니다.'),{status:response.status});
 }
 return response.status===204?undefined as T:await response.json() as T;
}

export const socialApi={
 login:(provider:SocialProvider,accessToken:string)=>request<SocialSession>('/login','POST',{provider,accessToken}),
 signup:(provider:SocialProvider,accessToken:string,nickname:string,termsAccepted:boolean,privacyAccepted:boolean)=>request<SocialSession>('/signup','POST',{provider,accessToken,nickname,termsAccepted,privacyAccepted}),
 links:(token:string)=>request<SocialProvider[]>('/links','GET',undefined,token),
 link:(token:string,provider:SocialProvider,accessToken:string,currentPassword:string)=>request<void>('/links','POST',{provider,accessToken,currentPassword},token),
 unlink:(token:string,provider:SocialProvider,currentPassword:string)=>request<void>('/links/'+provider,'DELETE',{currentPassword},token),
};
