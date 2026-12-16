const drills=[
 ['She ___ to work every morning.|walks|walk|walking|She + walks • present routine','We ___ lunch an hour ago.|had|have|are having|An hour ago → past simple','I have worked here ___ May.|since|for|during|Since + starting point','I wish I ___ more time now.|had|have|will have|Wish + past form for an unreal present','Neither of the two keys ___ in the lock yesterday.|worked|works|working|Yesterday → past simple','If I had left earlier I ___ the train.|would have caught|will catch|would catch|Imagined result in the past → would have + participle','There ___ two cafés near here.|are|is|has|Two cafés → plural','This is the best meal I ___ so far this year.|have eaten|eat|will eat|So far → time up to now'],
 ['I need a ___ to carry my clothes on the flight.|suitcase|receipt|platform|A suitcase holds clothes','Can you ___ me your charger until lunch?|lend|borrow|owe|Lend something to someone','Please ___ an appointment with the dentist.|make|do|take off|Make an appointment','We need to cut costs without ___ quality.|compromising|appointing|borrowing|Compromise quality = reduce its standard','A sold-out concert has ___ tickets left.|no|many|a few|Sold out = none left','The offer is valid until noon. At 1 pm it has ___.|expired|expanded|improved|Expire = cease to be valid','A reliable service is one you can ___.|depend on|put off|turn down|Reliable = dependable','She declined the invitation. She ___.|said no|arrived late|accepted|Decline = politely refuse'],
 ['Bus 5 stops at the park. Bus 8 goes to the beach. Which bus goes to the park?|5|8|Both|Look for the destination after stops at','Shop open 9–6 except Sunday 10–2. When does it close on Sunday?|2 pm|6 pm|10 am|Except signals a different schedule','I packed my running shoes but the race was called off. What happened?|The race was cancelled|The race started late|I lost my shoes|Called off = cancelled','The survey praised the service but only returning customers were invited. What is the concern?|Unhappy former customers may be missing|The service was definitely poor|No one replied|The sample excludes people who did not return','Please send changes by Tuesday. The final copy goes to print on Thursday. What is the deadline for changes?|Tuesday|Thursday|Friday|By Tuesday sets the deadline','The train was full so I took a taxi despite the price. Why did I take a taxi?|No train space|Low fare|No station|So introduces the result','The app attracted more users after a redesign and a price cut. Can we credit the design alone?|No because the price also changed|Yes because users increased|Yes because prices fell|Two changes make the cause uncertain','I would support the plan if it included night buses. What is missing?|Night services|Day services|Lower fares|If introduces the condition for support']
]
const weekNo=d=>(d.history?.length||0)+1
const slot=(i,b)=>i+'-'+b
function learningItem(d,x){
 let week=weekNo(d)-1,s=x.s,n=x.n
 if(s===3){
 let ids=[0,1,2,3,4,5].sort((a,b)=>Number(d.ears[a]===0)-Number(d.ears[b]===0)).map(i=>[2,4,3,11,5,7][i])
 return ids.concat(clips.map((_,i)=>i).filter(i=>!ids.includes(i)))[(n+4*week)%15]
 }
 if(s<3)return (Math.min(3,Math.floor(d.scores[s]*4/denom(d,s)))+n+week*3)%8
}
function answerDrill(i,b,v){
 let d=currentTest(),k=slot(i,b)
 if(d.done[i]||d.round?.[k]!=null)return
 ;(d.round??={})[k]=v
 let x=scheduleFor(d)[i][b];if(x.s<3)logCheck('drill',8*x.s+learningItem(d,x),v===0)
 save();let el=$('#step'+i+b)
 el.innerHTML=stepCheck(d,scheduleFor(d)[i][b],i,b)
}
function stepCheck(d,x,i,b){
 let s=x.s,k=slot(i,b),v=d.round?.[k],id=learningItem(d,x),html=''
 if(s<3){
 let [q,key,y,z,why]=drills[s][id].split('|')
 html='<p dir="ltr"><b>'+q+'</b></p>'+(v!=null?'<div class="bubble">'+(v===0?('Correct'):('Review'))+' • <bdi>'+key+'</bdi><p dir="ltr">'+why+'</p></div>':'<div class="row">'+[0,1,2].map(j=>{let a=(j+i+b+weekNo(d)+id)%3;return btn('<bdi>'+[key,y,z][a]+'</bdi>','answerDrill('+i+','+b+','+a+')')}).join('')+'</div>')
 }else if(s===3){
 let heard=d.dayScores?.[i]?[{clear:d.dayScores[i][b]===0}]:attempts(id).slice(d.startCounts?.[id]||0)
 html=heard.length?(heard.at(-1).clear?('Completed independently'):('Try again without help')):('Answer the listening exercise above and return here')
 }else{
 html='<p>'+('After practising • Could you do it without looking at the model?')+'</p>'+(v!=null?(v===0?('Independently'):('Needs practice')):'<div class="row">'+btn(('Yes'),'answerDrill('+i+','+b+',0)')+btn(('With help'),'answerDrill('+i+','+b+',1)')+'</div>')
 }
 return html
}
function dayResults(d,i){
 return scheduleFor(d)[i].map((x,b)=>{
 if(x.s!==3)return d.round?.[slot(i,b)]
 let id=learningItem(d,x),a=attempts(id).slice(d.startCounts?.[id]||0)
 return a.length?(a.at(-1).clear?0:1):undefined
 })
}
function rollWeek(){
 let d=currentTest()
 if(!fullDone()||Object.keys(d.done).length!==7)return
 let days=scheduleFor(d),hits=Array(6).fill(0),seen=hits.slice()
 days.forEach((pair,i)=>pair.forEach(({s},b)=>{let v=d.dayScores?.[i]?.[b];if(v==null)return;seen[s]++;if(v===0)hits[s]++}))
 ;(d.history??=[]).push({hits,seen,notes:d.notes||{},goal:d.goal})
 d.initialRanking??=[...d.ranking];let value=s=>seen[s]?(hits[s]+d.scores[s]/denom(d,s))/(seen[s]+1):d.scores[s]/denom(d,s)
 d.ranking=[...d.ranking].reverse().sort((a,b)=>value(a)-value(b))
 d.done={};d.notes={};d.round={};d.dayScores={};d.startCounts=clips.map((_,i)=>attempts(i).length)
 go('weekplan')
}
function journeyLog(d){
 return (d?.history||[]).map((w,i)=>`<details class="panel"><summary>${('Week ')}${i+1} • ${aims()[w.goal]}</summary><p>${('Correct answers and independent self-checks')}</p>${areas().map((x,k)=>'<p>'+x+' • '+(w.seen[k]?w.hits[k]+' / '+w.seen[k]:('No data'))+'</p>').join('')}${Object.values(w.notes).map(n=>'<p dir="auto">'+e(n)+'</p>').join('')}</details>`).reverse().join('')
}
function home(){
 if(fullDone()&&!(currentTest().verify?.length<8))return weekplan()
 return entryCard()+courseCard()+`<section class="panel"><h2>${('Learn at your pace')}</h2><div class="grid">${[('1 • Find your starting point'),('2 • Practise two skills a day'),('3 • Start a new week based on your results')].map(x=>'<div class="bubble">'+x+'</div>').join('')}</div><p>${('Return on this browser to continue.')}</p></section><div class="row quick">${btn(('Listening lab'),"go('listening')")}${btn(('Travel practice'),"go('travel')")}${btn(('Library'),"go('catalog')")}</div>`
}

function weekFeedback(d){
 let w=d.history?.at(-1)
 if(!w)return ''
 let k=d.ranking[0]
 return '<div class="panel warm"><h3>'+('Why this week?')+'</h3><p>'+areas()[k]+' • '+(w.seen[k]?('Last week you completed independently ')+w.hits[k]+' / '+w.seen[k]:('Based on the diagnostic'))+'</p><p>'+('The plan combines your latest checks with your diagnostic. Speaking and writing use your own ratings.')+'</p></div>'
}
