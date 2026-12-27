// Keep the seams and shadows of the cotton when mapping the selected colour.
const originals=new Map()
async function pixels(url){
 if(!originals.has(url)){
  originals.set(url,(async()=>{
   const source=new Image()
   source.src=url
   await source.decode()
   const base=document.createElement('canvas')
   base.width=source.width
   base.height=source.height
   const ctx=base.getContext('2d')
   ctx.drawImage(source,0,0)
   return ctx.getImageData(0,0,source.width,source.height)
  })())
 }
 return originals.get(url)
}
const rgb=hex=>hex.slice(1).match(/../g).map(n=>parseInt(n,16))
const clamp=x=>Math.min(1,Math.max(0,x))
const latest=new WeakMap()
export async function paint(canvas,{item,hex,finish},stack=false){
 const token={}
 latest.set(canvas,token)
 if(stack && hex==='#234EC6'){canvas.hidden=true;return}
 const {data:src,width,height}=await pixels(stack?'/media/stack.webp':'/media/item'+item+'.webp')
 if(latest.get(canvas)!==token || !canvas.isConnected)return
 canvas.width=width
 canvas.height=height
 const ctx=canvas.getContext('2d'),out=ctx.createImageData(width,height),dest=out.data,colour=rgb(hex)
 if(stack) dest.set(src)
 for(let p=0;p<src.length;p+=4){
  if(src[p+3]<15)continue
  let brightness,mix=1,wash=0
  if(stack){
   // The blue tee is the only blue region of the stack.
   mix=clamp((src[p+2]-src[p]-4)/22)*clamp((src[p+2]-src[p+1])/13)
   if(!mix)continue
   brightness=Math.pow((src[p]*.22+src[p+1]*.5+src[p+2]*.28)/78,.69)
  }else{
   brightness=src[p]/154
   if(finish===1)wash=.155
   if(finish===2){
    const x=p/4%width,y=Math.floor(p/4/width)
    wash=.225+Math.sin(x*.058+Math.sin(y*.11))*Math.cos(y*.052+Math.cos(x*.15))*.048+Math.sin(x*.7+y*.24)*.024
    brightness=1+(brightness-1)*1.25
   }
  }
  for(let i=0;i<3;i++){
   const value=(colour[i]*(1-wash)+wash*239)
   const shade=value*Math.min(1,brightness)+(brightness-1)*(brightness>1?(255-value)*.61:0)
   dest[p+i]=mix*shade+(1-mix)*src[p+i]
  }
  dest[p+3]=src[p+3]
 }
 ctx.putImageData(out,0,0)
 canvas.hidden=false
}
export async function palette(file){
 if(!file || file.size>12000000 || !['image/jpeg','image/png','image/webp'].includes(file.type))throw Error()
 const src=await createImageBitmap(file,{resizeWidth:96,resizeHeight:96})
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=96
 const ctx=canvas.getContext('2d')
 ctx.drawImage(src,0,0,96,96)
 src.close()
 const {data}=ctx.getImageData(0,0,96,96)
 const bins=new Map()
 for(let p=0;p<data.length;p+=4){
  if(data[p+3]<180)continue
  const key=(data[p]>>5)*64+(data[p+1]>>5)*8+(data[p+2]>>5)
  const bin=bins.get(key)||[0,0,0,0]
  for(let i=0;i<3;i++)bin[i]+=data[p+i]
  bin[3]++
  bins.set(key,bin)
 }
 const chosen=[]
 for(let a of [...bins.values()].sort((a,b)=>b[3]-a[3])){
  const avg=a.slice(0,3).map(v=>Math.round(v/a[3]))
  if(chosen.every(c=>Math.hypot(...c.map((v,i)=>v-avg[i]))>52))chosen.push(avg)
  if(chosen.length===6)break
 }
 if(!chosen.length)throw Error()
 return chosen.map(c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase())
}
