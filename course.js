// Source activities | outcome | Arabic | model | missing phrase | new challenge | criteria | delayed retrieval | goal
const syllabus=`V1 N2 N12|Introduce someone and explain your relationship|عرّف شخص واشرح صلتك بيه|This is Nada. She is my sister.|She is|Introduce a friend to a new neighbour|Give a name and say how you know the person|Reem is my cousin. ___ from Doha. (two words)|0
N4 S1|Identify an item and ask if it is available|حدد غرض واسأل لو متاح|Do you have this jacket in green?|Do you have|Ask a shop assistant for a blue shirt in your size|Name the item and specify colour or size|___ these shoes in black? (Do …)|1
N5 N7|Describe an action in a room|اوصف شخص بيعمل إيه وفين|Omar is cooking in the kitchen.|is cooking|Describe what a friend is doing at home now|Use is or are with an action ending in ing and name a room|Mona ___ dinner in the kitchen now. (cook)|0
N9|Contrast two weather reports|قارن بين الجو في مكانين|It is sunny here but cold in Rome.|but|Tell a visitor how the weather differs in two cities|Mention both places and link contrasting details|It is warm outside ___ freezing in the office.|0
N13 D35 D44 D47 D42 N15|Contrast routines with changes|فرّق بين العادة واللي بيحصل النهارده|I usually walk to work. Today I am taking the bus.|am taking|Tell a colleague about a change to your daily routine|Use a habitual verb and a present continuous verb|I usually drive. Today I ___ the train. (take)|0
V2 N10 B2 D9 D90 R4|Give directions with a landmark|اوصف الطريق باستخدام علامة واضحة|Turn left at the bank. The hotel is next to the park.|next to|Guide a visitor from the station to a café|Give a turn and explain where the café is|The pharmacy is ___ the clinic. (beside)|1
P1 P3 P5 R3 H1 H2 H3 R1|Ask for a travel arrangement politely|اطلب خدمة في السفر بأدب|Could I have a room with a sea view please?|Could I have|Ask for an aisle seat and explain why|Make a polite request and specify a preference|___ a later check-out please? (Could I …)|1
S2 N14 D41 D48 N8 D43 D14|Make a choice and ask a follow-up question|حدد اختيارك واسأل عن تفصيلة|I’d like a coffee. How much is the large one?|How much|Order a drink and check the price of a different size|State your choice then ask about price|___ does delivery cost? (How …)|0
P2 P4 H4 R2 R5 S3 D23 D24|Explain a problem and request action|اشرح مشكلة واطلب حل|My room key stopped working. Could you replace it?|Could you|Report a late delivery and ask for a new date|Describe the issue and request a specific action|___ confirm my revised booking please? (Could …)|1
B1 D34 D15 D16 D17 D37 D38 D39|Agree on a deadline at work|اتفق على موعد تسليم في الشغل|I can send the draft by Thursday. Would that work for you?|by Thursday|Respond to a request you cannot finish today|Offer an alternative deadline and ask for agreement|Please finish the update ___ at the latest. (Thursday with by)|2
D11 D25 D83 D84 D85 D86 D88 D89|Clarify something you misheard|اتأكد من كلام مسمعتوش بوضوح|Sorry did you say fifteen or fifty?|did you say|Check whether a meeting starts at eight or eighteen hundred|Ask for clarification and contrast two alternatives aloud|Sorry ___ Tuesday or Thursday? (did …)|2
D22 D26 D30 D31 D40|Explain a habit and its effect|اشرح عادة وتأثيرها|I read during my commute so that I can use the time well.|so that|Explain how a new routine could help a classmate study|Describe the routine and link it to a purpose|I take notes ___ I can revise later. (two words)|3
H5 S4|Dispute a charge with supporting details|اعترض على مبلغ وادعم طلبك بدليل|I was charged twice for the same item. I would appreciate a refund.|was charged|Write to a hotel about a meal you did not order|Identify the incorrect charge and request a remedy formally|I ___ for breakfast despite booking a room only. (charge in the passive past)|1
D33 D87|Present an achievement and stress the result|اعرض إنجاز وابرز النتيجة|We changed the booking process. As a result we cut delays by half.|As a result|Give a short interview answer about solving a team problem|Describe your contribution and emphasise the outcome aloud|The team automated reminders. ___ fewer clients missed appointments. (three words starting with As)|2
D45 D46|Distinguish progress from completed results|فرّق بين المجهود والنتيجة المكتملة|I have been reviewing applications all morning. I have approved six.|have been reviewing|Give a progress update about a report that is still in draft|Contrast duration of work with completed output|I ___ the budget all week and still have questions. (review in the present perfect continuous)|2
D49|Defend a position and acknowledge a limitation|ادعم رأيك واعترف بنقطة ضعف|Online classes save travel time. However they require a reliable connection.|However|Recommend a study option to a friend with limited time and money|Give a reason and address a counterargument|The proposal is affordable. ___ its impact is uncertain. (contrast starting with H)|3`.split('\n').map((row,i)=>{
 let [ids,en,ar,model,key,prompt,criteria,retest,goal]=row.split('|')
 return {i,ids:ids.split(' '),en,ar,model,key,prompt,criteria,retest,goal:+goal,level:Math.floor(i/4)}
})
let courseIndex=0,courseTab=0
const courseTitle=u=>t(u.en,u.ar)
const courseData=i=>(state.course??={})[i]??={}
const dueUnits=()=>syllabus.filter(u=>courseData(u.i).due<=Date.now())
const completedUnits=()=>syllabus.filter(u=>courseData(u.i).done).length
function recommendedUnit(){
 let d=currentTest(),r=fullDone()&&hasEvidence(d)?readEvidence(readingAnswers(d)):null
 let start=r&&!r.gap?Math.max(0,r.n-1):0
 let candidates=syllabus.filter(u=>!courseData(u.i).done)
 let weight=u=>(u.level<start?5+u.level:u.level-start)*10+(u.goal===d?.goal?0:2)+(fullDone()&&u.ids.some(id=>by(id).skill===['','','R','L','W','S'][d.ranking[0]])?0:1)
 return candidates.find(u=>courseData(u.i).started)||candidates.sort((a,b)=>weight(a)-weight(b))[0]
}
function openCourse(i){courseTab=i;go('curriculum')}
function beginUnit(i){
 courseIndex=i;courseTab=syllabus[i].level;courseData(i).started=true;go('courseLesson')
}
function courseCard(){
 let u=recommendedUnit(),n=dueUnits().length
 return `<section class="panel warm coursebar"><div class="row between"><b>${t('Core course','المنهج الأساسي')} • <bdi>${completedUnits()} / 16</bdi></b>${btn(t('Browse levels','تصفح المستويات'),'openCourse('+(u?.level??0)+')','chip')}</div>${u?`<h3><bdi>${levels[u.level]}</bdi> · ${courseTitle(u)}</h3><p>${t('Optional practice • 10–15 minutes beyond the daily plan','تدريب اختياري • من ١٠ إلى ١٥ دقيقة إضافية خارج وقت الخطة')}</p>${btn(courseData(u.i).started?t('Continue unit','كمّل الوحدة'):t('Start unit','ابدأ الوحدة'),'beginUnit('+u.i+')','cta')}`:t('All units practised','اتدربت على كل الوحدات')} ${n?btn(t('Reviews due','مراجعات مستحقة')+' · '+n,'go("reviewDeck")'.replaceAll('"',"'"),'primary'):''}</section>`
}
function curriculum(){
 return `<div class="paper stack"><h2>${t('Core course','المنهج الأساسي')}</h2><p>${t('Choose a level freely. Your suggested start uses reading evidence and your goal. These are practice targets.','اختار المستوى بحرية واقتراح البداية بيستفيد من نتيجة القراءة وهدفك والمستويات هنا للتدريب')}</p><div class="row">${levels.map((l,i)=>btn(l,'openCourse('+i+')',i===courseTab?'primary':'chip')).join('')}</div>
 ${syllabus.filter(u=>u.level===courseTab).map(u=>`<section class="panel"><small>${levels[u.level]} • ${u.i%4+1} / 4</small><h3>${courseTitle(u)}</h3><p>${u.ids.map(id=>label(by(id))).join(' · ')}</p>${btn(courseData(u.i).done?t('Revisit','راجع'):t('Open unit','افتح الوحدة'),'beginUnit('+u.i+')','cta')}</section>`).join('')}
 ${btn(t('My phrases','تعبيراتي'),"go('reviewDeck')")}</div>`
}
function phraseNorm(x){return x.replace(/[’']/g,"'").replace(/she's/ig,'she is').trim().toLowerCase().replace(/[?.!,]/g,'').replace(/\s+/g,' ')}
function gradePhrase(i,v,review=false,now=Date.now()){
 let d=courseData(i),ok=phraseNorm(v)===phraseNorm(syllabus[i].key)
 if(review){
 if(!d.done||!(d.due<=now))return
 d.last=ok;d.reps=ok?(d.reps||0)+1:0
 d.due=now+(ok?[1,3,7,14,30][Math.min(d.reps,4)]*86400000:600000)
 d.reviewed=now
 }else{d.attempts=(d.attempts||0)+1;d.passed=ok;if(!ok)d.errors=(d.errors||0)+1}
 logCheck('phrase',i,ok)
 save();render()
}
function phraseField(u,review){
 let d=courseData(u.i),id='phrase'+u.i
 return `<small>${t('Use the expression from this unit','استخدم نفس تعبير الوحدة')} • ${u.key.split(' ').length} ${t('words','كلمات')}</small><p dir="ltr">${review?u.retest:u.model.replace(u.key,'___')}</p><form class="row" onsubmit="gradePhrase(${u.i},$('#${id}').value,${review});return false"><input required maxlength="90" dir="ltr" id="${id}" autocomplete="off" placeholder="Missing words" aria-label="Missing words"><button class="primary">${t('Check','تحقق')}</button></form>${!review&&d.passed===false?'<p role="status">'+t('Try again. First letter','جرّب تاني وأول حرف هو')+' • '+u.key[0]+'</p><details><summary>'+t('Show model','شوف المثال')+'</summary><p dir="ltr">'+u.model+'</p></details>':''}`
}
function courseLesson(){
 let u=syllabus[courseIndex],d=courseData(u.i),previous=syllabus[u.i-1]
 return `<div class="paper stack"><div class="row between">${btn(t('All units','كل الوحدات'),'openCourse('+u.level+')','chip')}<bdi>${levels[u.level]} • ${u.i%4+1} / 4</bdi></div>
 <section class="panel dark"><small>${t('Your goal','هدفك')}</small><h2>${courseTitle(u)}</h2>${bar(d.done?3:d.passed?2:d.source?1:0,3)}</section>
 ${explainUnit(u)}
 ${previous&&!courseData(previous.i).done?'<details><summary>'+t('Need an easier start?','محتاج تبدأ بخطوة أسهل؟')+'</summary>'+btn(courseTitle(previous),'beginUnit('+previous.i+')')+'</details>':''}
 <section class="panel"><h3>${t('1 • Explore an example','١ • شوف مثال')}</h3><p>${t('Choose a related activity or use the example below. Some activities extend the topic.','اختار نشاط من الوحدة أو استخدم المثال اللي تحت وبعض الأنشطة للتوسع')}</p>
 ${u.ids.map(id=>{let x=by(id);return '<div class="row between">'+btn(label(x),"openSourceTask('"+id+"')",'chip')+'<small>'+x.r.channel+(state.work[id]==='ok'?' ✓':'')+'</small></div>'}).join('')}
 ${d.source?'<details><summary>'+t('Show example','اعرض المثال')+'</summary><p dir="ltr">'+u.model+'</p></details>':'<p dir="ltr" class="bubble">'+u.model+'</p>'}${!d.source?btn(t('Practise with this example','اتدرّب على المثال ده'),'courseData(courseIndex).source=true;go(\'courseLesson\')','cta'):''}</section>
 ${d.source?`<section class="panel"><h3>${t('2 • Complete the sentence','٢ • كمّل الجملة')}</h3>${d.passed?'<bdi>✓ '+u.key+'</bdi>':phraseField(u,false)}</section>`:''}
 ${d.passed?`<section class="panel"><h3>${t('3 • Use it in a new situation','٣ • طبّق في موقف جديد')}</h3><p dir="ltr">${u.prompt}</p><textarea rows="4" maxlength="900" aria-label="Your response" dir="ltr" oninput="courseData(courseIndex).draft=this.value;save()">${e(d.draft||'')}</textarea><p>${t('Read your reply aloud then check it against this goal','اقرأ ردك بصوت مسموع وقارنه بالهدف ده')}</p><p dir="ltr">${u.criteria}</p><small>${t('You assess this response yourself','تقييم الرد ده ذاتي')}</small><div class="row">${btn(t('I met the goal','حققت الهدف'),'finishCourseUnit()','cta')}${btn(t('Practise again','اتدرّب تاني'),"courseData(courseIndex).passed=null;go('courseLesson')")}</div><p id="courseMsg" role="status"></p></section>`:''}
 ${d.done?`<section class="panel warm">${btn(t('Test in a new situation','اختبر نفسك في موقف جديد'),'openChallenge('+u.i+')','cta')}<h3>${t('Saved to My phrases','اتحفظ في تعبيراتي')}</h3><p>${t('Next recall','المراجعة الجاية')} • ${dueLabel(d)}</p>${btn(t('My phrases','تعبيراتي'),"go('reviewDeck')")}${courseCard()}</section>`:''}</div>`
}
function openSourceTask(id){state.courseBack=courseIndex;courseData(courseIndex).source=true;task(id)}
function finishCourseUnit(){
 let d=courseData(courseIndex)
 if(!d.passed||!/[a-z]{2}/i.test(d.draft||'')){$('#courseMsg').textContent=t('Write a response in English first','اكتب ردك بالإنجليزي الأول');return}
 d.done=true;d.doneAt=dayKey();markActivity();d.due??=Date.now()+86400000;save();go('reviewDeck')
}
const dueLabel=d=>new Date(d.due).toLocaleString(state.ar?'ar-EG':'en-GB',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})
function reviewDeck(){
 let cards=syllabus.filter(u=>courseData(u.i).done).sort((a,b)=>courseData(a.i).due-courseData(b.i).due)
 return `<div class="paper stack"><div class="row between"><h2>${t('My phrases','تعبيراتي')} • ${cards.length}</h2>${btn(t('Course','المنهج'),'openCourse(courseTab)')}</div><p>${t('Recall the phrase in a different sentence. A missed answer returns in ten minutes.','افتكر التعبير في جملة جديدة ولو غلطت هيرجع بعد عشر دقايق')}</p>
 ${cards.map(u=>{let d=courseData(u.i),due=d.due<=Date.now();return `<section class="panel"><small>${courseTitle(u)}</small>${due?phraseField(u,true):`<h3 dir="ltr">${u.key}</h3><p dir="ltr">${u.model}</p><p>${d.last===false?t('Review the phrase','راجع التعبير'):d.last?t('Correct recall','افتكرت التعبير صح'):t('First review','أول مراجعة')} • ${dueLabel(d)}</p><details><summary>${t('My example','مثالي')}</summary><p dir="ltr">${e(d.draft)}</p></details>${btn(t('Revisit unit','راجع الوحدة'),'beginUnit('+u.i+')','chip')}`}</section>`}).join('')}${courseCard()}</div>`
}
