// Stem | key | distractors | explanation | Reserved | transfer task
const items=`My brother ___ in Doha.|lives|live|living|are living|A single third-person subject takes -s in the present simple||Describe where two people live using he and they
___ there any chairs in the room?|Are|Is|Does|Has|Chairs is plural so use are there||Ask about chairs and then one desk
We ___ the museum last Saturday.|visited|visit|have visited|are visiting|A finished past time calls for the past simple||Write three things you did last weekend
This bag is ___ than mine.|heavier|heavy|heaviest|more heavier|Use a comparative before than without doubling it||Compare two suitcases for size and weight
I ___ her since we were children and we still meet every week.|have known|know|am knowing|knew|A continuing state beginning in the past takes the present perfect||Write about a friendship using since and for
If I had more free time now I ___ a course but my schedule is full.|would take|will take|took|have taken|Use would for an imagined result in the present||Imagine having an extra hour each day
By the time the doors open tomorrow the crew ___ all the seats.|will have installed|has installed|had installed|would install|The work will be complete before a future point||Predict what you will have finished by Friday
Had the driver seen the sign he ___ the turn yesterday.|would not have missed|will not miss|would not miss|has not missed|Had the driver seen is an unreal past condition||Rewrite an old mistake using Had I known
You use a ___ to unlock a door.|key|cup|ticket|plate|A key opens a lock||Describe three objects by their use
The street is very quiet so there is very little ___.|noise|space|light|time|Quiet describes a low level of sound||Describe the street at two times of day
Could I ___ your pen for a minute? I will give it back.|borrow|lend|keep permanently|sell|Borrow means receive something temporarily||Ask to borrow a charger then offer to lend one
The train is twenty minutes late. The screen says ___.|delayed|on time|sold out|cancelled|A delay means later than planned||Announce a delay and a cancellation separately
We must ___ a decision before noon.|make|do|put|set|Make a decision is the usual word combination||Explain a decision you need to make
The client moved the deadline forward from Friday to Wednesday. We have ___ time.|less|more|unlimited|the same amount of|Moving a deadline forward here means an earlier date||Write a message moving a deadline forward
The figures are provisional and may change. Treat them as ___.|preliminary|definitive|irrelevant|fabricated|Provisional results are subject to revision||Explain why a budget is still provisional
To offset rising costs the company reduced waste. What does offset mean here?|counterbalance|estimate|ignore|report|Savings counteract the increase in costs||Propose a measure to offset a price increase
Library hours • Monday to Thursday 9–5 • Friday closed. Can you visit on Friday?|No|Only before noon|Only after noon|All day|The notice explicitly says closed on Friday||Write opening hours and one exception
Maya left her blue coat at home and wore a red jacket to work. What did she wear to work?|A red jacket|A blue coat|Both items|Neither item|Look for the object after wore||Describe what someone wore and what they left behind
The tour starts at 10:30. Meet outside the gate 15 minutes before it starts. When should you meet?|10:15|10:30|10:45|10:00|Count back fifteen minutes from the start||Write a new schedule with a meeting time
Please return the form by email unless you are visiting our office. Visitors can hand it in at reception. What can a visitor do?|Leave it at reception|Only send it by post|Ignore the form|Wait for a phone call|Visitors have an alternative to email||Explain the rule and the exception
Lina normally cycles to work. After checking the forecast she took an umbrella and bought a bus ticket. What is most likely?|She expected rain|She sold her bike|She changed jobs|The bus was free|The umbrella and change of transport support the inference||List two clues and one inference
The team tested two designs. The cheaper one was easier to build but customers preferred the other. It was therefore selected despite the extra cost. What was selected?|The design customers preferred|The cheaper design|Both designs|Neither design|It refers to the other design preferred by customers||Summarise the choice and its reason
A trial reduced waiting times at two clinics. Both had recently hired extra staff. The authors recommend testing the system elsewhere before adopting it widely. Why are they cautious?|Staffing may explain the improvement|Waiting times increased|The clinics rejected the trial|No results were collected|Another change could have caused the effect||Suggest how a second trial could separate the two effects
The editor welcomes the new transport proposal but notes that its projected savings depend on passenger numbers the city has never achieved. Which view best matches the editor’s?|Supportive with reservations|Entirely opposed|Certain the savings will follow|Indifferent to the proposal|Welcomes signals support while the assumption creates doubt||Write a balanced two-sentence evaluation`.split('\n').map(row=>row.split('|'))
const areas=()=>[('Grammar'),('Vocabulary'),('Reading'),('Listening'),('Writing'),('Speaking')]
const aims=()=>[('Everyday English'),('Travel'),('Work'),('Academic English')]
const currentTest=()=>state.exam
const fullDone=()=>currentTest()?.scores?.length===6
const position=()=>{let d=currentTest();return !d?0:d.a.length+d.ears.length+d.self.length}
function entryCard(){
 let d=currentTest(),done=fullDone()&&!(d.verify?.length<8),n=position()+(d?.verify?.length||0)
 return `<section class="panel dark entry"><div><small>English Mapper App • ${done?('7 days'):('Diagnostic')}</small><h2>${done?('Your weekly plan'):('Where should you start?')}</h2><p>${done?aims()[d.goal]+' · '+d.time+(' min daily')+' · '+Object.keys(d.done).length+' / 7':('38 questions and two practical tasks for a personal study plan')}</p>${d?bar(done?Object.keys(d.done).length:n,done?7:40):''}</div><div class="row">${btn(done?('Open plan'):d?('Resume')+' '+n+'/40':('Full diagnostic'),'beginQuiz()','cta')}${done?btn(('Results'),"go('report')"):''}</div></section>`
}
function beginQuiz(){if(currentTest()?.verify?.length<8)return beginVerification();go(fullDone()?'weekplan':'placement')}
function prefs(d){return field(('Learning goal'),'aim',aims().map((x,i)=>[i,x]),d?.goal??state.personal?.goal??0)+field(('Minutes per day'),'daily',[15,20,30,45,60].map(x=>[x,x]),d?.time??state.personal?.time??state.minutes)}
function launchExam(){
 state.exam={a:[],ears:[],self:[],written:'',goal:+$('#aim').value,time:+$('#daily').value,done:{},orders:Array.from({length:30},(_,i)=>{let x=i<24?[0,1,2,3]:[0,1,2];for(let n=x.length-1;n;n--){let j=Math.floor(Math.random()*(n+1));[x[j],x[n]]=[x[n],x[j]]}return x})}
 go('placement')
}
function answerFull(n,v){
 let d=currentTest()
 if(position()!==n||n>=30||!d.orders[n].includes(v))return
 if(n>=24&&!$('#examAudio').dataset.finished){$('#notice').textContent=('Play the clip to the end first');return}
 ;(n<24?d.a:d.ears).push(v);go('placement')
}
function saveRubric(i,v){let d=currentTest();(d.pending??={})[i]=v;save()}
function placement(){
 let d=currentTest(),n=position()
 if(!d)return `<section class="panel paper stack"><h2>${('English diagnostic')}</h2><p>${('Allow about 25–35 minutes. Answer independently. Progress saves after each answer on this browser.')}</p><p>${('32 language and reading questions • 6 VOA listening questions from the short check • writing and speaking with self-assessment')}</p><p>${('Reading targets A1–B2. No overall CEFR grade. Repeated clips may affect scores.')}</p>${prefs()}${btn(('Start'),'launchExam()','cta')}</section>`
 if(n===32)return fullDone()?report():verificationPage()
 let k=n<24?Math.floor(n/8):n<30?3:n-26,q=items[n],p=probes[n-24]
 return `<section class="panel paper stack exam"><div class="row between"><h2>${areas()[k]}</h2><bdi>${n+1} / 40</bdi></div>${bar(n,40)}
 ${n<30?`<h3 dir="${q?'ltr':'auto'}">${q?q[0]:(p[2])}</h3>${p?`${externalProbe(n-24,'examAudio','notice')}`:''}<div class="choices" dir="ltr">${d.orders[n].map((v,i)=>btn('<b>'+('ABCD'[i])+'</b> '+(q?q[v+1]:p[4][v]),'answerFull('+n+','+v+')')).join('')}</div>`:production(n)}<div>${btn(('Save and exit'),"go('home')",'chip')}</div></section>`
}
function production(n){
 let w=n===30,d=currentTest(),rubric=w?
 [('I explained why I cannot attend'),('I suggested a specific alternative'),('I asked for confirmation politely'),('I linked my ideas in clear sentences')]:
 [('I described the problem'),('I explained its impact'),('I asked for a solution politely'),('I spoke clearly without reading')]
 return `<h3 dir="ltr">${w?'You cannot attend a meeting tomorrow. Email the organiser. Explain why, suggest another time and ask for confirmation.':'Your hotel room is noisy. Speak to reception. Describe the problem, explain its impact and request a solution.'}</h3>
 ${w?`<p>${('Aim for 40–70 words. Write what you can.')}</p><textarea dir="ltr" aria-label="Email" rows="6" maxlength="1800" oninput="currentTest().written=this.value;save();$('#wc').textContent=wordCount(this.value)">${e(d.written)}</textarea><small><span id="wc">${wordCount(d.written)}</span> ${('words')}</small>`:`<p>${('Speak for 30–45 seconds. Recording is optional and discarded when you leave. No automatic pronunciation score.')}</p><button id="record" onclick="record()">${('Record')}</button><div id="sound"></div><label><input type="checkbox" id="spoke"> ${('I answered aloud')}</label>`}
 <h3>${('Self-assessment • select what you achieved')}</h3>${rubric.map((r,i)=>'<label class="criterion"><input type="checkbox" id="rub'+i+'" onchange="saveRubric('+i+',this.checked)" '+(d.pending?.[i]?'checked':'')+'> '+r+'</label>').join('')}<p id="notice" role="alert"></p><div class="row">${btn(w?('Continue'):('Continue to reading check'),'rateFull('+n+',false)','cta')}${btn(('Unable to respond • start with support'),'rateFull('+n+',true)')}</div>`
}
const wordCount=s=>s.trim()?s.trim().split(/\s+/).length:0
function rateFull(n,unable){
 let d=currentTest()
 if(position()!==n)return
 if(!unable&&(n===30?!/[a-z]/i.test(d.written):!$('#spoke').checked)){$('#notice').textContent=('Write in English or confirm you spoke first');return}
 d.self.push(unable?null:[0,1,2,3].map(i=>!!$('#rub'+i).checked))
 delete d.pending; if(n===30)return go('placement')
 beginVerification()
}
const totals=[8,8,16,6,4,4]
function evaluateFull(d){
 let correct=a=>a.filter(v=>v===0).length
 d.scores=[0,8,16].map(i=>correct(d.a.slice(i,i+8))).concat(correct(d.ears),d.self.map(a=>a?a.filter(Boolean).length:0))
 let ev=readEvidence(readingAnswers(d))
 d.scores[2]=correct(readingAnswers(d))
 d.readingBand=ev.gap?null:ev.band;delete d.level
 d.form=formVersion
 d.ranking=[0,1,2,3,4,5].sort((a,b)=>d.scores[a]/denom(d,a)-d.scores[b]/denom(d,b)||a-b)
}
function denom(d,k){return k===2&&!hasEvidence(d)?8:totals[k]}
function report(){
 if(!fullDone())return placement()
 let d=currentTest(),raw=d.scores.slice(0,4).reduce((a,b)=>a+b)
 return `<div class="paper stack"><section class="panel dark"><small>${('Reading practice indicator only')}</small><h2>${readingTitle(d)}</h2><h3>${d.scores.every((v,i)=>v===denom(d,i))?('Extension practice'):('First priority')} • ${areas()[(d.initialRanking||d.ranking)[0]]}</h3><p>${('Based on the automatically marked questions only')} <bdi>${raw} / ${hasEvidence(d)?38:30}</bdi></p>${btn(('Open my 7-day plan'),"go('weekplan')",'cta')}</section>
 ${profile(d)}
 <section class="panel"><h3>${('Skill profile')}</h3>${d.scores.map((s,k)=>`${k===4?'<h3>'+('Self-assessment • used for priorities only')+'</h3>':''}<div class="row between"><b>${areas()[k]}</b><bdi>${k>=4&&!d.self[k-4]?('Needs support'):s+' / '+denom(d,k)}</bdi></div>${bar(s,denom(d,k))}`).join('')}
 ${d.written?'<details><summary>'+('Your email')+'</summary><p dir="ltr">'+e(d.written)+'</p></details>':''}</section>
 <section class="panel"><h3>${('Answer review')}</h3>${d.a.concat(d.ears).map((v,i)=>{let q=items[i],p=probes[i-24],opts=q?q.slice(1,5):p[4];return `<details><summary>${i+1} · ${areas()[Math.floor(i/8)]} · ${v===0?('Correct'):('Review')}</summary><p dir="auto">${q?q[0]:(p[2])}</p>${p?'<a target="_blank" rel="noopener" href="'+clips[p[0]].source+'">VOA • '+p[1]+' s ↗</a>':''}<p>${('Your answer')} • <bdi>${opts[v]}</bdi></p><bdi>${opts[0]}</bdi><p>${q?(q[5]):(p[5])}</p></details>`}).join('')}</section>
 <details class="panel"><summary>${('Retake diagnostic')}</summary><p>${('This clears your report, draft, plan and previous weeks. Questions repeat.')}</p>${btn(('Clear and start again'),"delete state.exam;go('placement')")}</details></div>`
}
const contexts=[
 ['Invite a friend to dinner','Describe a change in your routine','Compare two neighbourhoods','Ask a neighbour for help','Explain a delayed delivery','Recommend a local café','Arrange an outing with a friend'],
 ['Ask for a seat change','Confirm a hotel reservation','Report missing luggage','Ask for directions','Change a train ticket','Request a refund','Explain a missed connection'],
 ['Introduce yourself to a colleague','Reschedule a meeting','Explain a delay','Ask for feedback','Summarise a client call','Propose a solution','Present a project update'],
 ['Introduce your research topic','Ask for an extension','Compare two courses','Summarise a lecture','Ask a tutor for clarification','Defend an opinion','Present a study proposal']]
const aimLessons=[['D43','N13','D40','N2','S3','D48','D47'],['P1','H1','P2','B2','R5','S4','R4'],['V1','D15','D16','D17','B1','D37','D39'],['D49','D16','D45','D31','D17','D46','D49']]
function scheduleFor(d){
 let [a,b,c,f,g,h]=d.ranking,seq=[a,b,c,a,f,b,a],second=[g,h,a,c,b,f,b],visits=Array(6).fill(0)
 return seq.map((k,i)=>[k,second[i]].map(s=>({s,n:visits[s]++})))
}
function activity(d,{s,n}){
 let html='',action='',idx=s===2&&hasEvidence(d)?Math.min(3,readEvidence(readingAnswers(d)).n):Math.min(3,Math.floor(d.scores[s]/denom(d,s)*4))
 if(s<3){
 let extra=s===2&&hasEvidence(d),pool=items.slice(8*s,8*s+8).concat(extra?verification:[]),ans=d.a.slice(8*s,8*s+8).concat(extra?d.verify:[])
 let ids=pool.map((_,i)=>i).sort((a,b)=>Number(ans[a]===0)-Number(ans[b]===0)||Math.abs(Math.floor(a%8/2)-idx)-Math.abs(Math.floor(b%8/2)-idx))
 let id=ids[(n+3*(weekNo(d)-1))%ids.length],q=pool[id]
 html=`<small>${id>=8?('Extra text'):('Question')} ${id>=8?id-7:s*8+id+1} • ${ans[id]?('Review'):('Extend')}</small><p dir="ltr">${q[0].replace('___',q[1])}</p><p>${(q[5])}</p><b dir="ltr">${q[7]||'Find the words supporting your answer and explain why a different option is wrong.'}</b>`
 }else if(s===3){
 let j=learningItem(d,{s,n})
 html=('Listen once for meaning and again for details. Retell the clip.')
 action=btn(clipName(j),'listen('+j+')','chip')
 }else{
 let list=all.filter(u=>u.skill===(s===4?'W':'S')).sort((x,y)=>Math.abs(levels.indexOf(x.level)-idx)-Math.abs(levels.indexOf(y.level)-idx)),u=list[(n+3*(weekNo(d)-1))%list.length]
 let cues=s===4?[('Explain why'),('Give a specific detail'),('End with a polite question'),('Link ideas clearly')]:[('Describe the situation'),('Explain the impact'),('Request a solution'),('Speak without reading')]
 let focus=d.self[s-4]?.findIndex(x=>!x)??0
 html=cues[focus<0?n%4:focus]+'<p dir="ltr">'+u.prompt+'</p>'
 action=btn(label(u)+' · '+u.level,"task('"+u.id+"')",'chip')
 }
 return '<div>'+html+'</div>'+action
}
function setWeek(){
 let d=currentTest(),goal=+$('#aim').value
 if(goal!==d.goal){d.done={};d.notes={};d.round={};d.dayScores={};d.startCounts=clips.map((_,i)=>attempts(i).length)}
 d.goal=goal;d.time=+$('#daily').value;go('weekplan')
}
function toggleDay(i){
 let d=currentTest()
 if(d.done[i])delete d.done[i];else{
 let scores=dayResults(d,i)
 if(scores.some(v=>v==null)){$('#msg'+i).textContent=('Complete both checks above first');return}
 ;(d.dayScores??={})[i]=scores;d.done[i]=true;markActivity()
 }
 go('weekplan')
}
function weekplan(){
 if(!fullDone())return placement()
 let d=currentTest(),days=scheduleFor(d),nextDay=days.findIndex((_,i)=>!d.done[i]),block=Math.floor(d.time/3)
 return `<div class="paper stack"><section class="panel dark"><small>${('Week ')}${weekNo(d)} • ${aims()[d.goal]} • ${7*d.time} ${('minutes this week')}</small><h2>${nextDay<0?('Week complete'):('Continue • Day ')+(nextDay+1)}</h2><p>${('Extra sessions for')} ${d.ranking.slice(0,2).map(i=>areas()[i]).join(' + ')} • ${Object.keys(d.done).length} / 7</p>${bar(Object.keys(d.done).length,7)}${btn(('Diagnostic report'),"go('report')")}</section>
 ${weekFeedback(d)}${courseCard()}
 ${nextDay<0?'<section class="panel warm"><h3>'+('Ready for the next week?')+'</h3><p>'+('Your answers and self-checks guide the next week. Earlier exercises may return for review.')+'</p>'+btn(('Start next week'),'rollWeek()','cta')+'</section>':''}
 <details class="panel"><summary>${('Change daily time or goal')}</summary>${prefs(d)}<p>${('Changing your goal resets day marks and notes.')}</p>${btn(('Update plan'),'setWeek()')}</details>
 ${days.map((pair,i)=>`<details class="panel day" ${i===nextDay?'open':''}><summary>${d.done[i]?'✓ ':''}${('Day ')}${i+1} • ${pair.map(x=>areas()[x.s]).join(' + ')} • ${d.time} ${('min')}</summary>
 ${pair.map((x,b)=>`<section><h3>${b===0?block+Math.floor(block/2):block} ${('min')} • ${areas()[x.s]}</h3>${activity(d,x)}<div id="step${i}${b}">${d.done[i]&&!d.dayScores?.[i]?'':stepCheck(d,x,i,b)}</div></section>`).join('')}
 <section><h3>${Math.ceil(block/2)} ${('min')} • ${('Apply it')}</h3><p dir="ltr">${contexts[d.goal][(i+weekNo(d)-1)%7]}</p>${btn(('Related lesson')+' · '+label(by(aimLessons[d.goal][(i+weekNo(d)-1)%7])),"task('"+aimLessons[d.goal][(i+weekNo(d)-1)%7]+"')",'chip')}<p>${i===6?('Repeat the hardest task from this week and compare both attempts.'):('Say or write an answer using two things from today.')}</p><textarea rows="3" dir="auto" maxlength="1600" aria-label="Day ${i+1}" oninput="(currentTest().notes??={})[${i}]=this.value;save()">${e(d.notes?.[i]||'')}</textarea></section>
 <p role="status" id="msg${i}"></p>${btn(d.done[i]?('Undo completion'):('I completed this day'),'toggleDay('+i+')','cta')}</details>`).join('')}</div>`
}