// Stem | key | distractors | explanation | Arabic explanation | transfer task
const items=`My brother ___ in Doha.|lives|live|living|are living|A single third-person subject takes -s in the present simple|مع المفرد الغائب بنضيف s في المضارع البسيط|Describe where two people live using he and they
___ there any chairs in the room?|Are|Is|Does|Has|Chairs is plural so use are there|لو بتسأل عن وجود حاجات بالجمع استخدم Are there|Ask about chairs and then one desk
We ___ the museum last Saturday.|visited|visit|have visited|are visiting|A finished past time calls for the past simple|وقت محدد انتهى في الماضي محتاج الماضي البسيط|Write three things you did last weekend
This bag is ___ than mine.|heavier|heavy|heaviest|more heavier|Use a comparative before than without doubling it|مع than استخدم صيغة المقارنة مرة واحدة|Compare two suitcases for size and weight
I ___ her since we were children and we still meet every week.|have known|know|am knowing|knew|A continuing state beginning in the past takes the present perfect|حالة بدأت زمان ولسه مستمرة بنستخدم معاها المضارع التام|Write about a friendship using since and for
If I had more free time now I ___ a course but my schedule is full.|would take|will take|took|have taken|Use would for an imagined result in the present|استخدم would لنتيجة افتراضية في الحاضر|Imagine having an extra hour each day
By the time the doors open tomorrow the crew ___ all the seats.|will have installed|has installed|had installed|would install|The work will be complete before a future point|الفعل هيكتمل قبل نقطة محددة في المستقبل|Predict what you will have finished by Friday
Had the driver seen the sign he ___ the turn yesterday.|would not have missed|will not miss|would not miss|has not missed|Had the driver seen is an unreal past condition|الجملة بتفترض عكس اللي حصل في الماضي|Rewrite an old mistake using Had I known
You use a ___ to unlock a door.|key|cup|ticket|plate|A key opens a lock|المفتاح بيفتح القفل|Describe three objects by their use
The street is very quiet so there is very little ___.|noise|space|light|time|Quiet describes a low level of sound|الهدوء مرتبط بقلة الصوت|Describe the street at two times of day
Could I ___ your pen for a minute? I will give it back.|borrow|lend|keep permanently|sell|Borrow means receive something temporarily|borrow لما تاخد حاجة مؤقتا و lend لما تسلفها|Ask to borrow a charger then offer to lend one
The train is twenty minutes late. The screen says ___.|delayed|on time|sold out|cancelled|A delay means later than planned|التأخير معناه الموعد اتأجل مش إن الرحلة اتلغت|Announce a delay and a cancellation separately
We must ___ a decision before noon.|make|do|put|set|Make a decision is the usual word combination|التعبير الشائع لاتخاذ قرار هو make a decision|Explain a decision you need to make
The client moved the deadline forward from Friday to Wednesday. We have ___ time.|less|more|unlimited|the same amount of|Moving a deadline forward here means an earlier date|الأربعاء قبل الجمعة فالمتاح وقت أقل|Write a message moving a deadline forward
The figures are provisional and may change. Treat them as ___.|preliminary|definitive|irrelevant|fabricated|Provisional results are subject to revision|النتائج المبدئية قابلة للتعديل|Explain why a budget is still provisional
To offset rising costs the company reduced waste. What does offset mean here?|counterbalance|estimate|ignore|report|Savings counteract the increase in costs|التوفير بيعوض جزء من الزيادة|Propose a measure to offset a price increase
Library hours • Monday to Thursday 9–5 • Friday closed. Can you visit on Friday?|No|Only before noon|Only after noon|All day|The notice explicitly says closed on Friday|الإعلان بيقول إن المكتبة مقفولة الجمعة|Write opening hours and one exception
Maya left her blue coat at home and wore a red jacket to work. What did she wear to work?|A red jacket|A blue coat|Both items|Neither item|Look for the object after wore|دور على الحاجة اللي بعد wore|Describe what someone wore and what they left behind
The tour starts at 10:30. Meet outside the gate 15 minutes before it starts. When should you meet?|10:15|10:30|10:45|10:00|Count back fifteen minutes from the start|ارجع ربع ساعة من وقت البداية|Write a new schedule with a meeting time
Please return the form by email unless you are visiting our office. Visitors can hand it in at reception. What can a visitor do?|Leave it at reception|Only send it by post|Ignore the form|Wait for a phone call|Visitors have an alternative to email|الزوار عندهم اختيار تاني غير الإيميل|Explain the rule and the exception
Lina normally cycles to work. After checking the forecast she took an umbrella and bought a bus ticket. What is most likely?|She expected rain|She sold her bike|She changed jobs|The bus was free|The umbrella and change of transport support the inference|الشمسية وتغيير المواصلات قرينتين على توقع المطر|List two clues and one inference
The team tested two designs. The cheaper one was easier to build but customers preferred the other. It was therefore selected despite the extra cost. What was selected?|The design customers preferred|The cheaper design|Both designs|Neither design|It refers to the other design preferred by customers|الضمير بيرجع للتصميم اللي فضله العملاء|Summarise the choice and its reason
A trial reduced waiting times at two clinics. Both had recently hired extra staff. The authors recommend testing the system elsewhere before adopting it widely. Why are they cautious?|Staffing may explain the improvement|Waiting times increased|The clinics rejected the trial|No results were collected|Another change could have caused the effect|تعيين موظفين زيادة ممكن يكون هو السبب|Suggest how a second trial could separate the two effects
The editor welcomes the new transport proposal but notes that its projected savings depend on passenger numbers the city has never achieved. Which view best matches the editor’s?|Supportive with reservations|Entirely opposed|Certain the savings will follow|Indifferent to the proposal|Welcomes signals support while the assumption creates doubt|فيه ترحيب بالفكرة مع تحفظ على الافتراضات|Write a balanced two-sentence evaluation`.split('\n').map(row=>row.split('|'))
const areas=()=>[t('Grammar','القواعد'),t('Vocabulary','المفردات'),t('Reading','القراءة'),t('Listening','الاستماع'),t('Writing','الكتابة'),t('Speaking','المحادثة')]
const aims=()=>[t('Everyday English','الإنجليزية اليومية'),t('Travel','السفر'),t('Work','الشغل'),t('Academic English','الدراسة')]
const currentTest=()=>state.exam
const fullDone=()=>currentTest()?.scores?.length===6
const position=()=>{let d=currentTest();return !d?0:d.a.length+d.ears.length+d.self.length}
function entryCard(){
 let d=currentTest(),done=fullDone()&&!(d.verify?.length<8),n=position()+(d?.verify?.length||0)
 return `<section class="panel dark entry"><div><small>EnglishMap • ${done?t('7 days','٧ أيام'):t('Diagnostic','تشخيص')}</small><h2>${done?t('Your weekly plan','خطتك الأسبوعية'):t('Where should you start?','تبدأ منين؟')}</h2><p>${done?aims()[d.goal]+' · '+d.time+t(' min daily',' دقيقة يوميا')+' · '+Object.keys(d.done).length+' / 7':t('38 questions and two practical tasks for a personal study plan','٣٨ سؤال ومهمتين عمليتين عشان نجهز خطة تناسبك')}</p>${d?bar(done?Object.keys(d.done).length:n,done?7:40):''}</div><div class="row">${btn(done?t('Open plan','افتح الخطة'):d?t('Resume','كمّل الاختبار')+' '+n+'/40':t('Full diagnostic','ابدأ الاختبار التشخيصي'),'beginQuiz()','cta')}${done?btn(t('Results','النتيجة'),"go('report')"):''}</div></section>`
}
function beginQuiz(){if(currentTest()?.verify?.length<8)return beginVerification();go(fullDone()?'weekplan':'placement')}
function prefs(d){return field(t('Learning goal','هدف الدراسة'),'aim',aims().map((x,i)=>[i,x]),d?.goal??state.personal?.goal??0)+field(t('Minutes per day','دقايق الدراسة يوميا'),'daily',[15,20,30,45,60].map(x=>[x,x]),d?.time??state.personal?.time??state.minutes)}
function launchExam(){
 state.exam={a:[],ears:[],self:[],written:'',goal:+$('#aim').value,time:+$('#daily').value,done:{},orders:Array.from({length:30},(_,i)=>{let x=i<24?[0,1,2,3]:[0,1,2];for(let n=x.length-1;n;n--){let j=Math.floor(Math.random()*(n+1));[x[j],x[n]]=[x[n],x[j]]}return x})}
 go('placement')
}
function answerFull(n,v){
 let d=currentTest()
 if(position()!==n||n>=30||!d.orders[n].includes(v))return
 if(n>=24&&!$('#examAudio').dataset.finished){$('#notice').textContent=t('Play the clip to the end first','اسمع المقطع للآخر الأول');return}
 ;(n<24?d.a:d.ears).push(v);go('placement')
}
function saveRubric(i,v){let d=currentTest();(d.pending??={})[i]=v;save()}
function placement(){
 let d=currentTest(),n=position()
 if(!d)return `<section class="panel paper stack"><h2>${t('English diagnostic','اختبار تشخيص الإنجليزي')}</h2><p>${t('Allow about 25–35 minutes. Answer independently. Progress saves after each answer on this browser.','خصص حوالي ٢٥ إلى ٣٥ دقيقة وجاوب من غير مساعدة وإجاباتك بتتحفظ على المتصفح ده')}</p><p>${t('32 language and reading questions • 6 VOA listening questions from the short check • writing and speaking with self-assessment','٣٢ سؤال قواعد ومفردات وقراءة و٦ أسئلة من تشخيص استماع VOA ومهمتين كتابة ومحادثة بتقييم ذاتي')}</p><p>${t('Reading targets A1–B2. No overall CEFR grade. Repeated clips may affect scores.','مؤشر القراءة بيستهدف A1 إلى B2 من غير حكم شامل على مستواك وتكرار سماع المقاطع ممكن يأثر على النتيجة')}</p>${prefs()}${btn(t('Start','ابدأ الاختبار'),'launchExam()','cta')}</section>`
 if(n===32)return fullDone()?report():verificationPage()
 let k=n<24?Math.floor(n/8):n<30?3:n-26,q=items[n],p=probes[n-24]
 return `<section class="panel paper stack exam"><div class="row between"><h2>${areas()[k]}</h2><bdi>${n+1} / 40</bdi></div>${bar(n,40)}
 ${n<30?`<h3 dir="${q?'ltr':'auto'}">${q?q[0]:t(p[2],p[3])}</h3>${p?`${externalProbe(n-24,'examAudio','notice')}`:''}<div class="choices" dir="ltr">${d.orders[n].map((v,i)=>btn('<b>'+('ABCD'[i])+'</b> '+(q?q[v+1]:p[4][v]),'answerFull('+n+','+v+')')).join('')}</div>`:production(n)}<div>${btn(t('Save and exit','احفظ واخرج'),"go('home')",'chip')}</div></section>`
}
function production(n){
 let w=n===30,d=currentTest(),rubric=w?
 [t('I explained why I cannot attend','وضحت سبب عدم الحضور'),t('I suggested a specific alternative','اقترحت موعد بديل محدد'),t('I asked for confirmation politely','طلبت التأكيد بأدب'),t('I linked my ideas in clear sentences','ربطت أفكاري بجمل واضحة')]:
 [t('I described the problem','وصفت المشكلة'),t('I explained its impact','وضحت تأثيرها'),t('I asked for a solution politely','طلبت حل بأدب'),t('I spoke clearly without reading','اتكلمت بوضوح من غير قراءة')]
 return `<h3 dir="ltr">${w?'You cannot attend a meeting tomorrow. Email the organiser. Explain why, suggest another time and ask for confirmation.':'Your hotel room is noisy. Speak to reception. Describe the problem, explain its impact and request a solution.'}</h3>
 ${w?`<p>${t('Aim for 40–70 words. Write what you can.','استهدف ٤٠ إلى ٧٠ كلمة واكتب اللي تقدر عليه')}</p><textarea dir="ltr" aria-label="Email" rows="6" maxlength="1800" oninput="currentTest().written=this.value;save();$('#wc').textContent=wordCount(this.value)">${e(d.written)}</textarea><small><span id="wc">${wordCount(d.written)}</span> ${t('words','كلمة')}</small>`:`<p>${t('Speak for 30–45 seconds. Recording is optional and discarded when you leave. No automatic pronunciation score.','اتكلم من ٣٠ إلى ٤٥ ثانية والتسجيل اختياري وبيتمسح عند الخروج ومفيش تقييم آلي للنطق')}</p><button id="record" onclick="record()">${t('Record','سجّل صوتك')}</button><div id="sound"></div><label><input type="checkbox" id="spoke"> ${t('I answered aloud','جاوبت بصوت مسموع')}</label>`}
 <h3>${t('Self-assessment • select what you achieved','تقييم ذاتي • اختار اللي قدرت تحققه')}</h3>${rubric.map((r,i)=>'<label class="criterion"><input type="checkbox" id="rub'+i+'" onchange="saveRubric('+i+',this.checked)" '+(d.pending?.[i]?'checked':'')+'> '+r+'</label>').join('')}<p id="notice" role="alert"></p><div class="row">${btn(w?t('Continue','التالي'):t('Continue to reading check','كمّل للتحقق من القراءة'),'rateFull('+n+',false)','cta')}${btn(t('Unable to respond • start with support','مش قادر أجاوب • ابدأ معايا بالأساسيات'),'rateFull('+n+',true)')}</div>`
}
const wordCount=s=>s.trim()?s.trim().split(/\s+/).length:0
function rateFull(n,unable){
 let d=currentTest()
 if(position()!==n)return
 if(!unable&&(n===30?!/[a-z]/i.test(d.written):!$('#spoke').checked)){$('#notice').textContent=t('Write in English or confirm you spoke first','اكتب ردك بالإنجليزي أو أكد إنك اتكلمت الأول');return}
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
 return `<div class="paper stack"><section class="panel dark"><small>${t('Reading practice indicator only','مؤشر تدريبي للقراءة فقط')}</small><h2>${readingTitle(d)}</h2><h3>${d.scores.every((v,i)=>v===denom(d,i))?t('Extension practice','تدريب للتوسع'):t('First priority','الأولوية الأولى')} • ${areas()[(d.initialRanking||d.ranking)[0]]}</h3><p>${t('Based on the automatically marked questions only','حسب إجابات الأسئلة المصححة تلقائيا فقط')} <bdi>${raw} / ${hasEvidence(d)?38:30}</bdi></p>${btn(t('Open my 7-day plan','اعرض خطة الـ ٧ أيام'),"go('weekplan')",'cta')}</section>
 ${profile(d)}
 <section class="panel"><h3>${t('Skill profile','نتيجتك في كل مهارة')}</h3>${d.scores.map((s,k)=>`${k===4?'<h3>'+t('Self-assessment • used for priorities only','تقييم ذاتي • لترتيب الأولويات فقط')+'</h3>':''}<div class="row between"><b>${areas()[k]}</b><bdi>${k>=4&&!d.self[k-4]?t('Needs support','محتاج دعم'):s+' / '+denom(d,k)}</bdi></div>${bar(s,denom(d,k))}`).join('')}
 ${d.written?'<details><summary>'+t('Your email','رسالتك')+'</summary><p dir="ltr">'+e(d.written)+'</p></details>':''}</section>
 <section class="panel"><h3>${t('Answer review','مراجعة الإجابات')}</h3>${d.a.concat(d.ears).map((v,i)=>{let q=items[i],p=probes[i-24],opts=q?q.slice(1,5):p[4];return `<details><summary>${i+1} · ${areas()[Math.floor(i/8)]} · ${v===0?t('Correct','صح'):t('Review','راجع')}</summary><p dir="auto">${q?q[0]:t(p[2],p[3])}</p>${p?'<a target="_blank" rel="noopener" href="'+clips[p[0]].source+'">VOA • '+p[1]+' s ↗</a>':''}<p>${t('Your answer','إجابتك')} • <bdi>${opts[v]}</bdi></p><bdi>${opts[0]}</bdi><p>${q?t(q[5],q[6]):t(p[5],p[6])}</p></details>`}).join('')}</section>
 <details class="panel"><summary>${t('Retake diagnostic','إعادة الاختبار')}</summary><p>${t('This clears your report, draft, plan and previous weeks. Questions repeat.','ده هيمسح النتيجة والمسودة وكل الأسابيع السابقة والأسئلة هتتكرر')}</p>${btn(t('Clear and start again','امسح وابدأ من جديد'),"delete state.exam;go('placement')")}</details></div>`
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
 html=`<small>${id>=8?t('Extra text','نص إضافي'):t('Question','سؤال')} ${id>=8?id-7:s*8+id+1} • ${ans[id]?t('Review','مراجعة'):t('Extend','تطبيق جديد')}</small><p dir="ltr">${q[0].replace('___',q[1])}</p><p>${t(q[5],q[6])}</p><b dir="ltr">${q[7]||'Find the words supporting your answer and explain why a different option is wrong.'}</b>`
 }else if(s===3){
 let j=learningItem(d,{s,n})
 html=t('Listen once for meaning and again for details. Retell the clip.','اسمع مرة للمعنى ومرة للتفاصيل واحكي اللي فهمته')
 action=btn(clipName(j),'listen('+j+')','chip')
 }else{
 let list=all.filter(u=>u.skill===(s===4?'W':'S')).sort((x,y)=>Math.abs(levels.indexOf(x.level)-idx)-Math.abs(levels.indexOf(y.level)-idx)),u=list[(n+3*(weekNo(d)-1))%list.length]
 let cues=s===4?[t('Explain why','وضح السبب'),t('Give a specific detail','ضيف تفصيلة محددة'),t('End with a polite question','اختم بسؤال مهذب'),t('Link ideas clearly','اربط الأفكار بوضوح')]:[t('Describe the situation','اوصف الموقف'),t('Explain the impact','وضح التأثير'),t('Request a solution','اطلب حل'),t('Speak without reading','اتكلم من غير قراءة')]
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
 if(scores.some(v=>v==null)){$('#msg'+i).textContent=t('Complete both checks above first','كمّل التحقق من المهارتين فوق الأول');return}
 ;(d.dayScores??={})[i]=scores;d.done[i]=true;markActivity()
 }
 go('weekplan')
}
function weekplan(){
 if(!fullDone())return placement()
 let d=currentTest(),days=scheduleFor(d),nextDay=days.findIndex((_,i)=>!d.done[i]),block=Math.floor(d.time/3)
 return `<div class="paper stack"><section class="panel dark"><small>${t('Week ','الأسبوع ')}${weekNo(d)} • ${aims()[d.goal]} • ${7*d.time} ${t('minutes this week','دقيقة في الأسبوع')}</small><h2>${nextDay<0?t('Week complete','خلصت الأسبوع'):t('Continue • Day ','كمّل يوم ')+(nextDay+1)}</h2><p>${t('Extra sessions for','تدريب إضافي على')} ${d.ranking.slice(0,2).map(i=>areas()[i]).join(' + ')} • ${Object.keys(d.done).length} / 7</p>${bar(Object.keys(d.done).length,7)}${btn(t('Diagnostic report','تقرير الاختبار'),"go('report')")}</section>
 ${weekFeedback(d)}${courseCard()}
 ${nextDay<0?'<section class="panel warm"><h3>'+t('Ready for the next week?','جاهز للأسبوع الجاي؟')+'</h3><p>'+t('Your answers and self-checks guide the next week. Earlier exercises may return for review.','هنرتب الأسبوع حسب إجاباتك وتقييمك لنفسك وبعض التدريبات هتتكرر للمراجعة')+'</p>'+btn(t('Start next week','ابدأ الأسبوع الجاي'),'rollWeek()','cta')+'</section>':''}
 <details class="panel"><summary>${t('Change daily time or goal','غيّر وقتك أو هدفك')}</summary>${prefs(d)}<p>${t('Changing your goal resets day marks and notes.','تغيير الهدف بيصفر علامات الإنجاز وملاحظات الأيام')}</p>${btn(t('Update plan','حدّث الخطة'),'setWeek()')}</details>
 ${days.map((pair,i)=>`<details class="panel day" ${i===nextDay?'open':''}><summary>${d.done[i]?'✓ ':''}${t('Day ','يوم ')}${i+1} • ${pair.map(x=>areas()[x.s]).join(' + ')} • ${d.time} ${t('min','د')}</summary>
 ${pair.map((x,b)=>`<section><h3>${b===0?block+Math.floor(block/2):block} ${t('min','د')} • ${areas()[x.s]}</h3>${activity(d,x)}<div id="step${i}${b}">${d.done[i]&&!d.dayScores?.[i]?'':stepCheck(d,x,i,b)}</div></section>`).join('')}
 <section><h3>${Math.ceil(block/2)} ${t('min','د')} • ${t('Apply it','طبّق اللي اتعلمته')}</h3><p dir="ltr">${contexts[d.goal][(i+weekNo(d)-1)%7]}</p>${btn(t('Related lesson','درس مرتبط')+' · '+label(by(aimLessons[d.goal][(i+weekNo(d)-1)%7])),"task('"+aimLessons[d.goal][(i+weekNo(d)-1)%7]+"')",'chip')}<p>${i===6?t('Repeat the hardest task from this week and compare both attempts.','كرر أصعب مهمة في الأسبوع وقارن المحاولتين'):t('Say or write an answer using two things from today.','قول أو اكتب رد باستخدام حاجتين اتعلمتهم النهارده')}</p><textarea rows="3" dir="auto" maxlength="1600" aria-label="Day ${i+1}" oninput="(currentTest().notes??={})[${i}]=this.value;save()">${e(d.notes?.[i]||'')}</textarea></section>
 <p role="status" id="msg${i}"></p>${btn(d.done[i]?t('Undo completion','تراجع عن الإنجاز'):t('I completed this day','أنهيت تدريبات اليوم'),'toggleDay('+i+')','cta')}</details>`).join('')}</div>`
}
