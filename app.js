const pages=location.hostname.endsWith('.github.io')||location.pathname.startsWith('/English-Mapper-App/');
const $=q=>document.querySelector(q),main=$('main'),head=$('header'),demo=pages||!!window.SAMPLE,esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),pic=window.PIC||'student-512.png',audio=i=>window.SOUNDS?.[i]||(pages?'':'audio/')+i+'.mp3'
let poll,me,info,U=[],S={},store={},roster=[],actions=[],rec,stream,url,timer,quiz,install,idx,lesson,draft='',spoken=false,turn=0
const levels=[1,2,3],labels=['Everyday English','Workshop English','Academic English'],colors=['#6044b4','#087569','#9b4818'],pales=['#eee9ff','#ddf5ed','#ffedd9']
const tag=x=>'<span class="tag">'+x+'</span>',btn=(x,f,c='')=>'<button type="button" class="'+c+'" data-do="'+(actions.push(f)-1)+'">'+x+'</button>',primary=(x,f)=>btn(x,f,'primary'),bar=(a,b)=>'<div class="bar"><i style="width:'+100*a/b+'%"></i></div>',card=x=>'<section class="card">'+x+'</section>',box=(x,c='')=>'<div class="box '+c+'">'+x+'</div>',row=x=>'<div class="row">'+x+'</div>',pill=x=>'<span class="pill">'+x+'</span>',brand='<div class="brand"><img alt="" src="'+pic+'">English Mapper App</div>',img='<img src="'+pic+'" alt="Sami, your learning guide">',field=(x,id,type='text',v='')=>'<label>'+x+'<input type="'+type+'" id="'+id+'" value="'+esc(v)+'"></label>'
function say(x){clearTimeout(timer);$('#notice').textContent=x;timer=setTimeout(()=>$('#notice').textContent='',4800)}
function stop(){if(rec?.state==='recording')rec.stop();stream?.getTracks().forEach(t=>t.stop());stream=null;if(url)URL.revokeObjectURL(url);url=null;window.speechSynthesis?.cancel()}
function page(x,small=false,nav=true){
 clearInterval(poll);stop();turn++;head.innerHTML=brand+'<nav>'+(demo?pill(pages?'On device':'Preview'):'')+(install?btn('Install',async()=>{await install.prompt();install=null}):'')+(me&&nav?(me.teacher?btn('My class',teacher):S.place?btn('My path',home)+btn('Report',()=>report(me)):btn('Start',start))+btn('Profile',profile)+btn(pages?'Exit':'Sign out',logout):'')+'</nav>'
 main.className=small?'center':'';main.innerHTML=x;const keep=new Set([...document.querySelectorAll('[data-do]')].map(b=>+b.dataset.do));for(let k in actions)if(!keep.has(+k))delete actions[k];window.scrollTo(0,0)
}
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-do]');if(!b||b.disabled)return;const f=actions[+b.dataset.do];b.disabled=true;try{await f()}catch(e){say(e.message)}finally{b.disabled=false}})
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;if(!head.querySelector('.install'))head.querySelector('nav')?.insertAdjacentHTML('beforeend',btn('Install',async()=>{await install.prompt();install=null},'install'))})
async function api(path,body){
 const r=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'})
 if(r.status===401){location.reload();throw Error('Sign in again.')}
 const j=await r.json().catch(()=>({error:'Could not connect to the learning server.'}))
 if(!r.ok||j.error)throw Error(j.error||'Request failed. Please try again.')
 return j
}
function persist(){try{localStorage.setItem((pages?'mapperStudy:'+location.pathname.replace(/index[.]html$/,''):'mapperPreview'),JSON.stringify(store))}catch{say('Browser storage unavailable. Print your report before leaving.')}}
async function change(path,b){
 if(!demo){let r=await api(path,b);me=r.me;S=me.state;return r.out}
 let out
 if(path==='level')S.level=b.level
 if(path==='profile'){me.name=b.name;me.group=b.group}
 if(path==='step')S['steps'+b.id]=Math.max(S['steps'+b.id]||0,b.j+1)
 if(path==='submit'){out=engine(SAMPLE).submit(S,String(b.id),b);if(out.pass&&String(b.id).startsWith('final')&&!me.certs.some(c=>c.level===S.level))me.certs.push({name:me.name,level:S.level,code:pages?'Personal study':'PREVIEW',issued:new Date().toISOString()})}
 me.updated=new Date().toISOString();persist();return out
}
function demoLogin(role){
 me=store[role]??={name:role==='teacher'?'Course Teacher':'Demo Learner',teacher:role==='teacher',email:role+'@example.test',state:{},certs:[],group:'Practice'}
 S=me.state;persist();start()
}
function login(reg=false){
 if(pages){
 const u=store.student
 const beginLocal=()=>{
 let name=$('#nickname').value.trim()||'Learner'
 if(!store.student)store.student={name,teacher:false,email:'Personal practice',state:{},certs:[],group:'On this device'}
 else store.student.name=name
 demoLogin('student')
 }
 return page('<div class="split start"><section class="hero login">'+tag('Vocational English · Oman')+'<h1>What will you say today?</h1>'+img+'<p>Start with a short placement test. Choose your level and practise with Sami.</p>'+row(['3 levels','15 units','75 lessons'].map(pill).join(''))+'</section>'+card(tag('Independent study')+'<h2>'+(u?'Welcome back':'Start your learning path')+'</h2>'+field('Nickname (optional)','nickname','text',u?.name||'')+primary(u?'Continue learning':'Start learning',beginLocal)+'<p class="pad">Progress stays in this browser. You can print your report and share it with your teacher.</p><small>Use a nickname on a shared device. This version has no account sign-in, teacher sync or verified certificates.</small>'+(u?'<div class="pad">'+btn('Clear local progress',()=>{if(confirm('Delete all practice progress on this browser?')){store={};persist();login()}})+'</div>':''))+'</div>')
 }

 const welcome='<section class="hero login">'+tag('Vocational English · Oman')+'<h1>What will you say today?</h1>'+img+'<p>Meet Sami, your study guide. Practise a real situation, record your response and see how far you have come.</p>'+row(['3 levels','15 units','75 lessons'].map(pill).join(''))+'</section>'
 let auth=demo?'<h2>Explore the course</h2><p>Try the full learning path on this device. Use fictional details only.</p><div class="choices">'+primary('Start as a student',()=>demoLogin('student'))+btn('Preview teacher dashboard',()=>demoLogin('teacher'))+btn('Reset preview',()=>{if(confirm('Clear preview progress?')){store={};persist();login()}})+'</div><p class="pad">Preview only. No college connection or verified certificates.</p>':
 '<h2>'+(reg?'Create your account':'Welcome back')+'</h2>'+(info.oid?'<a class="primary" href="/api/auth/start">College Microsoft sign-in (optional)</a><p class="pad">First visit? Your profile is created after college sign-in.</p>':'')+(info.mail?'<p>Use any email address you can access.</p>'+field('Email address','email','email')+(reg?btn('Send verification code',async()=>{await api('auth/code',{email:$('#email').value});say('Check your inbox or spam folder for the verification code.')})+field('Verification code','code')+field('Full name','name'):'')+field('App password','password','password')+'<p><small>Use a separate app password of at least 12 characters. Do not reuse your email password.</small></p>'+row(primary(reg?'Register':'Sign in',async()=>{await api('auth/'+(reg?'register':'login'),Object.fromEntries([...main.querySelectorAll('input')].map(t=>[t.id,t.value])));await boot()})+btn(reg?'Back to sign in':'Create account',()=>login(!reg))):'')+(info.dev?row(...[btn('Student',()=>testIn('student'))+btn('Teacher',()=>testIn('teacher'))]):'')
 page('<div class="split start">'+welcome+card(tag('English Mapper · '+(demo?'Preview':'Account'))+auth)+'</div>')
}
async function testIn(role){await api('auth/test',{email:role+'@example.test'});await boot()}
async function logout(){if(!demo)await api('logout',{});me=null;S={};roster=[];actions=[];draft='';login()}
async function boot(){
 if(pages){const res=await fetch('./course.json');if(!res.ok)throw Error('The course file is missing.');window.SAMPLE=await res.json()}
 if(demo){U=SAMPLE.units;try{store=JSON.parse(localStorage.getItem((pages?'mapperStudy:'+location.pathname.replace(/index[.]html$/,''):'mapperPreview'))||'{}')}catch{}return login()}
 const code=new URLSearchParams(location.search).get('verify')
 if(code){const c=await api('verify/'+encodeURIComponent(code));return page(card(c?tag('Verified record')+'<h2>'+esc(c.name)+'</h2>English Mapper App · Level '+c.level+' · '+c.issued.slice(0,10)+'<p>Course completion · '+esc(c.code)+'</p>':'No matching certificate.'),true,false)}
 info=await api('me');me=info.me;if(!me)return login()
 S=me.state;U=await api('course');start()
}
function start(){
 if(me.teacher)return teacher()
 if(S.place)return S.level?home():placement()
 page(card(tag('Before your first lesson')+'<h1>Find your starting point</h1><p>Answer 18 questions on grammar, vocabulary, reading and listening. You can replay the audio. Your result is a study recommendation. You choose your own level.</p>'+box('Use headphones if possible. Allow about 12 minutes. Finish in one sitting.')+primary('Start placement test',()=>begin('place'))),true)
}
function profile(){page(card(tag(esc(me.email))+field('Name for future certificates','name','text',me.name)+field('Class or group','group','text',me.group)+row(primary('Save profile',async()=>{let name=$('#name').value.trim();if(!name)return say('Enter a name.');await change('profile',{name,group:$('#group').value});start()})+btn('Cancel',start))),true)}
function list(l){return U.map((u,i)=>u.level===l?i:-1).filter(i=>i>=0)}
function placementInfo(s){
 let p=s.place;if(!p)return 'Placement pending'
 let a=Object.entries(p.skills).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1])
 return tag('Placement · '+p.score+'/18')+'<h2>Recommended level '+p.level+'</h2>'+row(a.map(([k,[n,t]])=>pill(k+' '+n+'/'+t)).join(''))+'<p class="pad">'+(p.score===18?'Try advanced tasks and focus on accuracy.':'Start with '+a[0][0].toLowerCase()+'. Review one example and try it in a new situation.')+'</p><small>Advisory result. Speaking and writing are practised separately.</small>'
}
function placement(){page(card(placementInfo(S))+'<h2>Choose your level</h2><p>You can change levels at any time. Your previous work stays saved.</p><div class="grid">'+levels.map(l=>card(tag('Level '+l+' · '+list(l).length+' units')+'<h3>'+labels[l-1]+'</h3><p>'+list(l).map(i=>U[i].title).join(' · ')+'</p>'+btn('Choose Level '+l,async()=>{await change('level',{level:l});home()},l===S.place.level?'primary':''))).join('')+'</div>')}
function home(){
 let l=S.level,a=list(l),n=a.filter(i=>S[i]?.pass).length,next=a.find(i=>!S[i]?.pass),c=me.certs.find(c=>c.level===l)
 document.body.style.setProperty('--accent',colors[l-1]);document.body.style.setProperty('--pale',pales[l-1])
 page('<div class="hero row spread"><div class="copy">'+tag('Level '+l+' · '+labels[l-1])+'<h1>'+esc(me.name.split(' ')[0])+', '+(c?'you did it!':'let’s practise.')+'</h1><p>'+n+' of '+a.length+' units passed</p>'+bar(n,a.length)+row(btn(c?'View certificate':next==null?'Take final quiz':'Continue learning',()=>c?certificate(c):next==null?begin('final'+l):unit(next),'gold')+btn('Change level',placement))+'</div>'+img+'</div><h2>Your learning path</h2>'+a.map((i,k)=>'<button class="unit" data-do="'+(actions.push(()=>unit(i))-1)+'" '+(k&&!S[a[k-1]]?.pass?'disabled':'')+'><span class="num">'+(k+1)+'</span><b>'+U[i].title+'</b>'+pill(S[i]?.pass?'Passed':k&&!S[a[k-1]]?.pass?'Locked':(S['steps'+i]||0)+'/5 lessons')+'</button>').join('')+box('Pass each unit with at least 6/7, then score 6/8 on the level quiz. You may review and retry.'))
}
function unit(i){
 idx=i;draft=S[i]?.text||'';spoken=false
 let u=U[i],n=S['steps'+i]||0
 page(card(tag('Level '+u.level+' · Unit '+(list(u.level).indexOf(i)+1))+'<h2>'+u.title+'</h2>'+bar(n,5)+u.lessons.map((l,j)=>'<button class="unit" data-do="'+(actions.push(()=>teach(j))-1)+'" '+(j>n?'disabled':'')+'><span class="num">'+(j<n?'✓':j+1)+'</span><b>'+l.name+'</b></button>').join('')+row((n===5?primary('Skills studio & unit quiz',studio):primary('Continue lesson',()=>teach(n)))+btn('Back to path',home))),true)
}
function speak(t){if(!window.speechSynthesis)return say('Read the model or use the unit audio.');speechSynthesis.cancel();let a=new SpeechSynthesisUtterance(t);a.lang='en-GB';a.rate=.86;speechSynthesis.speak(a)}
function options(q){return q.slice(1,4).sort(()=>Math.random()-.5)}
function figures(){
 return '<details open><summary>Practice data · Millions of dollars</summary><table><tr><th>Year</th><th>Computers</th><th>Phones</th></tr>'+[30,35,40,45,50].map((v,i)=>'<tr><th>'+(2011+i)+'</th><td><i style="width:'+v+'%"></i>'+v+'</td><td><i style="width:'+[10,10,10,30,45][i]+'%"></i>'+[10,10,10,30,45][i]+'</td></tr>').join('')+'</table></details>'
}
function teach(j){
 lesson=j;const u=U[idx],l=u.lessons[j],q=l.q
 let check=answer=>{let ok=answer===q[1];$('#feedback').innerHTML=box(ok?'Correct. '+l.tip:'Try again. '+l.tip,ok?'success':'warn')+(ok?primary(j===4?'Go to skills studio':'Next lesson',async()=>{await change('step',{id:idx,j});j===4?studio():teach(j+1)}):'')}
 page(row(btn('‹ Unit',()=>unit(idx))+pill('Lesson '+(j+1)+' of 5'))+'<div class="pad split">'+card(tag(u.title)+'<h2>'+l.name+'</h2><p>'+esc(l.aim)+'</p>'+box('<b>Sami’s tip</b><p>'+esc(l.tip)+'</p><details><summary>Arabic hint</summary><p lang="ar" dir="rtl">'+l.ar+'</p></details>')+'<h3>Read the model</h3><p>'+esc(l.model)+'</p>'+(idx===14?figures():'')+btn('Listen to the example',()=>speak(l.model)))+card(tag('Try it yourself')+'<h2>'+esc(q[0])+'</h2><div class="choices">'+options(q).map(a=>btn(esc(a),()=>check(a))).join('')+'</div><div id="feedback" class="pad" aria-live="polite"></div>'+btn('Watch & listen',()=>media(u)))+'</div><div id="media"></div>')
}
function media(u){
 $('#media').innerHTML=card(tag('Related language practice')+'<h3>'+esc(u.video[1])+'</h3><div class="video"><iframe title="Lesson video" allowfullscreen allow="encrypted-media; picture-in-picture" src="https://www.youtube-nocookie.com/embed/'+u.video[0]+'?playsinline=1&cc_load_policy=1"></iframe></div><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+u.video[0]+'">Open on YouTube</a><p class="pad">Listen for one useful phrase. Say it again with a different detail.</p><audio controls src="'+audio(idx)+'"></audio><details><summary>Unit transcript</summary>'+esc(u.audio)+'</details>');$('#media').scrollIntoView()
}
async function record(){
 if(rec?.state==='recording'){rec.stop();return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return say('Open the HTTPS app in a supported browser or practise aloud.')
 let t=turn,local=await navigator.mediaDevices.getUserMedia({audio:true})
 if(t!==turn){local.getTracks().forEach(x=>x.stop());return}
 stream=local;let chunks=[],r
 try{r=rec=new MediaRecorder(local);r.ondataavailable=e=>chunks.push(e.data)
 r.onstop=()=>{local.getTracks().forEach(x=>x.stop());if(turn!==t)return;if(url)URL.revokeObjectURL(url)
 url=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}));$('#playback').innerHTML='<audio controls src="'+url+'"></audio><a download="practice.'+(r.mimeType.includes('mp4')?'m4a':'webm')+'" href="'+url+'">Save recording</a>';$('#record button').textContent='Record again'}
 r.start();$('#record button').textContent='Stop recording';setTimeout(()=>{if(r.state==='recording')r.stop()},90000)
 }catch(e){local.getTracks().forEach(x=>x.stop());throw e}
}
function studio(){
 const u=U[idx]
 page(row(btn('‹ Lessons',()=>unit(idx))+pill(u.title))+'<div class="split pad">'+card(tag('01 · Listening')+'<h2>Listen for details</h2><p>Listen once for the main idea. Play it again and note two details.</p><audio controls src="'+audio(idx)+'"></audio><details><summary>Check the transcript</summary><p>'+esc(u.audio)+'</p></details>'+btn('Related video',()=>media(u))+'<div id="media"></div>')+card(tag('02 · Speaking & writing')+'<h2>Make it yours</h2><p>'+esc(u.project)+'</p>'+(idx===14?figures():'')+'<div id="record">'+btn('Record your voice',record)+'</div><div id="playback"></div><p><small>Up to 90 seconds. Audio stays on this device. Save it before leaving. If a microphone is unavailable, practise aloud.</small></p><label><input type="checkbox" id="spoken" '+(spoken?'checked':'')+'>I practised aloud and checked my clarity.</label><label>Write your response<textarea id="draft" maxlength="1500" placeholder="At least five words. Use fictional details.">'+esc(draft)+'</textarea></label><p><small>Your written response appears in your progress report. Speaking is self-reported.</small></p>'+primary('Start unit quiz',()=>{draft=$('#draft').value;spoken=$('#spoken').checked;if(!spoken||draft.trim().split(/\s+/).length<5)return say('Complete the speaking check and write at least five words.');begin(idx)}))+'</div>')
}
async function begin(id){
 const questions=demo?engine(SAMPLE).set(String(id)).map(x=>({q:x[0],options:options(x),skill:x[4],audio:x[5]})):await api('quiz/'+id)
 quiz={id,questions,k:0,choices:[]};ask()
}
function ask(){
 let {id,questions,k,choices}=quiz,q=questions[k],n=questions.length
 page(card(tag((id==='place'?'Placement test':String(id).startsWith('final')?'Level quiz':'Unit quiz')+' · '+(k+1)+' / '+n)+bar(k,n)+(q.skill?'<p>'+pill(q.skill)+'</p>':'')+(q.audio!=null?'<audio controls src="'+audio(q.audio)+'"></audio>':'')+'<h2>'+esc(q.q)+'</h2>'+q.options.map((a,i)=>'<label class="unit"><input type="radio" name="choice" value="'+i+'" '+(choices[k]===a?'checked':'')+'>'+esc(a)+'</label>').join('')+row((k?btn('Previous',()=>{quiz.k--;ask()}):'')+primary(k+1===n?'Submit answers':'Next question',async()=>{
 const input=$('input:checked');if(!input)return say('Select an answer first.')
 choices[k]=q.options[input.value]
 if(k<n-1){quiz.k++;return ask()}
 const result=await change('submit',{id,choices,...(typeof id==='number'?{text:draft,spoken}:{})})
 if(id==='place')return placement()
 const final=String(id).startsWith('final'),c=me.certs.find(c=>c.level===S.level)
 page(card(tag(final?'Level assessment':'Unit assessment')+'<h1>'+result.score+' / '+result.total+'</h1>'+box(result.pass?'Passed. Your progress has been saved.':'Review these questions and try again.',result.pass?'success':'warn')+result.feedback.map((ok,i)=>ok?'':'<p><b>'+esc(questions[i].q)+'</b><br>Your choice · '+esc(choices[i])+'</p>').join('')+row(result.pass?primary(final?'Open certificate':'Continue path',()=>final?certificate(c):home()):primary('Retry',()=>begin(id)),)+row(btn('Progress report',()=>report(me))+btn('My path',home))),true)
 }))),true)
}
function report(u){
 const s=u.state
 page(row(btn('‹ Back',me.teacher?teacher:start)+btn('Print / Save PDF',()=>window.print()))+'<div class="pad">'+card(tag('Student progress · '+esc(u.group))+'<h2>'+esc(u.name)+'</h2><p>'+esc(u.email)+' · '+(u.updated?.slice(0,10)||'Today')+'</p>'+placementInfo(s))+'</div>'+levels.map(l=>{
 let ids=list(l),n=ids.filter(i=>s[i]?.pass).length,f=s['final'+l],c=u.certs.find(x=>x.level===l)
 return card(tag('Level '+l+(s.level===l?' · Selected':''))+'<h2>'+n+'/'+ids.length+' units passed</h2>'+bar(n,ids.length)+ids.map(i=>{let x=s[i];return '<div class="student"><b>'+U[i].title+'</b><small>'+(s['steps'+i]||0)+'/5 lessons · '+(x?x.score+'/7 · '+x.tries+' attempt(s) · '+(x.pass?'Passed':'Review needed')+' · '+x.at.slice(0,10):'Quiz pending')+'</small>'+(x?'<small>Speaking · self-reported</small><p>Writing · '+esc(x.text)+'</p>':'')+'</div>'}).join('')+'<p class="pad">Final quiz · '+(f?f.score+'/8':'Pending')+'</p>'+(c?btn('View certificate',()=>certificate(c)):''))
 }).join('')+'<p>Next step · '+(s.level?(list(s.level).map(i=>!s[i]?.pass?U[i].title:null).find(Boolean)||(s['final'+s.level]?.pass?'Choose another level':'Complete your level quiz')):'Choose a level after placement.')+'</p>',true)
}
async function teacher(){
 roster=demo?(store.student?[store.student]:[]):await api('class')
 page('<div class="hero">'+tag('Teacher dashboard')+'<h1>Class progress</h1>'+row(btn('Refresh reports',teacher)+btn('Export CSV',csv))+'</div><div class="grid">'+[['Students',roster.length],['Placement complete',roster.filter(u=>u.state.place).length],['Certificates',roster.reduce((n,u)=>n+u.certs.length,0)]].map(([x,n])=>card(tag(x)+'<div class="score">'+n+'</div>')).join('')+'</div>'+card('<h2>Student reports</h2><input id="search" placeholder="Find a name, group or email" aria-label="Find student"><div id="students"></div>'))
 function filter(){
 $('#students').innerHTML=roster.filter(u=>[u.name,u.group,u.email].join(' ').toLowerCase().includes($('#search').value.toLowerCase())).map(u=>'<div class="student row spread"><div><b>'+esc(u.name)+'</b><small>'+esc(u.group)+' · '+esc(u.email)+'</small><small>'+(u.state.level?'Level '+u.state.level+' · ':'')+U.filter((_,i)=>u.state[i]?.pass).length+' units passed · '+(u.updated?.slice(0,10)||'New')+'</small></div>'+btn('View report',()=>report(u))+'</div>').join('')||'<p class="pad">No matching reports yet.</p>'
 }
 $('#search').oninput=filter;filter()
 if(!demo){const current=turn;poll=setInterval(async()=>{if(document.hidden)return;try{const rows=await api('class');if(current===turn&&JSON.stringify(rows)!==JSON.stringify(roster)){let value=$('#search').value;await teacher();$('#search').value=value;$('#search').dispatchEvent(new Event('input'))}}catch{clearInterval(poll);say('Use Refresh reports to reconnect.')}},30000)}
}
function csv(){
 let rows=[['Name','Email','Group','Placement /18','Recommended','Selected','L1 units','L2 units','L3 units','L1 final /8','L2 final /8','L3 final /8','Certificates','Updated'],...roster.map(u=>[u.name,u.email,u.group,u.state.place?.score,u.state.place?.level,u.state.level,...levels.map(l=>list(l).filter(i=>u.state[i]?.pass).length),...levels.map(l=>u.state['final'+l]?.score),u.certs.length,u.updated])]
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/^\s*([=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}));a.download='English-Mapper-Class.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function certificate(c){
 page('<div class="certificate">'+tag('English Mapper App · Vocational English')+'<div class="seal">✦</div><h1>Certificate of Completion</h1><p>'+(demo||info?.dev?'Independent practice · Unverified':'This certifies that')+'</p><h2>'+esc(c.name)+'</h2><p>successfully completed the English Mapper learning path</p><h3>Level '+c.level+' · '+labels[c.level-1]+'</h3><p>'+list(c.level).length+' units · '+list(c.level).length*5+' lessons · Final quiz passed</p><p>Issued '+c.issued.slice(0,10)+'</p><small>Record · '+c.code+'</small>'+(!demo&&!info.dev?'<small>Verify at '+esc(location.origin)+'/?verify='+c.code+'</small>':'')+'<p><small>App-issued training record. This is not an institutional qualification or an official language proficiency score.</small></p></div><div class="pad noPrint">'+row(primary('Print / Save PDF',()=>window.print())+btn('Back',start))+'</div>',true)
}
if((pages||!demo)&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
boot().catch(e=>{main.textContent=pages?'Unable to load course.json. Please reload the page.':'Connection needed. Please reopen the app online. '+e.message})
