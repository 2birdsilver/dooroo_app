const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

// Keep the in-app wordmark untouched. Generate square launcher-only assets.
function launcherIcons() {
 const dir = path.join(__dirname, 'assets');
 const source = PNG.sync.read(fs.readFileSync(path.join(dir, 'dooroo-logo.png')));
 const size = 1024;
 const bg = [250, 245, 237];
 // The source includes transparent margins; fit the entire source within 48% of the adaptive canvas (inside the circular safe zone).
 const scale = Math.min(size * 0.48 / source.width, size * 0.48 / source.height);
 const w = Math.round(source.width * scale), h = Math.round(source.height * scale);
 const left = Math.floor((size-w)/2), top = Math.floor((size-h)/2);
 const foreground = new PNG({width:size,height:size});
 const legacy = new PNG({width:size,height:size});
 for(let i=0;i<legacy.data.length;i+=4){legacy.data[i]=bg[0];legacy.data[i+1]=bg[1];legacy.data[i+2]=bg[2];legacy.data[i+3]=255;}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const sx=Math.min(source.width-1,Math.floor((x+0.5)/scale)), sy=Math.min(source.height-1,Math.floor((y+0.5)/scale));
  const a=(sy*source.width+sx)*4,b=((top+y)*size+left+x)*4;
  const alpha=source.data[a+3]/255;
  for(let k=0;k<4;k++)foreground.data[b+k]=source.data[a+k];
  for(let k=0;k<3;k++)legacy.data[b+k]=Math.round(source.data[a+k]*alpha+bg[k]*(1-alpha));
 }
 fs.writeFileSync(path.join(dir,'dooroo-launcher-foreground.png'),PNG.sync.write(foreground));
 fs.writeFileSync(path.join(dir,'dooroo-launcher.png'),PNG.sync.write(legacy));
}
module.exports = ({config}) => {
 const test = process.env.EXPO_PUBLIC_ADS_TEST !== 'false';
 const androidAppId = test ? 'ca-app-pub-3940256099942544~3347511713' : process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID;
 if (!androidAppId) throw new Error('Missing Android AdMob app ID');
 launcherIcons();
 return {...config, version:'1.0.2', android:{...config.android, ...(process.env.GOOGLE_SERVICES_JSON ? {googleServicesFile:process.env.GOOGLE_SERVICES_JSON} : fs.existsSync(path.join(__dirname,'google-services.json')) ? {googleServicesFile:'./google-services.json'} : {}), icon:'./assets/dooroo-launcher.png', adaptiveIcon:{foregroundImage:'./assets/dooroo-launcher-foreground.png',backgroundColor:'#FAF5ED'}}, plugins:[...(config.plugins||[]), ...(process.env.EXPO_PUBLIC_KAKAO_NATIVE_APP_KEY ? [["@react-native-kakao/core",{nativeAppKey:process.env.EXPO_PUBLIC_KAKAO_NATIVE_APP_KEY,android:{authCodeHandlerActivity:true}}]] : []), ['expo-notifications',{defaultChannel:'dooroo',color:'#996039'}], ['expo-build-properties',{android:{extraMavenRepos:['https://devrepo.kakao.com/nexus/content/groups/public/'],extraProguardRules:'-keep class * extends androidx.room.RoomDatabase { <init>(); }\n-keep class * extends androidx.work.InputMerger { <init>(); }'}}], ['react-native-google-mobile-ads',{androidAppId,iosAppId:'ca-app-pub-3940256099942544~1458002511'}]]};
};
