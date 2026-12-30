import test from 'node:test'
import assert from 'node:assert/strict'
import handler from './api/responses.js'
import fs from 'node:fs/promises'
import os from 'node:os'
const dir=await fs.mkdtemp(os.tmpdir()+'/kwn-')
const base=process.cwd();process.chdir(dir)
process.env.KWN_LOCAL='1'
process.env.ADMIN_PASSWORD=crypto.randomUUID()
async function call(method,body,auth=''){
 let r={setHeader(){},end(v){this.data=JSON.parse(v)}}
 await handler({method,body,headers:{authorization:auth,'content-type':'application/json'}},r)
 return r
}
test('response validation, score, idempotence and privacy',async()=>{
 const input={id:crypto.randomUUID(),consent:true,name:'Tes',answers:[1,0,2,4,3,0,'Contoh','Kesan']}
 assert.equal((await call('POST',{})).statusCode,400)
 assert.equal((await call('POST',{...input,consent:false})).statusCode,400)
 assert.equal((await call('GET')).statusCode,401)
 assert.equal((await call('POST',input)).data.score,3)
 assert.equal((await call('POST',input)).data.score,3)
 const r=await call('GET',null,'Bearer '+process.env.ADMIN_PASSWORD)
 assert.equal(r.data.length,1);assert.equal(r.data[0].quote,false)
 assert.equal((await call('POST',{...input,id:crypto.randomUUID(),answers:[0,0,0,0,0,0,'a','b']})).data.score,1)
 process.chdir(base);await fs.rm(dir,{recursive:true})
})
