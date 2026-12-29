// Only published pages and their assets enter the archive.
import '../build.mjs'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,copyFileSync,mkdirSync,readFileSync,readdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {url} from '../content.mjs'
mkdirSync('.work',{recursive:true})
mkdirSync('release',{recursive:true})
const stage=mkdtempSync(resolve('.work','static-'))
const files=['robots.txt','sitemap.xml','site.css','design.css','data.mjs','delivery.mjs','plans.mjs','paint.mjs','site.mjs','destinations.mjs']
for(const f of readdirSync('public/media')){
 if(/^(?:brand-5\.svg|studio-icon\.svg|stack\.webp|item[0-3]\.webp|offer[0-5]\.webp|dm-sans-latin\.woff2|serif\.ttf|(?:serif-)?OFL\.txt)$/.test(f))files.push('media/'+f)
}
for(const lang of [false,true])for(let i=-1;i<=7;i++)files.push(url(i,lang).slice(1)+'index.html')
for(const path of files){
 const to=resolve(stage,path)
 mkdirSync(resolve(to,'..'),{recursive:true})
 copyFileSync('public/'+path,to)
 if(path.endsWith('.html')){
  const html=readFileSync(to,'utf8')
  if(/noindex|localhost|127\.0\.0\.1|data-intake/.test(html))throw Error('Preview HTML in release')
 }
}
execFileSync('zip',['-Xq','../'+stage.split('/').pop()+'.zip',...files.sort()],{cwd:stage,env:{...process.env,COPYFILE_DISABLE:'1'}})
copyFileSync(stage+'.zip','release/DYES.CA.zip')
console.log('Packaged '+files.length+' files in release/DYES.CA.zip')
