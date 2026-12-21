// Emit a local, server-free copy of the Vite build.
import { readFile,writeFile,mkdir } from 'node:fs/promises'
const root=new URL('../dist/',import.meta.url)
const out=new URL('../../../outputs/',import.meta.url)
const read=(path,encoding='utf8')=>readFile(new URL(path,root),encoding)
let page=await read('index.html')
const [script,src]=page.match(/<script [^>]*src="([^"]+)"><\/script>/)
const [style,href]=page.match(/<link rel="stylesheet" [^>]*href="([^"]+)">/)
let js=await read(src)
for(const [expression,file,ext] of js.matchAll(/new URL\("([^"]+\.(png|bin))",import.meta.url\).href/g)){
  const data=await read('assets/'+file,'base64')
  js=js.replace(expression,'"data:'+(ext==='bin'?'application/octet-stream':'image/png')+';base64,'+data+'"')
}
if(js.includes('import.meta.url'))throw Error('Unresolved asset')
const css=await read(href)
page=page.replace(style,()=>'<style>'+css+'</style>').replace(script,()=>'<script type="module">'+js.replaceAll('</script','<\\/script')+'</script>')
await mkdir(out,{recursive:true})
await writeFile(new URL('canine-atlas.html',out),page)
