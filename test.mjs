import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import engine from './public/core.js'
const data=JSON.parse(fs.readFileSync('course.json')),core=engine(data),base='http://127.0.0.1:3111'
const server=spawn(process.execPath,['demo.mjs'],{stdio:['ignore','pipe','inherit']})
let cookie=''
async function call(path,b,expected=200){
 const r=await fetch(base+'/api/'+path,{method:b?'POST':'GET',headers:{origin:base,'content-type':'application/json',cookie},body:b?JSON.stringify(b):undefined})
 assert.equal(r.status,expected,path)
 if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
 if(expected===200)return r.json()
}
async function submit(id,wrong=false){
 const q=await call('quiz/'+id)
 const choices=core.set(String(id)).map((a,j)=>{assert(q[j].options.includes(a[1]));return a[wrong?2:1]})
 return call('submit',{id,choices,text:'My own short written practice response.',spoken:true})
}
try{
 await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server failed')})])
 await call('class',null,401)
 await call('auth/test',{email:'student@example.test'})
 await call('class',null,403)
 await call('quiz/final1',null,403)
 assert.equal((await submit('place')).out.level,3)
 await call('quiz/1',null,403)
 for(const level of [1,2,3]){
 await call('level',{level})
 for(const [id,u] of data.units.entries()){
 if(u.level!==level)continue
 for(let j=0;j<5;j++)await call('step',{id,j})
 assert.equal((await submit(id,true)).out.pass,false)
 assert((await submit(id)).out.pass)
 }
 assert.equal((await submit('final'+level,true)).me.certs.length,level-1)
 const r=await submit('final'+level)
 assert.equal(r.me.certs.length,level)
 const cert=r.me.certs.find(c=>c.level===level)
 assert.equal((await call('verify/'+cert.code)).level,level)
 }
 await call('logout',{})
 await call('auth/test',{email:'teacher@example.test'})
 assert.equal((await call('class'))[0].certs.length,3)
 console.log('Passed 75 lesson steps, 15 unit gates, three levels, retries, teacher access and verification.')
}finally{server.kill()}
