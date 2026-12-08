import React,{createContext,useContext} from 'react';
import {themes,type Theme} from './Settings';
export const SpaceThemeContext=createContext<Theme>('BEIGE');
export function useSpaceTheme(){return themes[useContext(SpaceThemeContext)]||themes.BEIGE}
export function tintStyles<T>(styles:T,p:readonly [string,string,string]):T{
 if(p===themes.BEIGE)return styles;
 const colors:Record<string,string>={'#faf4ec':p[0],'#fff8f0':p[0],'#f8f2e9':p[0],'#f0e4d4':p[1],'#f3ebe1':p[1],'#e8ddd0':p[1],'#e4d9cb':p[1],'#e8d8c5':p[1],'#d4b99a':p[2],'#b87a52':p[2],'#8c5838':p[2],'#9b5c38':p[2],'#e8b49a':p[2]+'55','#b87a522e':p[2]+'2e','#8b7767':p[2]};
 function walk(v:any):any{if(typeof v==='string')return colors[v]||v;if(Array.isArray(v))return v.map(walk);if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,walk(x)]));return v}
 return walk(styles);
}