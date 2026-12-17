import validator from 'validator'
import express from 'express'
import helmet from 'helmet'
import {rateLimit} from 'express-rate-limit'
import mail from 'nodemailer'
import * as oidc from 'openid-client'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,randomInt,scrypt,timingSafeEqual,createHash} from 'node:crypto'
import {promisify} from 'node:util'
import fs from 'node:fs'
import engine from './public/core.js'
const E=process.env,dev=E.LOCAL_TEST==='1',origin=dev?'http://127.0.0.1:3111':E.ORIGIN,teacher=E.TEACHER_EMAIL?.trim().toLowerCase(),smtp=E.SMTP_URL&&mail.createTransport(E.SMTP_URL)
if(dev&&!E.TEACHER_EMAIL)throw Error('Use npm run demo')
if(!dev&&(!origin?.startsWith('https://')||!teacher||!smtp))throw Error('Configure ORIGIN, TEACHER_EMAIL, SMTP_URL and MAIL_FROM. See README.')
if(!dev&&smtp&&!E.MAIL_FROM)throw Error('Set MAIL_FROM')
if(!dev&&E.TENANT_ID&&!E.TEACHER_OID)throw Error('Set TEACHER_OID')
const oid=E.TENANT_ID?await oidc.discovery(new URL('https://login.microsoftonline.com/'+encodeURIComponent(E.TENANT_ID)+'/v2.0'),E.CLIENT_ID,E.CLIENT_SECRET):null
const data=JSON.parse(fs.readFileSync('course.json')),core=engine(data),db=new DatabaseSync(E.DB_PATH||(dev?':memory:':'mapper.sqlite'))
db.exec('CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY,name TEXT,grp TEXT,pw TEXT,state TEXT,updated TEXT,subject TEXT UNIQUE);CREATE TABLE IF NOT EXISTS cert(code TEXT PRIMARY KEY,email TEXT,level INTEGER,name TEXT,issued TEXT,UNIQUE(email,level));CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,email TEXT,expires INTEGER)')
const get=(sql,...args)=>db.prepare(sql).get(...args),run=(sql,...args)=>db.prepare(sql).run(...args),all=(sql,...args)=>db.prepare(sql).all(...args)
const token=()=>randomBytes(32).toString('hex'),hash=x=>createHash('sha256').update(x).digest('hex'),user=e=>get('SELECT * FROM users WHERE email=?',e),today=()=>new Date().toISOString()
const valid=e=>validator.isEmail(e,{allow_display_name:false,require_tld:true})
const app=express(),pending=new Map(),flows=new Map(),cookie={httpOnly:true,secure:!dev,sameSite:'lax',maxAge:8*3600000,path:'/'}
const read=(r,k='sid')=>r.headers.cookie?.split('; ').find(x=>x.startsWith(k+'='))?.slice(k.length+1)||''
setInterval(()=>{for(const m of [pending,flows])for(const [k,x] of m)if(x.end<Date.now())m.delete(k)},60000).unref()
function session(res,email){let id=token();run('DELETE FROM sessions WHERE expires<?',Date.now());run('INSERT INTO sessions VALUES(?,?,?)',hash(id),email,Date.now()+cookie.maxAge);res.cookie('sid',id,cookie)}
function view(u){return {email:u.email,name:u.name,group:u.grp,state:JSON.parse(u.state),updated:u.updated,teacher:u.email===teacher,certs:all('SELECT code,level,issued,name FROM cert WHERE email=?',u.email)}}
function enroll(e,n,pw='',sub=null){run('INSERT INTO users VALUES(?,?,?,?,?,?,?)',e,n,'',pw,'{}',today(),sub)}
if(dev){enroll('student@example.test','Sample Student');enroll(teacher,'Course Teacher')}
if(E.TRUST_PROXY==='1')app.set('trust proxy',1)
app.use(helmet({crossOriginOpenerPolicy:{policy:'same-origin-allow-popups'},contentSecurityPolicy:{directives:{'frame-src':["'self'",'https://www.youtube-nocookie.com'],'media-src':["'self'",'blob:'],'script-src':["'self'"]}}}))
app.use(express.json({limit:'16kb'}))
app.use('/api',(r,s,next)=>{s.set('Cache-Control','no-store');if(r.method==='POST'&&(r.headers.origin!==origin||!r.is('application/json')))return s.sendStatus(403)
 const m=get('SELECT email FROM sessions WHERE token=? AND expires>?',hash(read(r)),Date.now());if(m)r.u=user(m.email);next()})
app.use('/api/auth',rateLimit({windowMs:600000,limit:40}))
app.get('/api/me',(r,s)=>s.json({me:r.u?view(r.u):null,oid:!!oid,mail:!!smtp,dev}))
app.get('/api/verify/:code',(r,s)=>s.json(get('SELECT name,level,issued,code FROM cert WHERE code=?',r.params.code)||null))
app.get('/api/auth/start',async(r,s)=>{
 if(!oid)return s.sendStatus(404)
 let id=token(),v=oidc.randomPKCECodeVerifier(),state=oidc.randomState(),nonce=oidc.randomNonce()
 flows.set(id,{v,state,nonce,end:Date.now()+600000});s.cookie('flow',id,cookie)
 s.redirect(oidc.buildAuthorizationUrl(oid,{redirect_uri:origin+'/api/auth/back',scope:'openid profile email',code_challenge:await oidc.calculatePKCECodeChallenge(v),code_challenge_method:'S256',state,nonce}).href)
})
app.get('/api/auth/back',async(r,s)=>{
 const id=read(r,'flow'),f=flows.get(id);flows.delete(id)
 if(!oid||!f||f.end<Date.now())return s.sendStatus(403)
 const t=await oidc.authorizationCodeGrant(oid,new URL(r.originalUrl,origin),{pkceCodeVerifier:f.v,expectedState:f.state,expectedNonce:f.nonce}),c=t.claims()
 let e=String(c.preferred_username||'').toLowerCase()
 if(!valid(e)||c.tid!==E.TENANT_ID||!c.oid||(e===teacher&&c.oid!==E.TEACHER_OID))return s.sendStatus(403)
 const prev=user(e)
 if(prev&&prev.subject!==c.oid)return s.sendStatus(403)
 if(!prev)enroll(e,c.name||e,'',c.oid)
 session(s,e);s.redirect('/')
})
const derive=async(p,salt)=>Buffer.from(await promisify(scrypt)(p,salt,64))
app.post('/api/auth/:action',async(r,s)=>{
 let {email='',password='',name='',code=''}=r.body,e=String(email).trim().toLowerCase(),a=r.params.action
 const fail=msg=>s.status(400).json({error:msg})
 if(dev&&a==='test'&&user(e)){session(s,e);return s.json({})}
 if(!smtp||!valid(e)||(e===teacher&&oid))return fail('Enter a valid email address, or use Microsoft sign-in for the configured teacher account.')
 if(a==='code'){
  if(pending.get(e)?.end>Date.now()+540000)return fail('Wait one minute before requesting another code.')
  const pin=String(randomInt(100000,1000000))
  pending.set(e,{pin:hash(pin),end:Date.now()+600000,n:0})
  await smtp.sendMail({from:E.MAIL_FROM,to:e,subject:'English Mapper App verification',text:'Your code is '+pin+'. It expires in 10 minutes. Do not share it.'})
  return s.json({})
 }
 if(typeof password!=='string'||password.length<12||password.length>128)return fail('Use an app password of 12–128 characters.')
 if(a==='register'){
  let x=pending.get(e)
  if(!x||x.end<Date.now()||++x.n>5||hash(String(code))!==x.pin||user(e)||!String(name).trim())return fail('Check your code and name, or sign in if already registered.')
  pending.delete(e);let salt=token();enroll(e,String(name).trim().slice(0,70),salt+':'+(await derive(password,salt)).toString('hex'))
 }else if(a==='login'){
  const [salt,key]=user(e)?.pw?.split(':')||[],buf=await derive(password,salt||'unused')
  if(!key||!timingSafeEqual(buf,Buffer.from(key,'hex')))return fail('Check your email and app password.')
 }else return s.sendStatus(404)
 session(s,e);s.json({})
})
app.use('/api',(r,s,next)=>r.u?next():s.sendStatus(401))
app.get('/api/course',(r,s)=>s.json(data.units.map(u=>({...u,listen:undefined,lessons:u.lessons}))))
app.get('/api/quiz/:id',(r,s)=>{
 let id=r.params.id;if(!core.ready(JSON.parse(r.u.state),id))return s.sendStatus(403)
 s.json(core.set(id).map(([q,a,b,c,skill,audio])=>({q,options:[a,b,c].sort(()=>Math.random()-.5),skill,audio})))
})
app.get('/api/class',(r,s)=>r.u.email===teacher?s.json(all('SELECT * FROM users WHERE email<>? ORDER BY updated DESC',teacher).map(view)):s.sendStatus(403))
app.post('/api/:action',(r,res)=>{
 let {email}=r.u,s=JSON.parse(r.u.state),{id,name,group,j,level}=r.body,a=r.params.action,out={}
 if(a==='logout'){run('DELETE FROM sessions WHERE token=?',hash(read(r)));res.clearCookie('sid');return res.json({})}
 if(a==='profile'&&typeof name==='string'&&name.trim()){run('UPDATE users SET name=?,grp=? WHERE email=?',name.trim().slice(0,70),String(group||'').slice(0,40),email)}
 else if(a==='level'&&s.place&&[1,2,3].includes(level))s.level=level
 else if(a==='step'&&Number.isInteger(id)&&data.units[id]&&core.ready(s,id)&&Number.isInteger(j)&&j>=0&&j<5&&j<=(s['steps'+id]||0))s['steps'+id]=Math.max(s['steps'+id]||0,j+1)
 else if(a==='submit'&&/^(place|final[123]|[0-9]|1[0-4])$/.test(String(id))&&Array.isArray(r.body.choices)){
  try{out=core.submit(s,String(id),r.body)}catch(err){return res.status(400).json({error:err.message})}
  if(out.pass&&/^final/.test(id))run('INSERT OR IGNORE INTO cert VALUES (?,?,?,?,?)',token().slice(0,24),email,+id[5],r.u.name,today())
 }else return res.sendStatus(400)
 run('UPDATE users SET state=?,updated=? WHERE email=?',JSON.stringify(s),today(),email)
 if(a==='submit'&&smtp&&E.NOTIFY_TEACHER==='1'&&email!==teacher&&out.tries===1){
 smtp.sendMail({from:E.MAIL_FROM,to:teacher,subject:'English Mapper · New progress report',text:'A student completed an assessment. Sign in to view the updated report at '+origin}).catch(()=>console.error('Notification unavailable'))
 }
 res.json({me:view(user(email)),out})
})
app.use(express.static('public',{maxAge:0}))
app.use((err,r,s,next)=>{console.error(err.name);s.status(500).json({error:'Unable to complete this request. Check the server configuration.'})})
app.listen(dev?3111:Number(E.PORT||3000),dev?'127.0.0.1':'0.0.0.0')
