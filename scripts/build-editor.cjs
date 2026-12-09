const esbuild=require('esbuild');
const fs=require('fs');
const path=require('path');
const result=esbuild.buildSync({entryPoints:['src/features/diary/components/nativeEditorEntry.ts'],bundle:true,write:false,platform:'browser',format:'iife',minify:true});
const script=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const html='<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;color:#3d2c1e;font:16px sans-serif} .tiptap{min-height:200px;padding:16px;outline:none;overflow-wrap:anywhere} .tiptap p{margin:0} img{max-width:100%;height:auto}</style></head><body><div id="editor"></div><script>'+script+'</script></body></html>';
const out='src/features/diary/components/generatedEditor.ts';fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,'export default '+JSON.stringify(html)+';\n');
