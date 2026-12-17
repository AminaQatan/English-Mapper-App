function engine(data){
 const {units,placement,exam}=data
 function set(id){
  if(id==='place')return placement.map((x,i)=>[x[1],...x.slice(2,5),x[0],x[5]?15+placement.slice(0,i).filter(y=>y[5]).length:null])
  if(/^final[123]$/.test(id))return exam.slice((+id[5]-1)*8,+id[5]*8)
  const u=units[+id];if(!u)throw Error('Unknown unit')
  return [...u.lessons.map(l=>l.q),...u.listen.map(x=>[...x,'Listening',+id])]
 }
 function mark(id,choices){
  let q=set(id),feedback=q.map((x,i)=>choices[i]===x[1]),score=feedback.filter(Boolean).length,pass=score>=Math.ceil(q.length*.75)
  let r={score,total:q.length,pass,feedback}
  if(id==='place'){
   r.skills={};q.forEach((x,i)=>{let s=r.skills[x[4]]??=[0,0];s[1]++;if(feedback[i])s[0]++})
   r.level=score>=14&&feedback.slice(12).filter(Boolean).length>=3?3:score>=8?2:1
  }
  return r
 }
 function ready(s,id){
  if(id==='place')return true
  if(!s.place)return false
  if(/^final[123]$/.test(id))return units.every((u,i)=>u.level!==+id[5]||s[i]?.pass)
  let i=+id;return !!units[i]&&(units[i-1]?.level!==units[i].level||s[i-1]?.pass)
 }
 function submit(s,id,body){
  if(!ready(s,id))throw Error('Complete the previous steps first.')
  if(id==='place'&&s.place)return s.place
  let r=mark(id,body.choices||[])
  if(units[id]){
    if(s['steps'+id]!==5||typeof body.text!=='string'||body.text.trim().split(/\s+/).length<5||!body.spoken)throw Error('Complete the lessons, writing and speaking first.')
    r.text=body.text.slice(0,1500);r.spoken=true
  }
  r.at=new Date().toISOString();r.tries=(s[id]?.tries||0)+1
  if(!s[id]?.pass||r.pass)s[id]=r
  else s[id].tries=r.tries
  return r
 }
 return {ready,set,submit}
}
if(typeof module!=='undefined')module.exports=engine
