import fs from 'node:fs'
import {createHash} from 'node:crypto'
import mupdf from 'mupdf'
import sharp from 'sharp'
const cards=JSON.parse(fs.readFileSync('data.js','utf8').split(', cards=')[1])
const sums=fs.readFileSync('checksums','utf8').trim().split('\n')
for(const name of ['pdf','cards','pages'])fs.mkdirSync('dist/'+name,{recursive:true})
for(const file of ['index.html','icon.png','data.js','worksheets.html','autosave.js','app.js','bank.js','sources.js','icons.js','config.js','layout.css','inter.woff2','icons-license.txt','font-license.txt'])fs.copyFileSync(file,'dist/'+file)
for(const [i,sum] of sums.entries()){
 const bytes=Buffer.concat(fs.readdirSync('parts').filter(x=>x.startsWith(i+'-')).sort().map(x=>fs.readFileSync('parts/'+x)))
 if(createHash('sha256').update(bytes).digest('hex')!==sum)throw Error('Incomplete PDF '+i)
 fs.writeFileSync('dist/pdf/'+i+'.pdf',bytes)
 const doc=mupdf.Document.openDocument(bytes,'application/pdf')
 for(let p=1;p<=doc.countPages();p++){
  const page=doc.loadPage(p-1)
  for(const extras of [true,false]){
   const group=cards.filter(c=>c.i===i&&c.p===p&&(!extras||c.marked))
   if(!extras&&!group.length)continue
   const pix=page.toPixmap(mupdf.Matrix.scale(2.1,2.1),mupdf.ColorSpace.DeviceRGB,false,extras)
   const width=pix.getWidth(),height=pix.getHeight()
   const img=sharp(Buffer.from(pix.getPixels()),{raw:{width,height,channels:3}})
   if(extras)await img.clone().jpeg({quality:84}).toFile('dist/pages/'+i+'-'+p+'.jpg')
   for(const c of group){
    const top=Math.floor(c.l*height)
    await img.clone().extract({left:0,top,width,height:Math.min(height,Math.ceil(c.h*height))-top}).jpeg({quality:87}).toFile('dist/cards/'+c.id+'-'+Number(extras)+'.jpg')
   }
   pix.destroy()
  }
  page.destroy()
 }
 doc.destroy()
}
await sharp('dist/pages/1-18.jpg').extract({top:0,left:0,width:1200,height:972}).toFile('dist/cards/233-0.jpg')
fs.copyFileSync('node_modules/@supabase/supabase-js/dist/umd/supabase.js','dist/supabase.js')
