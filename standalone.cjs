const fs=require('node:fs');
const read=path=>fs.readFileSync('dist/'+path,'utf8');
const encode=(mime,data)=>'data:'+mime+';base64,'+Buffer.from(data).toString('base64');
const imports={};
for(const [name,file] of Object.entries({'ik-core':'vendor/three.core.min.js','ik-three':'vendor/three.module.min.js','ik-sky':'skyline.js','ik-blade':'blade.js'})){
 const js=read(file).replaceAll('./three.core.min.js','ik-core').replaceAll('./vendor/three.module.min.js','ik-three');
 imports[name]=encode('text/javascript',js);
}
const assets=str=>str.replace(/assets\/[\w.-]+/g,file=>{
 const mime={mp3:'audio/mpeg',webp:'image/webp',png:'image/png',svg:'image/svg+xml'}[file.split('.').pop()];
 if(!mime)throw Error(file);
 return encode(mime,fs.readFileSync('dist/'+file))
});
let scripts='';
const html=read('index.html').replace(/<link rel="(?:manifest|preload)"[^>]*>/g,'')
.replace(/<link rel="stylesheet" href="([^"]+)"([^>]*)>/g,(_,file,attr)=>'<style'+attr+'>'+read(file)+'</style>')
.replace(/<script defer src="([^"]+)"><\/script>/g,(_,file)=>{
 let js=read(file).replaceAll('./skyline.js','ik-sky').replaceAll('./blade.js','ik-blade');
 if(file==='route.js')js=js.replace('  route();',"  if(!location.hash)location.hash='app/today';\n  route();");
 if(file==='studio.js')js=js.replace(/if\('serviceWorker'[\s\S]+?\n\}/,'');
 scripts+='<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>\n';
 return ''
}).replace('</head>',()=>'<script type="importmap">'+JSON.stringify({imports})+'</script></head>')
.replace('</body>',()=>scripts+'</body>');
const output=assets(html);
if(/(?:src|href)="(?!#|data:)/.test(output))throw Error('External dependency');
fs.writeFileSync(process.argv[2],output);
