import React,{useState,useRef} from 'react';
import {View,Text,Pressable,TextInput,ActivityIndicator,Modal,Platform} from 'react-native';
import {PolicyText} from './Moderation';
import {socialApi,type SocialSession} from './api/social';
export default function SocialLogin({disabled,onSession,onSignupMode}:{onSignupMode:(active:boolean)=>void;disabled:boolean;remember:boolean;onSession:(s:SocialSession)=>Promise<void>}){
 const [busy,B]=useState(false),[error,E]=useState(''),[token,T]=useState(''),[nickname,N]=useState(''),[agreed,A]=useState(false),[policy,P]=useState<'terms'|'privacy'|null>(null);
 const taps=useRef(0);const [diagnostic,D]=useState(''),[showDiagnostic,SD]=useState(false),[hash,H]=useState('');
 async function openDiagnostic(){SD(true);H('조회 중');try{const core=await import('@react-native-kakao/core');H(Platform.OS==='android'?(await core.getKeyHashAndroid()||'조회 불가'):'Android 전용');}catch{H('조회 실패');}}
 async function start(){if(busy||disabled)return;B(true);E('');D('');taps.current=0;let stage='CONFIG';try{
 const key=process.env.EXPO_PUBLIC_KAKAO_NATIVE_APP_KEY;if(!key)throw new Error('카카오 로그인 설정을 확인해 주세요.');
 stage='SDK_INIT';const core=await import('@react-native-kakao/core');await core.initializeKakaoSDK(key);
 stage='KAKAO_AUTH';const sdk=await import('@react-native-kakao/user');const result=await sdk.login();stage='TOKEN';const accessToken=result.accessToken;if(!accessToken)throw new Error('카카오 인증에 실패했습니다.');
 try{stage='API';const session=await socialApi.login('KAKAO',accessToken);stage='SESSION';await onSession(session);}catch(e){if((e as {status?:number}).status===404){T(accessToken);onSignupMode(true);N('');A(false);}else throw e;}
 }catch(e){const raw=(e as {code?:unknown;status?:unknown}|null);const code=typeof raw?.status==='number'?String(raw.status):typeof raw?.code==='string'&&/^[A-Z_0-9-]{1,40}$/i.test(raw.code)?raw.code:typeof raw?.code==='number'?String(raw.code):'UNKNOWN';const labels:Record<string,string>={CONFIG:'앱 설정',SDK_INIT:'SDK 초기화',KAKAO_AUTH:'카카오 인증',TOKEN:'인증 토큰 수신',API:'서버 로그인',SESSION:'로그인 세션 저장'};console.warn('[KAKAO_LOGIN]',stage,code);D(labels[stage]+' ('+stage+'/'+code+')');E('카카오 로그인에 실패했습니다. 다시 시도해 주세요.');}finally{B(false)}}
 async function signup(){if(busy||disabled||!token||!agreed||!nickname.trim())return;B(true);E('');try{await onSession(await socialApi.signup('KAKAO',token,nickname.trim(),agreed,agreed));T('');onSignupMode(false)}catch(e){E(e instanceof Error?e.message:'회원가입에 실패했습니다.')}finally{B(false)}}
 return <View style={{gap:12}}>
 {!token?<Pressable accessibilityRole="button" disabled={busy||disabled} onPress={start} style={{backgroundColor:'#FEE500',padding:14,borderRadius:8,alignItems:'center',opacity:(busy||disabled)?0.5:1}}><Text style={{color:'#191919',fontWeight:'600'}}>카카오 로그인</Text></Pressable>:<>
 <View style={{flexDirection:'row',alignItems:'center',gap:12}}><Text style={{fontWeight:'600'}}>닉네임 <Text style={{color:'#dc2626'}}>*</Text></Text><TextInput accessibilityLabel="닉네임" value={nickname} onChangeText={N} maxLength={10} placeholder="닉네임 (최대 10자)" placeholderTextColor="#756456" style={{flex:1,minWidth:0,borderWidth:1,borderColor:'#ccc',padding:12,borderRadius:8,color:'#3d2c1e'}}/></View><Text style={{fontSize:12,color:'#756456'}}>두루에서 사용할 닉네임을 입력해 주세요.</Text>
 <Pressable onPress={()=>P(policy==='terms'?null:'terms')}><Text>서비스 이용약관 보기 ›</Text></Pressable>{policy==='terms'&&<PolicyText kind="terms"/>}
 <Pressable onPress={()=>P(policy==='privacy'?null:'privacy')}><Text>개인정보처리방침 보기 ›</Text></Pressable>{policy==='privacy'&&<PolicyText kind="privacy"/>}
 <Pressable accessibilityRole="checkbox" accessibilityState={{checked:agreed}} onPress={()=>A(!agreed)}><Text>{agreed?'☑':'☐'} 이용약관 및 개인정보처리방침 동의 (필수)</Text></Pressable>
 <Pressable disabled={busy||disabled||!agreed||!nickname.trim()} onPress={signup} style={{backgroundColor:'#FEE500',padding:14,borderRadius:8,alignItems:'center',opacity:(!agreed||!nickname.trim())?0.5:1}}><Text>가입하기</Text></Pressable>
 <Pressable disabled={busy} onPress={()=>{T('');onSignupMode(false);E('');P(null)}}><Text>취소</Text></Pressable></>}
 {busy&&<ActivityIndicator/>}{!!error&&<Pressable onPress={()=>{if(diagnostic&&++taps.current>=5){taps.current=0;void openDiagnostic();}}}><Text accessibilityRole="alert" style={{color:'#b91c1c'}}>{error}</Text></Pressable>}
 <Modal visible={showDiagnostic} transparent animationType="fade" onRequestClose={()=>SD(false)}><View style={{flex:1,justifyContent:'center',padding:24,backgroundColor:'#0006'}}><View style={{backgroundColor:'#FAF5ED',padding:20,borderRadius:16,gap:12}}><Text style={{fontWeight:'700',fontSize:18}}>카카오 로그인 진단</Text><Text selectable>오류: {diagnostic}</Text><Text selectable>실제 Android 서명 키 해시: {hash}</Text><Text selectable>JS 앱 키 끝 4자리: {process.env.EXPO_PUBLIC_KAKAO_NATIVE_APP_KEY?.slice(-4)||'없음'}</Text><Text>플랫폼: {Platform.OS}</Text><Pressable onPress={()=>SD(false)} style={{backgroundColor:'#996039',padding:12,borderRadius:8,alignItems:'center'}}><Text style={{color:'#fff'}}>닫기</Text></Pressable></View></View></Modal>
 </View>
}
