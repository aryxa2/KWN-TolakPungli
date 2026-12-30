import http from 'node:http'
import fs from 'node:fs/promises'
import handler from './api/responses.js'
process.env.KWN_LOCAL='1'
const mime={html:'text/html',css:'text/css',js:'text/javascript',mp4:'video/mp4',png:'image/png'}
http.createServer(async(req,res)=>{
 try{
 let p=req.url.split('?')[0]
 if(p==='/api/responses'){
 let b='';for await(const c of req){b+=c;if(b.length>16000)throw Error()}
 req.body=b?JSON.parse(b):{}
 return await handler(req,res)
 }
 if(p==='/')p='/index.html'
 if(p==='/admin')p='/admin.html'
 if(!/^\/[a-z0-9.-]+$/.test(p))throw Error()
 let data=await fs.readFile('public'+p)
 res.setHeader('Content-Type',mime[p.split('.').pop()]||'text/plain')
 if(req.headers.range){let [a,b]=req.headers.range.slice(6).split('-');b=b||data.length-1;res.statusCode=206;res.setHeader('Content-Range','bytes '+a+'-'+b+'/'+data.length);data=data.subarray(+a,+b+1)}
 res.end(data)
 }catch{res.statusCode=400;res.end()}
}).listen(4317,'127.0.0.1')
