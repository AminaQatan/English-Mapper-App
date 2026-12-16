const interests=()=>[
 ['Everyday life','الحياة اليومية',[35,36,42,43,6,7,91,93,94,96,97,98]],
 ['Travel','السفر',[2,3,4,9,29,47,90]],
 ['Work','الشغل',[5,14,15,16,17,32,33,34,37,38,39,89]],
 ['Technology & AI','التكنولوجيا والذكاء الاصطناعي',[10,18,19]],
 ['Food','الأكل',[41,48,95,21]],
 ['Learning & exams','الدراسة والامتحانات',[30,31,40,49,11,25,86]],
 ['Sport & health','الرياضة والصحة',[26,21,22]]]
const focusLabels=()=>[t('Listening','الاستماع'),t('Speaking','المحادثة'),t('Reading','القراءة'),t('Writing','الكتابة'),t('Vocabulary','المفردات'),t('Grammar','القواعد')]
const dayKey=(n=0)=>{let x=new Date();x.setDate(x.getDate()+n);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-')}
const todayPlan=()=>state.daily?.date===dayKey()?state.daily:null
const priority=()=>[5,4,2,0,3,1][currentTest()?.ranking?.[0]]??0
function pref(){let d=currentTest(),r=fullDone()&&hasEvidence(d)?readEvidence(readingAnswers(d)):null
 return {goal:d?.goal??0,time:d?.time??state.minutes,level:r?.band&&!r.gap?levels.indexOf(r.band):levels.indexOf(state.level),interest:[0,1,2,5][d?.goal||0],format:0,focus:priority(),until:'',...state.personal}}
const levelNames=['A1','A2','B1','B2','C1','C2']
function setup(){
 let p=pref(),opts=a=>a.map((x,i)=>[i,x])
 return `<section class="panel paper stack"><h2>${t('Make it yours','ظبّط رحلتك')}</h2><p>${t('Start now with your own estimate or take the diagnostic later. Changing settings restarts today’s session only.','ابدأ بتقديرك واعمل التشخيص وقت ما تحب وتعديل الإعدادات بيبدأ جلسة النهارده من الأول')}</p><div class="grid">${field(t('Goal','هدفك'),'dgoal',opts(aims()),p.goal)}${field(t('Practice level','مستوى التدريب'),'dlevel',opts(levelNames),p.level)}${field(t('Focus','أكتر مهارة محتاجها'),'dfocus',opts(focusLabels()),p.focus)}${field(t('Interest','اهتمامك'),'dinterest',opts(interests().map(x=>t(...x))),p.interest)}${field(t('Preferred activity','بتفضل إيه'),'dformat',opts([t('Practice','تطبيق'),t('Video','فيديو'),t('Listening','استماع')]),p.format)}${field(t('Daily minutes','دقايق يوميا'),'dtime',[15,20,30,45,60].map(x=>[x,x]),p.time)}
 <label class="field">${t('Target date • optional','موعد الهدف • اختياري')}<input type="date" min="${dayKey()}" id="duntil" value="${e(p.until)}"></label></div><div class="row">${btn(t('Build today’s session','جهّز جلسة النهارده'),'applyPrefs()','primary')}${btn(t('Back','رجوع'),"go('home')")}</div></section>`
}
function applyPrefs(){
 let p={};for(let k of ['goal','level','focus','interest','format','time','until'])p[k]=k==='until'?$('#d'+k).value:+$('#d'+k).value
 state.personal=p;delete state.daily;go('home')
}
function suggestions(p=pref()){
 let pool=interests()[p.interest][2],day=Number(dayKey().slice(-2))
 let rank=i=>Math.min(6,...library[i].units.map(x=>Math.abs(levels.indexOf(x.level)-p.level)+(x.skill===['L','S','R','W'][p.focus]?0:1)))
 return [...pool.slice(day%pool.length),...pool.slice(0,day%pool.length)].sort((a,b)=>rank(a)-rank(b))
}
const sessionNames=()=>[t('Recall a phrase','استرجع تعبير'),t('Listen for detail','اسمع وركّز'),t('Explore a lesson','درس النهارده'),t('Speak or write','طبّق بنفسك'),t('Check your understanding','اختبر فهمك')]
function makeDaily(){
 let p=pref(),count=Object.keys(state.log||{}).length,idx=p.level*4
 let candidates=challengesPlus.slice(idx,idx+4).map((_,i)=>idx+i)
 let order=candidates.sort((a,b)=>Number(!!state.transfer?.[a]?.first)-Number(!!state.transfer?.[b]?.first)||Number(syllabus[b]?.goal===p.goal)-Number(syllabus[a]?.goal===p.goal))
 let target=order.find(i=>!state.proofs?.[i]?.pass&&state.transfer?.[i]?.selected!==0)??order[count%4],unit=syllabus[target]||syllabus[12+target%4]
 let weights=[3,5,7,3,2];weights[[1,3,2,3,0,0][p.focus]]+=3;weights[[3,2,1][p.format]]+=2
 let minutes=weights.map(x=>Math.max(1,Math.floor(p.time*x/25)));minutes[2]+=p.time-minutes.reduce((a,b)=>a+b,0)
 let pool=clips.map((_,i)=>i),clip=pool.find(pending)??(practiceQueue()[0]?.j??pool.find(i=>!attempts(i).length)??count%15)
 return {date:dayKey(),step:0,target,unit:unit.i,phrase:dueUnits()[0]?.i??unit.i,clip,heard:attempts(clip).length,video:suggestions(p)[0],lessonVideo:p.level>3||p.format===1?suggestions(p)[0]:library.indexOf(by(unit.ids[0]).r),minutes}
}
function startDaily(){state.daily=todayPlan()||makeDaily();go('session')}
function markActivity(){(state.active??={})[dayKey()]=true}
function streak(){
 let n=0,i=state.active?.[dayKey()]?0:1
 while(state.active?.[dayKey(-i)]){n++;i++}
 return n
}
function advanceDaily(){
 let d=todayPlan();if(!d||d.step>=5)return
 if(d.step===1&&!attempts(d.clip).slice(d.heard).length)return
 if(d.step===4&&!d.result)return
 if(d.step===3&&!d.spoken&&!/[a-z]{2}/i.test(d.response||'')){$('#need').textContent=t('Write an answer or confirm you spoke','اكتب إجابة أو أكد إنك اتكلمت');return}
 if(d.step===3&&d.response)trackWriting(d.response)
 d.step++;markActivity()
 if(d.step===5)(state.log??={})[dayKey()]={target:d.target,minutes:d.minutes.reduce((a,b)=>a+b),correct:!!d.first}
 go('session')
}
function timeline(d){
 return sessionNames().map((n,i)=>`<div class="line ${d.step===i?'live':''}"><span class="dot">${i<d.step?icon('check'):i+1}</span><b class="grow">${n}</b><small>${d.minutes[i]} ${t('min','د')}</small></div>`).join('')
}
function dashboard(){
 let p=pref(),d=todayPlan()||makeDaily(),done=d.step===5,until=p.until?Math.max(0,Math.round((Date.parse(p.until)-Date.parse(dayKey()))/86400000)):null
 if(!state.personal&&!fullDone()&&!todayPlan()&&!Object.keys(state.log||{}).length)return `<div class="welcome"><div><small>ENGLISHMAP / 01</small><h1>${t('English for your day','إنجليزي ليومك')}</h1><p>${t('Choose what you need to do in English. Start with a short session or check your skills first.','اختار موقف محتاج تستخدم فيه الإنجليزي وابدأ بجلسة قصيرة أو اكتشف مستواك الأول')}</p><div class="row">${btn(t('Set up my day','اختار خطتي'),"go('setup')",'primary')}${btn(currentTest()?t('Resume diagnostic','كمّل الاختبار'):t('Take diagnostic','ابدأ التشخيص'),'beginQuiz()')}</div></div><img src="flight.svg" alt=""></div><div class="row quick">${btn(t('Try 15 minutes','جرّب ١٥ دقيقة'),'startDaily()')}${btn(t('English in a hurry','موقف مستعجل'),"go('urgent')")}${btn(t('Browse course','استكشف المنهج'),"go('learn')")}</div>`
 return `<div class="row between"><h2>${t('Today','النهارده')}</h2>${btn(icon('clock')+p.time+t(' min • Edit',' د • تعديل'),"go('setup')",'chip')}</div><div class="dash"><section class="panel dark stack"><small>${levelNames[p.level]} · ${aims()[p.goal]} · ${focusLabels()[p.focus]}</small><h2>${done?t('Session complete','خلصت جلسة النهارده'):p.level<4?courseTitle(syllabus[d.unit]):challengesPlus[d.target][1]}</h2><p dir="ltr">${challengesPlus[d.target][7]}</p>${bar(d.step,5)}<p>${d.step} / 5 · ${streak()} ${t('day streak','يوم متواصل')}</p>${btn(done?t('See my progress','شوف تقدمي'):d.step?t('Continue session','كمّل الجلسة'):t('Start today’s session','ابدأ جلسة النهارده'),done?"go('progress')":"startDaily()",'cta')}
 ${until!==null?btn(t('Target in ','باقي على الهدف ')+until+t(' days',' يوم'),"go('urgent')",'chip'):''}</section><section class="panel">${timeline(d)}</section></div>
 <div class="row quick">${btn(t('My mistakes','أخطائي')+' · '+openErrors().length,"go('mistakes')")}${btn(t('Reviews due','مراجعات')+' · '+dueUnits().length,"go('reviewDeck')")}${btn(t('English in a hurry','موقف مستعجل'),"go('urgent')")}${fullDone()?btn(t('Weekly plan','خطة الأسبوع'),"go('weekplan')")+btn(t('Report','نتيجة التشخيص'),"go('report')"):btn(t('Diagnostic','التشخيص'),'beginQuiz()')}</div>${suggestionCard(d.video)}`
}
function session(){
 let d=todayPlan();if(!d)return dashboard()
 let u=syllabus[d.unit],w=syllabus[d.phrase],q=challengesPlus[d.target],p=pref(),body='',next=btn(t('Continue','التالي'),'advanceDaily()','primary')
 if(d.step===0){
 let due=!!courseData(w.i).done&&courseData(w.i).due<=Date.now()
 body=due?phraseField(w,true):'<p class="bubble" dir="ltr">'+w.model+'</p>'+btn(t('Listen','اسمع'),'speak(syllabus['+w.i+'].model)')+btn(t('Save phrase','احفظ التعبير'),'saveWord(syllabus['+w.i+'].key)')+'<p>'+t('Cover the phrase and say the sentence again.','خبّي التعبير وقول الجملة من الذاكرة')+'</p>'
 if(!due&&d.target>=16)body=advancedLesson(d.target)+btn(t('Listen','اسمع'),'speak(extraLessons['+(d.target-16)+'][2])')
 if(due)next=''
 }
 if(d.step===1){
 let heard=attempts(d.clip).slice(d.heard)
 body=btn(icon('L')+clipName(d.clip),'listen('+d.clip+')')+'<p>'+t('Listen and answer then return to this session.','اسمع وجاوب وبعدها ارجع للجلسة')+'</p>'
 if(!heard.length)next=''
 }
 if(d.step===2)body=(d.target>=16?advancedLesson(d.target):explainUnit(u))+suggestionCard(d.lessonVideo,d.lessonVideo!==d.video)
 if(d.step===3)body=`<p dir="ltr">${q[7]}</p><textarea dir="ltr" rows="4" maxlength="1600" aria-label="Answer" oninput="state.daily.response=this.value;save()">${e(d.response||'')}</textarea><div class="row"><button id="record" onclick="record()">${t('Record','سجّل وقارن')}</button>${btn(t('Review writing','راجع الكتابة'),"practiceText=state.daily.response||'';lastWriting='';coachMode=1;go('coach')")}</div><div id="sound"></div><label><input type="checkbox" ${d.spoken?'checked':''} onchange="state.daily.spoken=this.checked;save()"> ${t('I answered aloud','جاوبت بصوتي')}</label><p role="alert" id="need"></p>`
 if(d.step===4){
 body='<p dir="ltr">'+q[2]+'</p><div class="choices" dir="ltr">'+[0,1,2].map(i=>{let a=(i+d.target+2)%3;return btn(q[3+a],'exitAnswer('+a+')')}).join('')+'</div>'+(d.result!=null?'<div class="bubble">'+(d.result?t('Correct','صح'):t('Try again','جرّب تاني'))+'<p dir="ltr">'+q[6]+'</p></div>':'')
 if(!d.result)next=''
 }
 if(d.step===5)return `<section class="paper panel stack"><h2>${t('Session complete','أنجزت جلسة النهارده')}</h2><p>${q[1]} · ${d.first?t('Correct on first try','صح من أول مرة'):t('Correct after review','صح بعد المراجعة')}</p>${btn(t('See progress','شوف تقدمك'),"go('progress')",'cta')} ${btn(t('Back home','الرئيسية'),"go('home')")}</section>`
 return `<section class="paper panel stack"><small>${d.step+1} / 5 · ${d.minutes[d.step]} ${t('min','دقائق')}</small>${bar(d.step,5)}<h2>${sessionNames()[d.step]}</h2>${body}<div class="row">${next}${btn(t('Save and exit','احفظ واخرج'),"go('home')",'chip')}</div></section>`
}
function exitAnswer(a){
 let d=todayPlan();if(!d||d.result)return
 d.result=a===0;d.first??=d.result
 logCheck('challenge',d.target,d.result)
 save();render()
}
const translations=['هي تكون','هل عندك','يطبخ الآن','لكن','أنا أستقل الآن','بجوار','ممكن أحصل على','بكام','ممكن حضرتك','بحد أقصى الخميس','هل قلت','لكي','تم تحميلي التكلفة','نتيجة لذلك','براجع من فترة','ومع ذلك']
const simpleExamples=['She is my friend.','Do you have a pen?','Dad is cooking rice.','It’s cold but sunny.','I am taking a taxi.','Sit next to me.','Could I have some water?','How much is a ticket?','Could you help me?','Send it by Thursday.','What did you say?','Speak slowly so that I can follow.','I was charged twice.','It rained. As a result the match stopped.','I have been reviewing my notes.','It is cheap. However it breaks easily.']
const tips=['استخدم She is للتعريف بشخص مؤنث','ابدأ السؤال بـ Do وبعدها you وفعل في المصدر','استخدم is والفعل مع ing لوصف حاجة بتحصل دلوقتي','اربط فكرتين متعارضتين باستخدام but','استخدم am مع ing بعد I لو بتتكلم عن فعل مستمر','استخدم next to قبل المكان الملاصق','اطلب حاجة بأدب باستخدام Could I have وبعدها اسم','اسأل عن السعر باستخدام How much','اطلب من حد يعمل حاجة باستخدام Could you وفعل في المصدر','استخدم by مع آخر موعد مسموح للتسليم','استخدم did you say لتأكيد اللي سمعته','استخدم so that قبل جملة بتوضح الغرض','المبني للمجهول هنا بيركز على المبلغ اللي اتخصم منك','قدم النتيجة بعد ما توضح السبب','استخدم have been مع ing لتأكيد استمرار النشاط','قدّم فكرة مخالفة بعد However']
function explainUnit(u){
 return `<div class="panel stack"><h3>${courseTitle(u)}</h3><p class="bubble" dir="ltr">${u.model}</p><details><summary>اشرحلي بالعربي</summary><p dir="rtl">${tips[u.i]}</p></details><details><summary>${t('Simpler example','مثال أبسط')}</summary><p dir="ltr">${simpleExamples[u.i]}</p>${btn(icon('play')+t('Listen','اسمع'),'speak(simpleExamples['+u.i+'])','chip')}</details><details><summary>${t('Use it in your life','طبّقها في حياتك')}</summary><p dir="ltr">${u.prompt}</p><p dir="ltr">${u.criteria}</p></details><div class="row">${btn(t('Save expression','احفظ التعبير'),'saveWord(syllabus['+u.i+'].key)','chip')}${btn(t('More practice','تدريب إضافي'),'openChallenge('+u.i+')','chip')}</div></div>`
}
function saveWord(word){
 let a=state.words??=[];if(!a.includes(word))a.push(word);save()
 let el=$('#toast');if(el){el.textContent=t('Saved to My Words','اتحفظ في كلماتي');setTimeout(()=>el.textContent='',2200)}
}
const dictionary={'window seat':'مقعد بجوار الشباك','boarding pass':'بطاقة الصعود','aisle seat':'مقعد على الممر','meal':'وجبة','seat':'مقعد','lounge':'استراحة','gym':'صالة رياضة','mailroom':'غرفة البريد','across from':'مقابل','next to':'بجوار','go that way':'امش في الاتجاه ده','is that':'هل ده','no':'لا','well':'حسنا','could i':'هل يمكنني','can i':'ممكن','how much':'بكام','change':'تغيير','refund':'استرداد المبلغ','deadline':'آخر موعد','ticket':'تذكرة','coffee':'قهوة','would like':'أرغب','bill':'فاتورة','reservation':'حجز','receipt':'إيصال'}
Object.assign(dictionary,{
 "nice to meet you": "سعيد بلقائك",
 "are you": "هل أنت",
 "across from": "مقابل",
 "next to": "بجوار",
 "behind": "خلف",
 "where is": "أين يوجد",
 "work out": "يتمرّن",
 "window seat": "مقعد بجوار الشباك",
 "aisle seat": "مقعد على الممر",
 "boarding pass": "بطاقة الصعود",
 "meal": "وجبة",
 "seat": "مقعد",
 "could i": "هل يمكنني",
 "can i": "ممكن",
 "overweight": "وزن زائد",
 "repack": "يعيد ترتيب الأمتعة",
 "voucher": "قسيمة",
 "flight": "رحلة طيران",
 "how much": "بكام",
 "tray": "صينية",
 "pockets": "جيوب",
 "under": "تحت",
 "upgrade": "ترقية",
 "could you": "هل يمكنك",
 "purpose": "الغرض",
 "stay": "إقامة",
 "reservation": "حجز",
 "how many": "كم عدد",
 "single": "فردي",
 "double": "مزدوج",
 "booking": "حجز",
 "key": "مفتاح",
 "discount": "خصم",
 "would you": "هل تتكرم",
 "i’d like": "أرغب في",
 "shuttle": "حافلة نقل",
 "wake-up call": "مكالمة إيقاظ",
 "check out": "تسجيل المغادرة",
 "sink": "حوض",
 "complaint": "شكوى",
 "bill": "فاتورة",
 "extras": "إضافات",
 "train": "قطار",
 "ticket": "تذكرة",
 "speaking": "المتحدث معك",
 "new york": "نيويورك",
 "dc": "واشنطن العاصمة",
 "charge": "رسوم",
 "cost": "تكلفة",
 "front desk": "مكتب الاستقبال",
 "drain": "مصرف المياه",
 "card": "بطاقة",
 "message": "رسالة",
 "call you back": "أعاود الاتصال بك",
 "personal": "شخصي",
 "personnel": "الموظفون",
 "changing rooms": "غرف القياس",
 "in stock": "متوفر",
 "trying them on": "تجربتها للقياس",
 "delivery": "توصيل",
 "deliver": "يوصّل",
 "size": "مقاس",
 "refund": "استرداد المبلغ",
 "exchange": "استبدال",
 "directions": "اتجاهات",
 "stairs": "سلالم",
 "right": "يمين",
 "nearest": "الأقرب",
 "nervous": "متوتر",
 "french": "الفرنسية",
 "spanish": "الإسبانية",
 "mistakes": "أخطاء",
 "meetings": "اجتماعات",
 "colleagues": "زملاء",
 "ideas": "أفكار",
 "decisions": "قرارات",
 "agenda": "جدول أعمال",
 "speak up": "اتكلم بصوت أعلى أو شارك برأيك",
 "pointless": "بلا فائدة",
 "help": "مساعدة",
 "spare": "متاح أو إضافي",
 "minutes": "دقائق",
 "busy": "مشغول",
 "stock": "مخزون",
 "would you mind": "هل تمانع",
 "printer": "طابعة",
 "please": "من فضلك",
 "would you be able to": "هل بمقدورك",
 "forty winks": "غفوة قصيرة",
 "shut-eye": "نوم",
 "nap": "قيلولة",
 "sleeping": "النوم",
 "small change": "فكّة أو شيء بسيط",
 "coins": "عملات معدنية",
 "trivial": "تافه",
 "insignificant": "غير مهم",
 "music": "موسيقى",
 "annoying": "مزعج",
 "banging on": "الاسترسال المزعج في الكلام",
 "pan": "مقلاة",
 "schwa": "صوت متحرك ضعيف ə",
 "piece of cake": "حاجة سهلة جدا",
 "cup of tea": "كوب شاي أو شيء تفضّله",
 "promises": "وعود",
 "resolutions": "قرارات شخصية",
 "february": "فبراير",
 "year": "سنة",
 "short-term memory": "ذاكرة قصيرة المدى",
 "mind": "عقل",
 "information": "معلومات",
 "deteriorating": "يتدهور",
 "bed": "سرير",
 "read": "يقرأ",
 "time": "وقت",
 "relax": "يسترخي",
 "star": "طريقة عرض الموقف والمهمة والتصرف والنتيجة",
 "situation": "موقف",
 "task": "مهمة",
 "action": "إجراء",
 "result": "نتيجة",
 "challenging": "صعب ويتطلب مجهود",
 "responsible for": "مسؤول عن",
 "spent": "قضى أو أنفق",
 "i have to": "لازم أعمل",
 "tennis": "تنس",
 "wednesdays": "كل أربعاء",
 "sofa": "أريكة",
 "work": "عمل",
 "evenings": "في المساء",
 "call to action": "دعوة لاتخاذ إجراء",
 "another time": "وقت تاني",
 "how about": "إيه رأيك في",
 "tired": "تعبان",
 "shopping": "تسوّق",
 "feel like": "عندي رغبة في",
 "will": "سوف",
 "client": "عميل",
 "tomorrow": "غدا",
 "team": "فريق",
 "offer": "عرض",
 "hometown": "بلد النشأة",
 "answer": "إجابة",
 "fluently": "بطلاقة",
 "peel": "يقشّر",
 "skin": "قشرة",
 "bananas": "موز",
 "chop": "يفرم",
 "cut": "يقطع",
 "immediate family": "الأسرة المباشرة",
 "extended family": "العائلة الممتدة",
 "cousins": "أبناء العمومة والخؤولة",
 "parents": "الوالدان",
 "conversation": "محادثة",
 "recommendations": "توصيات",
 "ask": "يسأل",
 "travelling": "السفر",
 "have you ever": "هل سبق لك",
 "never": "أبدا",
 "been to": "سبق أن زار",
 "skydiving": "القفز بالمظلة",
 "started": "بدأ",
 "chopped": "مقطّع",
 "vegetables": "خضراوات",
 "process": "عملية",
 "continuous": "مستمر",
 "if i": "لو أنا",
 "if you": "لو أنت",
 "would": "كان سيحدث",
 "sooner": "في وقت أبكر",
 "president": "رئيس",
 "holiday": "عطلة",
 "beach": "شاطئ",
 "activities": "أنشطة",
 "prefer": "يفضّل",
 "vacation": "إجازة",
 "to go": "طلب خارجي",
 "for here": "للأكل هنا",
 "latte": "قهوة بالحليب",
 "large": "كبير",
 "customer": "زبون",
 "topic sentence": "جملة الفكرة الرئيسية",
 "body paragraph": "فقرة من صلب الموضوع",
 "example": "مثال",
 "main idea": "الفكرة الرئيسية",
 "apartment": "شقة",
 "roommate": "زميل السكن",
 "friend": "صديق",
 "pen": "قلم",
 "book": "كتاب",
 "bag": "حقيبة",
 "i have": "عندي",
 "living room": "غرفة المعيشة",
 "bedroom": "غرفة النوم",
 "bathroom": "الحمام",
 "what are you doing": "بتعمل إيه",
 "are you recording": "هل بتسجّل",
 "are you busy": "هل أنت مشغول",
 "sorry": "آسف",
 "cold": "بارد",
 "windy": "عاصف",
 "warm": "دافئ",
 "sunny": "مشمس",
 "forecast": "توقّعات الطقس",
 "coffee shop": "مقهى",
 "near": "بالقرب من",
 "department store": "متجر متعدد الأقسام",
 "aunt": "عمة أو خالة",
 "sister": "أخت",
 "gardening": "العناية بالحديقة",
 "today": "اليوم",
 "listening": "الاستماع",
 "watching": "المشاهدة",
 "formal": "رسمي",
 "suit jacket": "سترة بدلة",
 "match": "يتناسق مع",
 "outfit": "طقم ملابس",
 "curly hair": "شعر مجعّد",
 "straight hair": "شعر مفرود",
 "wearing": "يرتدي",
 "want": "يريد",
 "letters": "حروف",
 "sound": "صوت",
 "listen": "استمع",
 "words": "كلمات",
 "starbucks": "ستاربكس",
 "reduction": "اختزال صوتي",
 "going to": "سوف أو ذاهب إلى",
 "hey": "أهلا",
 "tongue": "لسان",
 "air": "هواء",
 "stop": "توقّف",
 "weather": "طقس",
 "th": "صوت ث أو ذ",
 "stress": "النبر",
 "verb": "فعل",
 "see": "يرى",
 "volume": "شدة الصوت",
 "length": "الطول أو المدة",
 "home": "المنزل",
 "pitch": "درجة الصوت",
 "sentence": "جملة",
 "better": "أفضل",
 "roof": "سقف",
 "flap": "نطق بلمسة سريعة للسان",
 "contact": "تواصل",
 "office": "مكتب",
 "space": "مساحة",
 "month": "شهر",
 "working": "يعمل",
 "gym": "صالة رياضة",
 "gymnasium": "صالة رياضة",
 "hotel": "فندق",
 "floor": "طابق"
})
function defineWord(w){
 let advanced=extraLessons.find(x=>x[0]===w);if(advanced)return advanced[1];let i=syllabus.findIndex(u=>u.key===w);return i>=0?translations[i]:dictionary[w.toLowerCase()]||''
}
function myWords(){
 let a=state.words||[]
 return `<div class="paper stack"><h2>${t('My words','كلماتي')} • ${a.length}</h2>${a.length?a.map((w,i)=>`<div class="panel"><div class="row between"><bdi>${e(w)}</bdi>${btn(icon('L')+t('Listen','اسمع'),'speak(state.words['+i+'])','chip')}</div><details><summary>${t('Check the meaning','راجع المعنى')}</summary><p>${defineWord(w)}</p><input aria-label="Note" dir="auto" placeholder="${t('My example or meaning','اكتب معنى أو مثال')}" maxlength="250" value="${e(state.wordNotes?.[i]||'')}" oninput="(state.wordNotes??={})[${i}]=this.value;save()"></details></div>`).join(''):t('Save an expression from a video or lesson.','احفظ أول تعبير من درس أو فيديو')}${reviewDeck()}</div>`
}
let videoNo=0,videoStart=0,videoTask=-1,markedAt=0,yt=null,videoTimer,scriptReady=false
function playLesson(i,j=-1){
 videoNo=i;let a=library[i].units;videoTask=j<0?(a.length?0:-1):j
 let stamp=a[videoTask]?.time||'-';videoStart=stamp==='-'?0:stamp.split(':').reduce((s,n)=>s*60+Number(n),0);markedAt=videoStart;go('videoPage')
}
function suggestionCard(i,related=false){
 let r=library[i]
 return `<section class="panel stack"><small>${related?t('Related video','فيديو مرتبط بالدرس'):t('For your interests','من اهتماماتك')} · ${r.channel}</small><h3 dir="auto">${e(r.title)}</h3><div class="row">${btn(icon('play')+t('Watch & practise','شاهد واتدرّب'),'playLesson('+i+')','primary')}${btn(t('More choices','اختيارات أكتر'),"go('picks')",'chip')}</div></section>`
}
function picks(){return '<div class="paper stack">'+btn(t('Edit interests','عدّل اهتماماتك'),"go('setup')")+suggestions().map(suggestionCard).join('')+'</div>'}
function mountVideo(){
 if(page!=='videoPage'||!window.YT?.Player)return
 yt=new YT.Player('ytBox',{videoId:library[videoNo].id,playerVars:{start:videoStart,cc_load_policy:1,playsinline:1,origin:location.origin},events:{onReady:()=>{
 if(page!=='videoPage')return
 clearInterval(videoTimer);videoTimer=setInterval(()=>{
 if(page!=='videoPage'||!yt?.getCurrentTime)return
 if(yt.getCurrentTime()>=videoStart+40&&!$('#watchPrompt').open&&!$('#watchPrompt').dataset.shown){$('#watchPrompt').dataset.shown='1';yt.pauseVideo();$('#watchPrompt').open=true}
 },750)
 },onError:()=>{if(page==='videoPage')$('#ytTip').textContent=t('Open the source below to watch this video.','افتح الرابط الأصلي تحت لمشاهدة الفيديو')}}})
}
function startPlayer(){
 if(page!=='videoPage')return
 if(window.YT?.Player)return mountVideo()
 window.onYouTubeIframeAPIReady=mountVideo
 if(!document.querySelector('#ytLoader')){let el=document.createElement('script');el.id='ytLoader';el.src='https://www.youtube.com/iframe_api';document.head.append(el)}
}
function videoPage(){
 let r=library[videoNo],u=r.units[videoTask]
 return `<section class="paper panel stack"><div class="row between">${btn(t('Library','المكتبة'),"go('catalog')",'chip')}<small>${r.channel}</small></div><h2 dir="auto">${e(r.title)}</h2><div class="screen"><div id="ytBox"></div></div><small id="ytTip">${t('Captions depend on the publisher. If embedding is blocked use YouTube.','الترجمة حسب المتاح عند الناشر ولو التشغيل متعذر استخدم يوتيوب')}</small>
 <div class="row"><a class="chip" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${r.id}&t=${videoStart}s">YouTube ↗</a>${btn(t('Mark start','حدّد البداية'),"if(yt?.getCurrentTime){markedAt=yt.getCurrentTime();$('#stamp').textContent=Math.floor(markedAt)+'s'}",'chip')}<span id="stamp">${videoStart}s</span>${btn(t('Replay','أعد الجزء'),"if(yt?.seekTo){yt.seekTo(markedAt,true);yt.playVideo()}",'chip')}</div>
 <details id="watchPrompt"><summary>${t('Pause and respond','وقفة للتطبيق')}</summary><p>${u?t(u.prompt,u.task):t('Summarise the main idea in one sentence and note one useful phrase.','لخّص الفكرة في جملة واختار تعبير مفيد')}</p>${draft('film'+videoNo)}${u?'<details><summary>'+t('Self-check','راجع ردك')+'</summary><p>'+e(u.criteria)+'</p></details>':''}</details>
 <div class="row">${(u?.terms||[]).map((w,j)=>btn(e(w),'chooseTerm('+j+')','chip')).join('')}</div><div id="termBox"></div>
 ${r.units.map((x,j)=>btn(label(x)+' · '+(x.time==='-'?t('Full video','فيديو كامل'):x.time),'playLesson('+videoNo+','+j+')','chip')).join('')}
 ${btn(t('Shadowing studio','ترديد مع تسجيل أصلي'),"go('shadow')")}</section>`
}
function chooseTerm(j){
 let w=library[videoNo].units[videoTask].terms[j]
 $('#termBox').innerHTML='<div class="bubble">'+e(w)+' • '+(defineWord(w)||t('Add your own meaning in My Words','ضيف المعنى بنفسك في كلماتي'))+' '+btn(t('Save','احفظ'),'saveWord(library[videoNo].units[videoTask].terms['+j+'])','chip')+'</div>'
}
const cues=[
 [0,[[0,3.45,'Anna! Is that A N A?','is that']]],
 [1,[[0,2.6,'No! A N N A.','no'],[2.6,3.6,'Well…','well']]],
 [5,[[0,1.7,'Where is the gym?','gym'],[1.7,5.5,'The gym is across from the lounge.','across from'],[5.5,8.2,'It’s next to the mailroom.','next to'],[8.2,10.1,'Go that way.','go that way']]]]
let shadowNo=2,stopCue=Infinity
function cuePlay(i){
 let a=$('#original'),c=cues[shadowNo][1][i];stopCue=c[1];a.currentTime=c[0];a.play()
}
function cueTick(a){
 if(a.currentTime>=stopCue){a.pause();stopCue=Infinity}
 cues[shadowNo][1].forEach(([s,end],j)=>$('#cue'+j).classList.toggle('live',a.currentTime>=s&&a.currentTime<end))
}
function shadow(){
 let [j,lines]=cues[shadowNo];return `<div class="paper panel stack"><h2>${t('Listen and repeat','اسمع وردد')}</h2><small>VOA Learning English • ${t('Approximate audio timings','توقيت تقريبي للتسجيل')}</small><div class="row">${cues.map(([i],n)=>btn(clipName(i),'shadowNo='+n+';stopCue=Infinity;go(\'shadow\')',shadowNo===n?'primary':'chip')).join('')}</div>
 <audio controls id="original" src="${clips[j].file}" ontimeupdate="cueTick(this)"></audio>
 ${lines.map(([a,b,line,w],i)=>`<section class="line" id="cue${i}">${btn(icon('play')+line,'cuePlay('+i+')','chip')}<span>${defineWord(w)}</span>${btn('+ '+w,'saveWord(cues[shadowNo][1]['+i+'][3])','chip')}</section>`).join('')}
 <button id="record" onclick="record()">${t('Record your version','سجّل صوتك وقارن')}</button><div id="sound"></div><a href="${clips[j].source}" target="_blank" rel="noopener">VOA ↗</a></div>`
}
function navBar(){
 let section=['progress','report','account'].includes(page)?4:page==='myWords'?3:['practiceHub','ear','listening','practice','coach','challengeList','transfer','mistakes','shadow','repair','reviewDeck'].includes(page)?2:['home','session','setup','urgent'].includes(page)?0:1
 return [['home','map','Home','الرئيسية'],['learn','R','Learn','تعلّم'],['practiceHub','play','Practice','تدرّب'],['myWords','W','Words','كلماتي'],['progress','chart','Progress','تقدمي']].map(([p,k,a,b],i)=>btn(icon(k)+t(a,b),"go('"+p+"')",section===i?'on':'')).join('')
}
function returnTools(){
 let d=todayPlan(),a=[]
 if(d&&d.step<5&&!['home','session'].includes(page))a.push(btn(t('Resume today','كمّل الجلسة'),"go('session')",'chip'))
 if(page==='mission'&&state.urgent)a.push(btn(t('My quick plan','الخطة السريعة'),"go('urgent')",'chip'))
 if(['courseLesson','practice','ear','repair','transfer'].includes(page)&&state.errmap)a.push(btn(t('My mistakes','أخطائي'),"go('mistakes')",'chip'))
 return a.length?'<div class="row quick">'+a.join('')+'</div>':''
}
function menuLinks(a){return '<div class="grid">'+a.map(([p,en,ar,k])=>btn(icon(k||'arrow')+'<span class="grow">'+t(en,ar)+'</span>',"go('"+p+"')",'lesson')).join('')+'</div>'}
function learn(){return '<h2>'+t('Learn','تعلّم')+'</h2>'+menuLinks([['picks','My interests','اهتماماتي','play'],['catalog','Video library','الفيديوهات','play'],['mapview','Skill map','خريطة المهارات','map'],['search','Find a travel activity','ابحث في مواقف السفر','search'],['travel','Travel paths','مسارات السفر'],['setup','My preferences','اختياراتي']])+courseCard()+entryCard()}
function practiceHub(){return '<h2>'+t('Practice','تدرّب')+'</h2>'+menuLinks([['mistakes','Fix my mistakes','صلّح أخطائي'],['urgent','English in a hurry','موقف مستعجل'],['listening','Listening lab','معمل الاستماع','L'],['shadow','Listen and repeat','اسمع وردد','L'],['challengeList','Real-life challenges','تحديات حياتية','S'],['coach','Speaking & writing','محادثة وكتابة','W'],['reviewDeck','Phrase review','راجع التعبيرات','R']])}
function logCheck(kind,id,ok){
 markActivity()
 let key=kind+id,m=state.errmap??={}
 if(kind==='challenge'){
 let a=(state.proofs??={})[id]??={first:ok}
 a.pass=ok;a.date=dayKey()
 }
 if(!ok||m[key]){
 let a=m[key]??={kind,id,count:0,first:dayKey()}
 if(!ok)a.count++
 a.date=dayKey();a.fixed=ok
 }
}
const openErrors=()=>Object.values(state.errmap||{}).filter(a=>!a.fixed).sort((a,b)=>b.count-a.count||b.date.localeCompare(a.date))
const drillRow=i=>i>=24?[...writeChecks[i-24],t(...repairs[i-24].slice(2))]:drills[Math.floor(i/8)][i%8].split('|')
function errorTitle({kind,id}){
 switch(kind){case 'ear':return clipName(id);case 'challenge':return challengesPlus[id][1];case 'phrase':return courseTitle(syllabus[id]);case 'travel':return name(get(id));case 'drill':return drillRow(id)[0]}
}
function retest(i){delete state.transfer?.[i]?.selected;openChallenge(i)}
let repairId=0,repairAnswer=null
function fixErr(i){
 let {kind,id}=openErrors()[i]
 if(kind==='ear')return listen(id)
 if(kind==='travel')return openUnit(id)
 if(kind==='challenge')return retest(id)
 if(kind==='phrase'){courseData(id).source=true;courseData(id).passed=false;return beginUnit(id)}
 repairId=id;repairAnswer=null;go('repair')
}
function repair(){
 let a=drillRow(repairId)
 return '<section class="panel paper stack" dir="ltr"><h2>'+a[0]+'</h2>'+[1,2,3].map(i=>{let k=(i+repairId)%3+1;return btn(a[k],'repairScore('+k+')')}).join('')+(repairAnswer?'<p>'+a[1]+' • '+a[4]+'</p>'+btn(t('Back to mistakes','ارجع لأخطائي'),"go('mistakes')"):'')+'</section>'
}
function repairScore(k){if(repairAnswer)return;repairAnswer=k;logCheck('drill',repairId,k===1);save();render()}
function mistakes(){
 let a=openErrors(),n=Object.values(state.errmap||{}).filter(x=>x.fixed).length
 return '<section class="paper stack"><h2>'+t('Fix my mistakes','صلّح أخطائي')+' • '+a.length+'</h2><p>'+t('Resolved','اتصححت')+' '+n+' · '+t('Listening requires a correct answer at normal speed without hints.','في الاستماع جاوب صح بالسرعة العادية من غير مساعدة')+'</p>'+(a.length?a.map((x,i)=>'<div class="panel"><small>'+x.date+' • '+t('Misses','محاولات محتاجة مراجعة')+' '+x.count+'</small><h3 dir="auto">'+e(errorTitle(x))+'</h3>'+btn(t('Try again','اتدرّب تاني'),'fixErr('+i+')','primary')+'</div>').join(''):btn(t('Try a new situation','جرّب موقف جديد'),"go('challengeList')"))+'</section>'
}
const scenarios=[
 [/مقابل|انترفيو|إنترفيو|interview/i,'Interview','مقابلة شغل','D33 D34 D44 D39',13],
 [/مطار|طيران|سفر|رحل|airport|flight|travel/i,'Airport','المطار','P1 P2 P3 P5 R3',6],
 [/فندق|حجز|hotel/i,'Hotel','الفندق','H1 H2 H3 H4 H5',12],
 [/اجتماع|شغل|meeting|work/i,'Meeting','اجتماع','D15 D16 D17 D37',9],
 [/ايلتس|آيلتس|أيلتس|ielts|امتحان|exam/i,'Exam speaking','محادثة للامتحان','D40 D44 D46 D49',15]]
function quickPlan(k){
 let s=$('#situation').value.trim(),days=+$('#deadline').value
 if(k==null)k=scenarios.findIndex(a=>a[0].test(s))
 if(k<0){$('#quickError').textContent=t('Choose the closest topic below','اختار أقرب موقف من الاختيارات');return}
 if(/tomorrow|بكر|بكره|غدا/i.test(s))days=1
 else if(/week|أسبوع|اسبوع/i.test(s))days=7
 else if(/٣|3|تلات|ثلاث/i.test(s))days=3
 state.urgent={k,days,date:dayKey(),done:{}};go('urgent')
}
function urgent(){
 let p=pref(),u=state.urgent,days=u?.days||Math.max(1,Math.min(7,Math.round((Date.parse(p.until)-Date.parse(dayKey()))/86400000)||1))
 let html='<section class="paper stack"><h2>'+t('English in a hurry','موقف مستعجل')+'</h2><input id="situation" dir="auto" aria-label="Situation" placeholder="'+t('I have an interview tomorrow','عندي مقابلة شغل بكرة')+'">'+field(t('Days available','الأيام المتاحة'),'deadline',Array.from({length:7},(_,i)=>[i+1,i+1]),days)+btn(t('Make a quick plan','جهّز خطة سريعة'),'quickPlan()','primary')+'<div role="alert" id="quickError"></div><div class="row">'+scenarios.map((a,i)=>btn(t(a[1],a[2]),'quickPlan('+i+')','chip')).join('')+'</div>'
 if(u){
 let [,en,ar,ids,i]=scenarios[u.k],a=ids.split(' '),n=Math.min(a.length,Math.max(1,Math.floor(p.time/10))),total=u.days*n
 html+='<h3>'+t(en,ar)+' • '+p.time+t(' min/day',' دقيقة يوميا')+'</h3>'+bar(Object.values(u.done).filter(Boolean).length,total)
 for(let d=0;d<u.days;d++){
 html+='<section class="panel stack"><b>'+t('Day ','يوم ')+(d+1)+' • '+new Date(Date.parse(u.date)+d*86400000).toISOString().slice(0,10)+'</b>'
 for(let j=0;j<n;j++){let k=d*n+j;html+=taskButton(by(a[k%a.length]))+'<label><input type="checkbox" '+(u.done[k]?'checked':'')+' onchange="state.urgent.done['+k+']=this.checked;if(this.checked)markActivity();save();render()"> '+(k>=a.length?t('Repeated from memory','كررت من الذاكرة'):t('I practised','اتدرّبت'))+'</label>'}
 html+='</section>'
 }
 html+=btn(t('Final challenge','التحدي الأخير'),'retest('+i+')')
 }
 return html+'</section>'
}
let monthOffset=0
function insights(){
 let keys=Object.keys(state.active||{}).sort(),best=0,n=0,prev=-1
 for(let k of keys){let now=Date.parse(k);n=now-prev===86400000?n+1:1;prev=now;best=Math.max(best,n)}
 let dt=new Date();dt.setDate(1);dt.setMonth(dt.getMonth()+monthOffset)
 let month=dt.toLocaleDateString(t('en','ar-EG'),{month:'long',year:'numeric'}),days=[],count=0
 while(dt.getDate()===days.length+1){
 let k=[dt.getFullYear(),String(dt.getMonth()+1).padStart(2,'0'),String(dt.getDate()).padStart(2,'0')].join('-'),ok=state.active?.[k]
 if(ok)count++
 days.push('<span class="'+(ok?'live':'')+'">'+dt.getDate()+(ok?' ✓':'')+'</span>');dt.setDate(dt.getDate()+1)
 }
 let week=Array.from({length:7},(_,i)=>dayKey(-i)).filter(k=>state.active?.[k]).length,g=state.weekGoal||4,completed=Object.keys(state.log||{}).length
 let results=Object.entries(state.proofs||{}).filter(([,a])=>a.pass).sort((a,b)=>b[1].date.localeCompare(a[1].date))
 let evidence=results.map(([i,a])=>'<section><small>'+a.date+' • '+(a.first?t('First try','من أول مرة'):t('After retry','بعد المحاولة'))+'</small><h3 dir="ltr">'+challengesPlus[i][1]+'</h3><p dir="ltr">'+challengesPlus[i][2]+'</p>'+btn(t('Retest','اختبر نفسك تاني'),'retest('+i+')','chip')+'</section>').join('')
 let work=syllabus.filter(u=>courseData(u.i).done).map(u=>'<details><summary>'+courseTitle(u)+' • '+(courseData(u.i).doneAt||'')+'</summary><p dir="ltr">'+e(courseData(u.i).draft||'')+'</p>'+btn(t('Try the challenge','جرّب التحدي'),'retest('+u.i+')')+'</details>').join('')
 return '<h2>'+t('My activity','نشاطي')+'</h2><div class="dash"><section class="panel stack"><h3>'+t('Streak','أيام متتالية')+' '+streak()+' • '+t('Best','أفضل رقم')+' '+best+'</h3>'+t('Last 7 days','آخر ٧ أيام')+' '+week+' / '+g+bar(Math.min(week,g),g)+'<label>'+t('Goal in days','هدفي بالأيام')+' <select onchange="state.weekGoal=+this.value;save();render()">'+options([1,2,3,4,5,6,7].map(i=>[i,i]),g)+'</select></label><b>'+t('Sessions completed','جلسات مكتملة')+' '+completed+'</b>'+(completed?t('✓ First session','✓ أول جلسة'):'')+(week>=g?t(' ✓ Goal met',' ✓ حققت هدفك'):'')+(best>=7?t(' ✓ Seven in a row',' ✓ أسبوع متواصل'):'')+'</section><section class="panel"><div class="row between">'+btn(t('Earlier','السابق'),'monthOffset--;render()','chip')+month+(monthOffset?btn(t('Later','التالي'),'monthOffset++;render()','chip'):'')+'</div><div class="dates">'+days.join('')+'</div>'+count+t(' active days',' يوم نشاط')+'</section></div><section class="panel stack"><h2>'+t('What can I do now?','دلوقتي أقدر أعمل إيه؟')+'</h2><b>'+t('I chose an appropriate response','اخترت رد مناسب')+'</b>'+evidence+btn(t('Check another situation','اختبر موقف تاني'),"go('challengeList')")+(work?'<b>'+t('My self-reviewed tasks','مهام راجعتها بنفسي')+'</b>'+work:'')+'</section>'
}
const extraLessons=[
 ['may have','ربما حدث','The change may have improved attendance.','استخدم may have وبعدها التصريف الثالث للتعبير عن احتمال في الماضي'],
 ['Could we revisit','هل ممكن نراجع','Could we revisit the shipping costs?','اقترح مراجعة مشتركة وحدد النقطة اللي محتاجة تتغير'],
 ['whereas','في حين أن','Members praised the service whereas former members reported delays.','قارن بين مجموعتين مع توضيح مصدر كل رأي'],
 ['has yet to','لم يحدث حتى الآن','Recruitment has yet to start.','التأخير ممكن يفهم منه تحفظ على الموعد المقترح'],
 ['despite','بالرغم من','Despite the praise the process excluded several groups.','ابحث عن التناقض بين المدح الظاهري والواقع'],
 ['does not establish','لا يثبت','This sample does not establish a trend.','فرّق بين غياب الدليل وإثبات العكس'],
 ['Granted','صحيح أن','Granted the figures are old. They still provide useful context.','اعترف بجزء من الحجة قبل مناقشة الاستنتاج'],
 ['might benefit from','قد يستفيد من','The draft might benefit from another review.','الطلب المهذب ممكن يعبّر عن تحفظ قوي حسب السياق']]
function advancedLesson(i){
 let [key,meaning,model,note]=extraLessons[i-16],q=challengesPlus[i]
 return '<section class="stack"><h3>'+q[1]+'</h3><p dir="ltr" class="bubble">'+model+'</p><details><summary>اشرحلي بالعربي</summary>'+note+'</details><p dir="ltr">'+q[7]+'</p>'+btn('+ '+key,'saveWord(extraLessons['+(i-16)+'][0])')+'</section>'
}
const writeChecks=[
 ['I ___ with the decision.','agree','am agree','am agreeing with'],
 ['She ___ to the park every Friday.','goes','go','going'],
 ['We did not ___ yesterday.','go','went','gone'],
 ['I need to ___ my homework.','do','make','doing'],
 ['The second option is ___ than the first.','better','more better','best'],
 ['Costs depend ___ the season.','on','of','at'],
 ['We need to ___ the plan.','discuss','discuss about','discussing'],
 ['Could you give me some ___?','advice','advices','an advice'],
 ['My brother and ___ work together.','I','i','me'],
 ['I ___ swim.','can','can able to','can to']]
function trackWriting(v){
 repairs.forEach(([re],i)=>{if(v.match(re))logCheck('drill',24+i,false)})
 markActivity();save()
}
