module.exports = ({config}) => {
 const test = process.env.EXPO_PUBLIC_ADS_TEST !== 'false';
 const androidAppId = test ? 'ca-app-pub-3940256099942544~3347511713' : process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID;
 if (!androidAppId) throw new Error('Missing Android AdMob app ID');
 return {...config, plugins:[...(config.plugins||[]), ['expo-build-properties',{android:{extraProguardRules:'-keep class * extends androidx.room.RoomDatabase { <init>(); }\n-keep class * extends androidx.work.InputMerger { <init>(); }'}}], ['react-native-google-mobile-ads',{androidAppId,iosAppId:'ca-app-pub-3940256099942544~1458002511'}]]};
};
