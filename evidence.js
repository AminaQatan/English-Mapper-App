const verification=`Pool entrance • Adults £5 • Children £2. How much does a child pay?|£2|£3|£5|£7|Look at the price next to children|راجع السعر بجوار الأطفال
Hi Ben. Your lunch is on the table. Your bag is by the door. Mum. Where is the bag?|By the door|On the table|In the car|At school|The second location belongs to the bag|المكان التاني هو مكان الشنطة
Saturday class moves to Room 5 this week only. From next week meet in Room 3 as usual. Where is the class next Saturday after this week?|Room 3|Room 5|Both rooms|Online|The change lasts one week|التغيير لأسبوع واحد بس
Tickets cost £10 at the door or £8 online. Online sales close at noon on Friday. It is Friday evening. How can you buy a ticket according to the notice?|Pay £10 at the door|Pay £8 online|Pay £8 at the door|Pay £10 online|The online deadline has passed|ميعاد الحجز الإلكتروني عدى
I took the job because the hours suited me. Now the shop opens earlier and I need two buses to get there. I have asked to work afternoons instead. I would hate to leave the team. What does the writer hope to do?|Keep the job with a different shift|Move to a different shop|Work extra morning hours|Leave the team immediately|The request and final sentence show a wish to stay|طلب تغيير المواعيد والجملة الأخيرة بيوضحوا رغبته في الاستمرار
The club planned to buy new computers. Members said the existing ones worked well but they could rarely get a seat. The committee therefore spent the money on longer opening hours. What problem was the committee trying to solve?|Limited access to the computers|Outdated software|A shortage of staff training|Expensive repairs|Members could not find an available place|المشكلة في توافر أماكن للاستخدام
The council calls its new cycle route a success because the number of cyclists using it has doubled. A nearby bridge closed the week it opened. Until that bridge reopens we cannot know whether the scheme has persuaded a single driver to leave the car at home. What distinction does the writer make?|A busier route may reflect diversion rather than new cyclists|More cyclists necessarily mean less traffic|The bridge closure prevented cyclists from using the route|The scheme reduced the cost of driving|Existing riders may simply have changed routes|ممكن نفس راكبي الدراجات غيروا مسارهم
A publisher argues that short summaries broaden access to difficult books. I use them myself before starting a demanding work. My concern begins when the summary is treated as the last word. The real value of a challenging text often lies in the very ambiguities a summary must remove. Which policy would the writer most likely support?|Use summaries as an introduction and discuss the original text|Replace original texts with summaries for all beginners|Ban summaries because they influence interpretation|Assess only facts mentioned in summaries|The writer accepts preparation but values the complexity of the original|الكاتب شايف الملخص تمهيد ومهتم بتعقيد النص الأصلي`.split('\n').map(x=>x.split('|'))
const skillTargets=()=>[t('Identify basic details in signs and notes','تحديد معلومة مباشرة في لافتة أو رسالة قصيرة'),t('Find practical information in everyday notices','استخراج معلومات عملية من الإعلانات اليومية'),t('Connect details and infer purpose in familiar situations','الربط بين التفاصيل واستنتاج الغرض في موقف مألوف'),t('Interpret a viewpoint and assess an argument','تفسير وجهة نظر وتقييم حجة')]
function readEvidence(a){
 const hits=levels.map((_,i)=>[2*i,2*i+1,8+2*i,9+2*i].filter(j=>a[j]===0).length)
 let n=0
 while(n<4&&hits[n]>=3)n++
 return {hits,n,gap:hits.slice(n).some(h=>h>=3),band:n?levels[n-1]:null}
}
const readingAnswers=d=>d.a.slice(16).concat(d.verify||[])
const hasEvidence=d=>d.verify?.length===8
function beginVerification(){
 let d=currentTest()
 d.verify??=[]
 d.vorder??=verification.map(()=>{let x=[0,1,2,3];for(let i=3;i;i--){let j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x})
 go('verificationPage')
}
function verificationPage(){
 let d=currentTest(),i=d.verify.length,q=verification[i]
 if(!q)return report()
 return `<section class="panel paper stack exam"><h2>${t('Reading cross-check','تحقق إضافي من القراءة')} • <bdi>${i+1} / 8</bdi></h2>${bar(i,8)}<p>${t('Use only the information in the text','اعتمد على المعلومات اللي في النص فقط')}</p><h3 dir="ltr">${q[0]}</h3><div class="choices" dir="ltr">${d.vorder[i].map((v,k)=>btn('<b>'+('ABCD'[k])+'</b> '+q[v+1],'verifyOne('+i+','+v+')')).join('')}</div>${btn(t('Save and exit','احفظ واخرج'),"go('home')")}</section>`
}
function verifyOne(i,v){
 let d=currentTest()
 if(i!==d.verify.length||i>=8||!d.vorder[i].includes(v))return
 d.verify.push(v)
 if(i===7){evaluateFull(d)
 if(state.personal)Object.assign(state.personal,{focus:priority(),goal:d.goal,time:d.time,...(d.readingBand?{level:levels.indexOf(d.readingBand)}:{})})
 if(!todayPlan()?.step)delete state.daily
 go('report')}else go('verificationPage')
}
function readingTitle(d){
 if(!hasEvidence(d))return t('Cross-check pending','محتاج تحقق إضافي')
 let r=readEvidence(readingAnswers(d))
 return r.gap?t('Mixed evidence','نتيجة غير متسقة'):r.band||t('Insufficient evidence','الدليل غير كافي')
}
function profile(d){
 let r=readEvidence(readingAnswers(d))
 return `<section class="panel"><h3>${t('Reading evidence','أدلة القراءة')}</h3>${hasEvidence(d)?skillTargets().map((x,i)=>'<p><bdi>'+levels[i]+' • '+r.hits[i]+' / 4</bdi> '+x+'</p>'+bar(r.hits[i],4)).join('')+'<p>'+ (r.gap?t('Higher items passed after a gap. Recheck the earlier skill with a new text.','في أسئلة أعلى اتحلت رغم وجود فجوة في مستوى سابق راجع المهارة السابقة بنص مختلف'):r.n===4?t('Upper limit of this sample','ده سقف العينة الحالية'):t('Next reading focus • ','هدف القراءة الجاي • ')+skillTargets()[r.n])+'</p>':btn(t('Complete 8 additional questions','كمّل أسئلة التحقق الثمانية'),'beginVerification()')}
 <details><summary>${t('How to interpret these results','إزاي تقرأ النتيجة')}</summary><p>${t('Provisional routing rule for reading only. Each target needs at least 3 of 4 across two sets with earlier targets met. This threshold is experimental. No overall CEFR level has been established.','قاعدة تجريبية للقراءة بس بنطلب ٣ إجابات صحيحة من ٤ لكل مستوى من مجموعتين مع تحقق المستويات السابقة والحد ده لسه تحت الدراسة ومفيش حكم CEFR شامل')}</p>
 <p>${t('Grammar and vocabulary guide exercises only. Short dialogues do not establish comprehension of extended speech. Use the speaking and writing checklists to choose practice.','القواعد والمفردات لاختيار التمارين بس والحوارات القصيرة مش كفاية لقياس فهم الكلام المطول واستخدم التقييم الذاتي للكتابة والمحادثة عشان تختار تدريبك')}</p>
 <a href="https://www.coe.int/en/web/common-european-framework-reference-languages/relating-examinations-to-the-cefr" target="_blank" rel="noopener">Council of Europe • CEFR</a></details></section>
 <section class="panel"><h3>${t('Listening • short dialogues','الاستماع • حوارات قصيرة')}</h3>${bands().map(([title],k)=>'<p>'+title+' • '+diagnosticScore(d.ears,k)+' / 2</p>').join('')}<p>${t('These clips also appear in the listening check. Familiarity can affect performance.','المقاطع مشتركة مع تشخيص الاستماع وسماعها قبل كده ممكن يأثر على نتيجتك')}</p></section>
 ${hasEvidence(d)?'<details class="panel"><summary>'+t('Review the eight extra texts','مراجعة النصوص الثمانية')+'</summary>'+verification.map((q,i)=>'<p dir="ltr">'+q[0]+'</p>'+t('Your answer','إجابتك')+' • <bdi>'+q[1+d.verify[i]]+'</bdi><p><bdi>'+q[1]+'</bdi> • '+t(q[5],q[6])+'</p>').join('')+'</details>':''}`
}
const formVersion='EM-Reading-01'
