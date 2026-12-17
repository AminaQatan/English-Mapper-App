import mail from 'nodemailer'
import assert from 'node:assert/strict'
let box=new Map()
mail.createTransport=()=>({sendMail:async m=>box.set(m.to,m.text.match(/\d{6}/)[0])})
Object.assign(process.env,{LOCAL_TEST:'0',DB_PATH:':memory:',ORIGIN:'https://example.test',TEACHER_EMAIL:'owner@example.org',SMTP_URL:'mock',MAIL_FROM:'app@example.org',TENANT_ID:'',PORT:'3198'})
await import('./server.mjs')
const pass='Testing-Only-2026'
async function call(path,b,status=200,cookie=''){
 const r=await fetch('http://127.0.0.1:3198/api/'+path,{method:b?'POST':'GET',headers:{Origin:process.env.ORIGIN,'Content-Type':'application/json',cookie},body:b?JSON.stringify(b):undefined})
 assert.equal(r.status,status,path)
 return r.headers.get('set-cookie')?.split(';')[0]
}
await call('auth/code',{email:'bad address'},400)
for(let email of ['student+one@gmail.com','learner@outlook.com','user@private.example.org','owner@example.org']){
 await call('auth/code',{email})
 let b={email,password:pass,name:'Test',code:'wrong'}
 await call('auth/register',b,400)
 b.code=box.get(email)
 let session=await call('auth/register',b)
 await call('logout',{},200,session)
 session=await call('auth/login',{email,password:pass})
 await call('class',null,email===process.env.TEACHER_EMAIL?200:403,session)
}
console.log('Email registration, sign-in, invalid codes and teacher access passed with simulated delivery.')
process.exit(0)
