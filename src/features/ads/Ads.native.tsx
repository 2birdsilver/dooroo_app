import React,{useEffect,useState} from 'react';
import {View,Text,Platform,TurboModuleRegistry} from 'react-native';
import Constants from 'expo-constants';
let sdk:any=null;
if(Platform.OS==='android'&&Constants.appOwnership!=='expo'&&TurboModuleRegistry.get('RNGoogleMobileAdsModule')){try{sdk=require('react-native-google-mobile-ads')}catch{}}
let initialization:Promise<any>|undefined;
function init(){return initialization??=(sdk?Promise.resolve().then(()=>sdk.default().initialize()):Promise.resolve())}
const test=__DEV__||process.env.EXPO_PUBLIC_ADS_TEST!=='false';
function Banner({kind}:{kind:'diary'|'settings'}){const [ready,R]=useState(false),[failed,F]=useState(false);useEffect(()=>{let active=true;if(sdk)init().then(()=>{if(active)R(true)}).catch(()=>{});return()=>{active=false}},[]);const id=test?sdk?.TestIds.BANNER:kind==='diary'?process.env.EXPO_PUBLIC_ADMOB_ANDROID_DIARY_ID:process.env.EXPO_PUBLIC_ADMOB_ANDROID_SETTINGS_ID;if(!ready||failed||!id)return null;return <View style={{alignItems:'center',marginVertical:20}}><sdk.BannerAd unitId={id} size={sdk.BannerAdSize.BANNER} requestOptions={{requestNonPersonalizedAdsOnly:true}} onAdFailedToLoad={()=>F(true)}/></View>}
export function DiaryBanner(){return <Banner kind="diary"/>}
export function SettingsBanner(){return <Banner kind="settings"/>}
export function FeedAd(){return null}
export async function showThemeAd(){}
