const probes=[
 [2,'25–28.5','Which apartment does the speaker live in?','المتحدث ساكن في أنهي شقة؟',['D7','B7','D4'],'The letter D comes before seven','هتسمع حرف D وبعده رقم سبعة'],
 [8,'49–66','Which condition does the phone confirm?','إيه وصف الجو اللي التليفون أكده؟',['Sunny','Snowy','Windy'],'The phone confirms sunshine and rules out snow','التليفون أكد إن الجو مشمس ونفى وجود تلج'],
 [3,'48–64.8','What do the other speakers identify in order?','إيه ترتيب الحاجات اللي المتحدثين التانيين اتعرفوا عليها؟',['Toy → pillow','Pen → toy','Pillow → toy'],'The pen is what Anna wants to find. The others mention a toy then a pillow','آنا بتدور على قلم لكن اللي سمعته من الشخصين التانيين لعبة وبعدها مخدة'],
 [11,'73–86','Which two activities does John do?','إيه النشاطين اللي جون بيعملهم؟',['Raises chickens and makes guitars','Raises chickens and plays guitar','Grows vegetables and makes guitars'],'Listen for chicken farmer and makes rather than plays','جون بيربي فراخ وبيصنع جيتارات وفعل makes معناه بيصنع'],
 [5,'40–54.7','Why is Anna surprised?','إيه سبب استغراب آنا؟',['She reached the wrong room','The gym was closed','She lost her mail'],'Anna expected the gym but Pete identifies the mailroom','آنا كانت متوقعة تلاقي الجيم لكن بيت وضح إنها في غرفة البريد'],
 [6,'26–39','What would be the most considerate thing for Anna to do?','بناء على كلام المديرة إيه التصرف الأنسب لآنا؟',['Introduce herself briefly','Start a long conversation','Avoid meeting anyone'],'She is asked to meet the team but reminded that they are working','المديرة طلبت منها تتعرف على الفريق وفكرتها إنهم مشغولين فالأفضل تختصر التعارف']
]
const bands=()=>[[t('Specific details','التقاط التفاصيل'),[2,0,1,4,13]],[t('Connecting details','الربط بين المعلومات'),[9,11,3,12,14]],[t('Context and intent','فهم السياق والقصد'),[7,6,8,10,5]]]
const diagnosticScore=(a,k)=>a.slice(2*k,2*k+2).filter(x=>x===0).length
function practiceQueue(){
 let d=state.diagnostic
 if(!d||d.answers.length!==6)return []
 let list=bands().flatMap(([,ids],k)=>ids.map((j,i)=>({j,k,i,score:diagnosticScore(d.answers,k)})))
 return list.filter(x=>!attempts(x.j).at(-1)?.clear).sort((a,b)=>Number(!!pending(b.j))-Number(!!pending(a.j))||a.score-b.score||a.i-b.i||a.k-b.k)
}
function checkCard(){
 let n=state.diagnostic?.answers.length||0,p=practiceQueue()[0]
 return '<section class="panel warm"><div class="row between"><div><h3>'+t('Listening check','تشخيص الاستماع')+'</h3>'+(n===6?(p?t('Focus next on ','ركّز دلوقتي على ')+bands()[p.k][0]:t('All 15 practice clips completed','خلصت تدريبات المعمل كلها')):t('6 short VOA clips • Find your starting point','٦ مقاطع قصيرة من VOA عشان تعرف تبدأ منين'))+'</div><div class="row">'+(p?btn(t('Practise','اتدرّب')+' · '+clipName(p.j),'listen('+p.j+')','primary'):'')+btn(n===6?t('View results','اعرض النتيجة'):n?t('Resume','كمّل')+' '+n+'/6':t('Start check','ابدأ التشخيص'),"go('diagnose')",p?'chip':'primary')+'</div></div></section>'
}
function freshCheck(){
 state.diagnostic={answers:[],order:probes.map(()=>{let a=[0,1,2];for(let i=2;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a})}
 save()
}
function recordCheck(i,v){
 let d=state.diagnostic,a=$('#probe')
 if(d.answers.length!==i||!d.order[i].includes(v))return
 if(!a.dataset.finished){$('#prompt').textContent=t('Listen to the full clip first','اسمع المقطع للآخر الأول');return}
 d.answers.push(v);go('diagnose')
}
function diagnose(){
 if(!state.diagnostic)freshCheck()
 let d=state.diagnostic,i=d.answers.length
 if(i===6)return reportCheck(d.answers)
 let [j,time,en,ar,opts]=probes[i]
 return `<section class="paper panel stack"><div class="row between"><b>${t('Listening check','تشخيص الاستماع')}</b><bdi>${i+1} / 6</bdi></div>${bar(i,6)}<h2>${t(en,ar)}</h2>${externalProbe(i,'probe','prompt')}${d.order[i].map(v=>btn('<bdi>'+opts[v]+'</bdi>','recordCheck('+i+','+v+')','panel')).join('')}<small>VOA Learning English • ${time} s</small>${btn(t('Save and exit','احفظ واخرج'),"go('listening')",'chip')}</section>`
}
function reportCheck(a){
 let q=practiceQueue(),score=a.filter(v=>v===0).length
 return `<div class="paper stack"><div class="panel dark"><h2>${t('Listening check','تشخيص الاستماع')} · <bdi>${score} / 6</bdi></h2><p>${t('Two questions per skill. This sample does not establish a CEFR level.','سؤالين لكل مهارة والنتيجة تخص العينة دي ومش بتحدد مستوى CEFR')}</p>${bands().map(([title],k)=>'<div class="row between"><b>'+title+'</b><bdi>'+diagnosticScore(a,k)+' / 2</bdi></div>'+bar(diagnosticScore(a,k),2)).join('')}</div><section class="panel warm"><h3>${t('Your next practice','تدريباتك الجاية')}</h3><p>${t('Review missed practice first then focus on the lowest scores','هنبدأ بتدريبات المعمل اللي محتاجة مراجعة وبعدها المهارات الأقل في النتيجة')}</p><div class="stack">${q.slice(0,3).map(({j,k})=>btn(clipName(j)+' · '+bands()[k][0],'listen('+j+')')).join('')||t('Practice complete','خلصت تدريبات المعمل')}</div></section><h3>${t('Review your answers','راجع إجاباتك')}</h3>${probes.map(([j,time,en,ar,opts,why,reason],i)=>`<details class="panel"><summary>${a[i]===0?t('Correct','صح'):t('Review','راجع')} · ${t(en,ar)}</summary><p>${t('Your answer','إجابتك')} • <bdi>${opts[a[i]]}</bdi></p><b dir="ltr">${opts[0]}</b><p>${t(why,reason)}</p><a target="_blank" rel="noopener" href="${clips[j].source}">VOA Learning English · ${time} s ↗</a></details>`).join('')}<details class="panel"><summary>${t('Retake check','أعد التشخيص')}</summary><p>${t('The same clips will replace this result. Familiarity may affect your score.','هتسمع نفس المقاطع والنتيجة الجديدة هتحل محل القديمة وممكن تفتكر الإجابات')}</p>${btn(t('Start again','ابدأ من جديد'),"freshCheck();go('diagnose')")}</details></div>`
}

function externalProbe(i,id,promptId){
 let [j,range]=probes[i]
 return `<a target="_blank" rel="noopener" href="${clips[j].source}">VOA • ${range} s ↗</a><small>${t('Open the original lesson and listen to the indicated part of its audio recording. Return here to confirm.','افتح الدرس الأصلي واسمع الجزء المحدد من التسجيل الصوتي وبعدها ارجع هنا وأكد الاستماع')}</small><label><input type="checkbox" id="${id}" onchange="this.dataset.finished=this.checked?'1':'';$('#${promptId}').textContent=''"> ${t('I listened to this part','سمعت الجزء ده')}</label><small role="status" id="${promptId}"></small>`
}
