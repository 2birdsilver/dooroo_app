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