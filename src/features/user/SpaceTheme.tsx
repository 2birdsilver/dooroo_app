import React,{createContext,useContext} from 'react';
import {themes,type Theme} from './Settings';
export const SpaceThemeContext=createContext<Theme>('BEIGE');
export function useSpaceTheme(){return themes[useContext(SpaceThemeContext)]||themes.BEIGE}
export function tintStyles<T>(styles:T,p:readonly [string,string,string]):T{
 const colors:Record<string,string>={'#faf4ec':p[0],'#fff8f0':p[0],'#f8f2e9':p[0],'#f0e4d4':p[1],'#f3ebe1':p[1],'#e8ddd0':p[1],'#e4d9cb':p[1],'#e8d8c5':p[1],'#d4b99a':p[2],'#b87a52':p[2],'#8c5838':p[2],'#9b5c38':p[2],'#e8b49a':p[2]+'55','#b87a522e':p[2]+'2e','#8b7767':p[2],'#f4e8d9':p[1],'#d9c5af':p[2]};
 const dark=p[0]===themes.MIDNIGHT[0];
 function walk(v:any,key=''):any{if(typeof v==='string'){if(dark){if(key==='color'&&['#000','#000000','#3d2c1e','#756456','#8b7767','#333','#555','#777','#666','#222','#8c5838','#9b5c38'].includes(v.toLowerCase()))return '#edf0f7';if(key==='backgroundColor'&&['#fff','#ffffff'].includes(v.toLowerCase()))return p[1];}return colors[v]||v;}if(Array.isArray(v))return v.map(x=>walk(x,key));if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,walk(x,k)]));return v}
 return walk(styles);
}
import {Text as NativeText,TextInput as NativeInput,View as NativeView,Pressable as NativePressable,StyleSheet,type TextProps,type TextInputProps,type ViewProps,type PressableProps} from 'react-native';
export const midnightColors={background:'#20232d',surface:'#303542',text:'#edf0f7',muted:'#b9c1d3',accent:'#65769e',border:'#515b70'};
function darkStyle(style:any,kind:'text'|'input'|'surface'){
 const flat=StyleSheet.flatten(style)||{};const next:any={};
 const bg=String(flat.backgroundColor||'').toLowerCase();
 if(['#fff','#ffffff','white','#fff8f0','#faf4ec','#f8f2e9','#f0e4d4','#f3ebe1','#e8ddd0','#e4d9cb','#e8d8c5','#eee','#ddd','#ead5bc','#f8fafc'].includes(bg))next.backgroundColor=midnightColors.surface;
 if(flat.borderColor&& !['transparent','#fff','#ffffff'].includes(String(flat.borderColor).toLowerCase()))next.borderColor=midnightColors.border;
 if(kind!=='surface'){const c=String(flat.color||'').toLowerCase();next.color=['#fff','#ffffff','white','#edf0f7'].includes(c)?flat.color:midnightColors.text;if(kind==='input'&&!bg)next.backgroundColor=midnightColors.surface;}
 return [style,next];
}
export const ThemedText=React.forwardRef<React.ElementRef<typeof NativeText>,TextProps>((props,ref)=>{const dark=useContext(SpaceThemeContext)==='MIDNIGHT';return React.createElement(NativeText,{...props,ref,style:dark?darkStyle(props.style,'text'):props.style});});
export const ThemedInput=React.forwardRef<React.ElementRef<typeof NativeInput>,TextInputProps>((props,ref)=>{const dark=useContext(SpaceThemeContext)==='MIDNIGHT';return React.createElement(NativeInput,{...props,ref,style:dark?darkStyle(props.style,'input'):props.style,placeholderTextColor:dark?midnightColors.muted:props.placeholderTextColor});});
export const ThemedView=React.forwardRef<React.ElementRef<typeof NativeView>,ViewProps>((props,ref)=>{const dark=useContext(SpaceThemeContext)==='MIDNIGHT';return React.createElement(NativeView,{...props,ref,style:dark?darkStyle(props.style,'surface'):props.style});});
export const ThemedPressable=React.forwardRef<React.ElementRef<typeof NativePressable>,PressableProps>((props,ref)=>{const dark=useContext(SpaceThemeContext)==='MIDNIGHT';return React.createElement(NativePressable,{...props,ref,style:dark?(typeof props.style==='function'?(state:any)=>darkStyle((props.style as Function)(state),'surface'):darkStyle(props.style,'surface')):props.style});});
