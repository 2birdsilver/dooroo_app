import React,{useEffect,useState} from 'react';
import {View,Text,Platform,TurboModuleRegistry,Alert} from 'react-native';
import Constants from 'expo-constants';
let sdk:any=null;
if(Platform.OS==='android'&&Constants.appOwnership!=='expo'&&TurboModuleRegistry.get('RNGoogleMobileAdsModule')){try{sdk=require('react-native-google-mobile-ads')}catch{}}
let initialization:Promise<any>|undefined;
function init(){return initialization??=(sdk?Promise.resolve().then(async()=>{await sdk.default().setRequestConfiguration({maxAdContentRating:sdk.MaxAdContentRating.G});return sdk.default().initialize()}):Promise.resolve())}
const test=__DEV__||process.env.EXPO_PUBLIC_ADS_TEST!=='false';
function Banner({kind}:{kind:'diary'|'settings'}){const [ready,R]=useState(false),[attempt,Attempt]=useState(0),[failed,F]=useState(false);useEffect(()=>{let active=true;if(sdk)init().then(()=>{if(active)R(true)}).catch(()=>{});return()=>{active=false}},[]);useEffect(()=>{if(!failed||attempt>=3)return;const timer=setTimeout(()=>{Attempt(v=>v+1);F(false)},5000*(attempt+1));return()=>clearTimeout(timer)},[failed,attempt]);const id=test?sdk?.TestIds.BANNER:kind==='diary'?process.env.EXPO_PUBLIC_ADMOB_ANDROID_DIARY_ID:process.env.EXPO_PUBLIC_ADMOB_ANDROID_SETTINGS_ID;if(!ready||failed||!id)return null;return <View style={{alignItems:'center',marginVertical:20}}><sdk.BannerAd key={attempt} unitId={id} size={sdk.BannerAdSize.BANNER} requestOptions={{requestNonPersonalizedAdsOnly:true}} onAdFailedToLoad={()=>F(true)}/></View>}
export function DiaryBanner(){return <Banner kind="diary"/>}
export function SettingsBanner(){return <Banner kind="settings"/>}
export function FeedAd(){const [ad,A]=useState<any>(null);useEffect(()=>{let active=true;let loaded:any;const id=test?sdk?.TestIds.NATIVE:process.env.EXPO_PUBLIC_ADMOB_ANDROID_FEED_ID;if(sdk&&id)init().then(()=>sdk.NativeAd.createForAdRequest(id,{requestNonPersonalizedAdsOnly:true})).then(a=>{loaded=a;if(active)A(a);else a.destroy()}).catch(()=>{});return()=>{active=false;loaded?.destroy()}},[]);if(!ad)return null;const Asset=sdk.NativeAsset;const types=sdk.NativeAssetType;return <sdk.NativeAdView nativeAd={ad} style={{backgroundColor:'#fff',padding:12,borderRadius:12,gap:8,marginVertical:8}}><Text style={{fontSize:12,color:'#555'}}>광고</Text><Asset assetType={types.HEADLINE}><Text style={{fontWeight:'700',fontSize:16}}>{ad.headline}</Text></Asset><sdk.NativeMediaView style={{width:'100%',height:160}}/>{!!ad.body&&<Asset assetType={types.BODY}><Text>{ad.body}</Text></Asset>}{!!ad.callToAction&&<Asset assetType={types.CALL_TO_ACTION}><Text style={{padding:12,backgroundColor:'#eee',textAlign:'center'}}>{ad.callToAction}</Text></Asset>}</sdk.NativeAdView>}

type RewardKind='group'|'letter'|'theme';
let rewardBusy=false;
export async function requireRewardedAd(kind:RewardKind):Promise<void>{
 if(Platform.OS!=='android')return;
 if(rewardBusy)throw Error('광고가 이미 진행 중입니다.');
 rewardBusy=true;
 try{
  const message=kind==='group'?'그룹일기 1회 작성':kind==='letter'?'특별 편지지 1회 사용':'특별 테마 1회 적용';
  const accepted=await new Promise<boolean>(resolve=>Alert.alert('광고 시청 안내',message+'을 위해 광고를 끝까지 시청해 주세요.',[{text:'건너뛰기',style:'cancel',onPress:()=>resolve(false)},{text:'광고 시청',onPress:()=>resolve(true)}],{cancelable:true,onDismiss:()=>resolve(false)}));
  if(!accepted)throw Error('광고 시청을 취소했습니다.');
  if(!sdk)throw Error('광고를 사용할 수 없습니다. 잠시 후 다시 시도해 주세요.');
  const id=test?(kind==='group'?sdk.TestIds.REWARDED_INTERSTITIAL:sdk.TestIds.REWARDED):kind==='group'?process.env.EXPO_PUBLIC_ADMOB_ANDROID_GROUP_DIARY_ID:kind==='letter'?process.env.EXPO_PUBLIC_ADMOB_ANDROID_LETTER_ID:process.env.EXPO_PUBLIC_ADMOB_ANDROID_THEME_REWARDED_ID;
  if(!id)throw Error('광고 설정을 확인해 주세요.');
  await init();
  await new Promise<void>((resolve,reject)=>{
   const ad=(kind==='group'?sdk.RewardedInterstitialAd:sdk.RewardedAd).createForAdRequest(id,{requestNonPersonalizedAdsOnly:true});
   let earned=false,finished=false;const off:(()=>void)[]=[];
   const finish=(error?:Error)=>{if(finished)return;finished=true;clearTimeout(timer);off.forEach(fn=>fn());error?reject(error):resolve()};
   const fail=()=>finish(Error('광고를 불러오지 못했습니다. 다시 시도해 주세요.'));
   const timer=setTimeout(fail,15000);
   try{
    off.push(ad.addAdEventListener(sdk.RewardedAdEventType.LOADED,()=>{if(finished)return;clearTimeout(timer);try{Promise.resolve(ad.show()).catch(fail)}catch{fail()}}));
    off.push(ad.addAdEventListener(sdk.RewardedAdEventType.EARNED_REWARD,()=>{earned=true}));
    off.push(ad.addAdEventListener(sdk.AdEventType.CLOSED,()=>finish(earned?undefined:Error('광고 시청을 완료해야 이용할 수 있습니다.'))));
    off.push(ad.addAdEventListener(sdk.AdEventType.ERROR,fail));
    ad.load();
   }catch{fail()}
  });
 }finally{rewardBusy=false}
}

export async function showVisibilityAd():Promise<void>{
 if(Platform.OS!=='android'||!sdk||rewardBusy)return;
 const id=test?sdk.TestIds.INTERSTITIAL:process.env.EXPO_PUBLIC_ADMOB_ANDROID_VISIBILITY_ID;
 if(!id)return;
 rewardBusy=true;
 try{await init();await new Promise<void>(resolve=>{const ad=sdk.InterstitialAd.createForAdRequest(id,{requestNonPersonalizedAdsOnly:true});let done=false;const off:(()=>void)[]=[];const finish=()=>{if(done)return;done=true;clearTimeout(timer);off.forEach(fn=>fn());resolve()};const timer=setTimeout(finish,8000);try{off.push(ad.addAdEventListener(sdk.AdEventType.LOADED,()=>{if(done)return;clearTimeout(timer);try{Promise.resolve(ad.show()).catch(finish)}catch{finish()}}));off.push(ad.addAdEventListener(sdk.AdEventType.CLOSED,finish));off.push(ad.addAdEventListener(sdk.AdEventType.ERROR,finish));ad.load()}catch{finish()}})}catch{}finally{rewardBusy=false}
}
