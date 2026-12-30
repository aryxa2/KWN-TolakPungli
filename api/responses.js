import {put,list,get} from '@vercel/blob'
import {timingSafeEqual,createHash} from 'node:crypto'
import {items} from '../public/questions.js'
import fs from 'node:fs/promises'
const correct=[1,0,2]
const key=s=>createHash('sha256').update(s).digest()
const local=()=>process.env.KWN_LOCAL==='1'&&!process.env.VERCEL
async function save(row){
 const data=JSON.stringify(row)
 if(local()){
  await fs.mkdir('.data',{recursive:true})
  try{await fs.writeFile('.data/'+row.id+'.json',data,{flag:'wx'})}
  catch(e){if(e.code!=='EEXIST')throw e;return JSON.parse(await fs.readFile('.data/'+row.id+'.json','utf8'))}
 }else{
  const path='responses/'+row.id+'.json'
  try{await put(path,data,{access:'private',addRandomSuffix:false,allowOverwrite:false,contentType:'application/json'})}
  catch(e){const prev=await get(path,{access:'private',useCache:false});if(!prev?.stream)throw e;return new Response(prev.stream).json()}
 }
 return row
}
async function readAll(){
 if(local()){
  await fs.mkdir('.data',{recursive:true})
  return Promise.all((await fs.readdir('.data')).filter(f=>f.endsWith('.json')).map(async f=>JSON.parse(await fs.readFile('.data/'+f,'utf8'))))
 }
 let cursor,rows=[]
 do{
  const page=await list({prefix:'responses/',cursor,limit:30})
  for(let i=0;i<page.blobs.length;i+=6){
   rows.push(...await Promise.all(page.blobs.slice(i,i+6).map(async b=>{
    const r=await get(b.pathname,{access:'private',useCache:false})
    if(!r?.stream)throw Error('read')
    return new Response(r.stream).json()
   })))
  }
  cursor=page.hasMore?page.cursor:undefined
 }while(cursor)
 return rows
}
// Identify only the ten original QC submissions, regardless of respondent name.
function forDashboard(row){
 if(!/^52bc15e2-0a61-48af-9087-3105e6e8080[0-8]$/.test(row.id)&&row.id!=='96808e04-f45e-418c-99b4-04c2528a2a8a')return row
 return {...row,simulation:true,name:row.name.replace(/^[Dummy] /,''),answers:row.answers.map(a=>typeof a==='string'?a.replace(/^Simulasi dummy - /,''):a)}
}
export default async function handler(req,res){
 const send=(status,obj)=>{res.statusCode=status;res.end(JSON.stringify(obj))}
 res.setHeader('Content-Type','application/json; charset=utf-8')
 res.setHeader('Cache-Control','private, no-store')
 try{
  if(req.method==='GET'){
   const pass=process.env.ADMIN_PASSWORD
   if(!pass||!timingSafeEqual(key(req.headers.authorization||''),key('Bearer '+pass)))return send(401,{error:'Akses admin ditolak.'})
   return send(200,(await readAll()).map(forDashboard).sort((a,b)=>b.time.localeCompare(a.time)))
  }
  if(req.method!=='POST')return send(405,{})
  if(!req.headers['content-type']?.startsWith('application/json'))return send(415,{})
  if(!local()&&!process.env.BLOB_READ_WRITE_TOKEN)return send(503,{error:'Penyimpanan belum dihubungkan. Jawaban belum terkirim.'})
  const {name,id,answers,consent,quote,video}=req.body||{}
  const valid=(s,n)=>typeof s==='string'&&s.trim()&&s.length<=n
  if(!valid(name,80)||!consent||consent!==true||typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id)||!Array.isArray(answers)||answers.length!==8||!items.every(([,opts],i)=>opts?Number.isInteger(answers[i])&&!!opts[answers[i]]:valid(answers[i],800)))return send(400,{error:'Periksa kembali nama dan kedelapan jawaban.'})
  const score=correct.filter((v,i)=>answers[i]===v).length
  const row=await save({id,name:name.trim(),answers:answers.map(a=>typeof a==='string'?a.trim():a),time:new Date().toISOString(),score,quote:quote===true,video:video===true,consent:true})
  if(row.name!==name.trim()||JSON.stringify(row.answers)!==JSON.stringify(answers.map(a=>typeof a==='string'?a.trim():a)))return send(409,{error:'Respons ini sudah tersimpan.'})
  return send(200,{score:row.score,correct})
 }catch{return send(503,{error:'Server belum dapat mengakses penyimpanan. Coba lagi.'})}
}
