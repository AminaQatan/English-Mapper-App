const interests=()=>[
 ['Everyday life','',[35,36,42,43,6,7,91,93,94,96,97,98]],
 ['Travel','',[2,3,4,9,29,47,90]],
 ['Work','',[5,14,15,16,17,32,33,34,37,38,39,89]],
 ['Technology & AI','',[10,18,19]],
 ['Food','',[41,48,95,21]],
 ['Learning & exams','',[30,31,40,49,11,25,86]],
 ['Sport & health','',[26,21,22]]]
const focusLabels=()=>[('Listening'),('Speaking'),('Reading'),('Writing'),('Vocabulary'),('Grammar')]
const dayKey=(n=0)=>{let x=new Date();x.setDate(x.getDate()+n);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-')}
const todayPlan=()=>state.daily?.date===dayKey()?state.daily:null
const priority=()=>[5,4,2,0,3,1][currentTest()?.ranking?.[0]]??0
function pref(){let d=currentTest(),r=fullDone()&&hasEvidence(d)?readEvidence(readingAnswers(d)):null
 return {goal:d?.goal??0,time:d?.time??state.minutes,level:r?.band&&!r.gap?levels.indexOf(r.band):levels.indexOf(state.level),interest:[0,1,2,5][d?.goal||0],format:0,focus:priority(),until:'',...state.personal}}
const levelNames=['A1','A2','B1','B2','C1','C2']
function setup(){
 let p=pref(),opts=a=>a.map((x,i)=>[i,x])
 return `<section class="panel paper stack"><h2>${('Make it yours')}</h2><p>${('Start now with your own estimate or take the diagnostic later. Changing settings restarts today’s session only.')}</p><div class="grid">${field(('Goal'),'dgoal',opts(aims()),p.goal)}${field(('Practice level'),'dlevel',opts(levelNames),p.level)}${field(('Focus'),'dfocus',opts(focusLabels()),p.focus)}${field(('Interest'),'dinterest',opts(interests().map(x=>t(...x))),p.interest)}${field(('Preferred activity'),'dformat',opts([('Practice'),('Video'),('Listening')]),p.format)}${field(('Daily minutes'),'dtime',[15,20,30,45,60].map(x=>[x,x]),p.time)}
 <label class="field">${('Target date • optional')}<input type="date" min="${dayKey()}" id="duntil" value="${e(p.until)}"></label></div><div class="row">${btn(('Build today’s session'),'applyPrefs()','primary')}${btn(('Back'),"go('home')")}</div></section>`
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
const sessionNames=()=>[('Recall a phrase'),('Listen for detail'),('Explore a lesson'),('Speak or write'),('Check your understanding')]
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
 if(d.step===3&&!d.spoken&&!/[a-z]{2}/i.test(d.response||'')){$('#need').textContent=('Write an answer or confirm you spoke');return}
 if(d.step===3&&d.response)trackWriting(d.response)
 d.step++;markActivity()
 if(d.step===5)(state.log??={})[dayKey()]={target:d.target,minutes:d.minutes.reduce((a,b)=>a+b),correct:!!d.first}
 go('session')
}
function timeline(d){
 return sessionNames().map((n,i)=>`<div class="line ${d.step===i?'live':''}"><span class="dot">${i<d.step?icon('check'):i+1}</span><b class="grow">${n}</b><small>${d.minutes[i]} ${('min')}</small></div>`).join('')
}
function dashboard(){
 let p=pref(),d=todayPlan()||makeDaily(),done=d.step===5,until=p.until?Math.max(0,Math.round((Date.parse(p.until)-Date.parse(dayKey()))/86400000)):null
 if(!state.personal&&!fullDone()&&!todayPlan()&&!Object.keys(state.log||{}).length)return `<div class="welcome"><div><small>ENGLISH MAPPER APP / 01</small><h1>${('English for your day')}</h1><p>${('Choose what you need to do in English. Start with a short session or check your skills first.')}</p><div class="row">${btn(('Set up my day'),"go('setup')",'primary')}${btn(currentTest()?('Resume diagnostic'):('Take diagnostic'),'beginQuiz()')}</div></div><button class="guideFace" onclick="askMapper()"><img src="student-512.png" alt="Sami holding a map"><span>Ask Sami for a tip</span></button></div><div class="row quick">${btn(('Try 15 minutes'),'startDaily()')}${btn(('English in a hurry'),"go('urgent')")}${btn(('Browse course'),"go('learn')")}</div>`
 return `<div class="row between"><h2>${('Today')}</h2>${btn(icon('clock')+p.time+(' min • Edit'),"go('setup')",'chip')}</div><div class="dash"><section class="panel dark stack"><small>${levelNames[p.level]} · ${aims()[p.goal]} · ${focusLabels()[p.focus]}</small><h2>${done?('Session complete'):p.level<4?courseTitle(syllabus[d.unit]):challengesPlus[d.target][1]}</h2><p dir="ltr">${challengesPlus[d.target][7]}</p>${bar(d.step,5)}<p>${d.step} / 5 · ${streak()} ${('day streak')}</p>${btn(done?('See my progress'):d.step?('Continue session'):('Start today’s session'),done?"go('progress')":"startDaily()",'cta')}
 ${until!==null?btn(('Target in ')+until+(' days'),"go('urgent')",'chip'):''}</section><section class="panel">${timeline(d)}</section></div>
 <div class="row quick">${btn(('My mistakes')+' · '+openErrors().length,"go('mistakes')")}${btn(('Reviews due')+' · '+dueUnits().length,"go('reviewDeck')")}${btn(('English in a hurry'),"go('urgent')")}${fullDone()?btn(('Weekly plan'),"go('weekplan')")+btn(('Report'),"go('report')"):btn(('Diagnostic'),'beginQuiz()')}</div>${suggestionCard(d.video)}`
}
function session(){
 let d=todayPlan();if(!d)return dashboard()
 let u=syllabus[d.unit],w=syllabus[d.phrase],q=challengesPlus[d.target],p=pref(),body='',next=btn(('Continue'),'advanceDaily()','primary')
 if(d.step===0){
 let due=!!courseData(w.i).done&&courseData(w.i).due<=Date.now()
 body=due?phraseField(w,true):'<p class="bubble" dir="ltr">'+w.model+'</p>'+btn(('Listen'),'speak(syllabus['+w.i+'].model)')+btn(('Save phrase'),'saveWord(syllabus['+w.i+'].key)')+'<p>'+('Cover the phrase and say the sentence again.')+'</p>'
 if(!due&&d.target>=16)body=advancedLesson(d.target)+btn(('Listen'),'speak(extraLessons['+(d.target-16)+'][2])')
 if(due)next=''
 }
 if(d.step===1){
 let heard=attempts(d.clip).slice(d.heard)
 body=btn(icon('L')+clipName(d.clip),'listen('+d.clip+')')+'<p>'+('Listen and answer then return to this session.')+'</p>'
 if(!heard.length)next=''
 }
 if(d.step===2)body=(d.target>=16?advancedLesson(d.target):explainUnit(u))+suggestionCard(d.lessonVideo,d.lessonVideo!==d.video)
 if(d.step===3)body=`<p dir="ltr">${q[7]}</p><textarea dir="ltr" rows="4" maxlength="1600" aria-label="Answer" oninput="state.daily.response=this.value;save()">${e(d.response||'')}</textarea><div class="row"><button id="record" onclick="record()">${('Record')}</button>${btn(('Review writing'),"practiceText=state.daily.response||'';lastWriting='';coachMode=1;go('coach')")}</div><div id="sound"></div><label><input type="checkbox" ${d.spoken?'checked':''} onchange="state.daily.spoken=this.checked;save()"> ${('I answered aloud')}</label><p role="alert" id="need"></p>`
 if(d.step===4){
 body='<p dir="ltr">'+q[2]+'</p><div class="choices" dir="ltr">'+[0,1,2].map(i=>{let a=(i+d.target+2)%3;return btn(q[3+a],'exitAnswer('+a+')')}).join('')+'</div>'+(d.result!=null?'<div class="bubble">'+(d.result?('Correct'):('Try again'))+'<p dir="ltr">'+q[6]+'</p></div>':'')
 if(!d.result)next=''
 }
 if(d.step===5)return `<section class="paper panel stack"><h2>${('Session complete')}</h2><p>${q[1]} · ${d.first?('Correct on first try'):('Correct after review')}</p><button class="primary" onclick="mapperReport()">View student report</button> ${btn(('See progress'),"go('progress')",'cta')} ${btn(('Back home'),"go('home')")}</section>`
 return `<section class="paper panel stack"><small>${d.step+1} / 5 · ${d.minutes[d.step]} ${('min')}</small>${bar(d.step,5)}<h2>${sessionNames()[d.step]}</h2>${body}<div class="row">${next}${btn(('Save and exit'),"go('home')",'chip')}</div></section>`
}
function exitAnswer(a){
 let d=todayPlan();if(!d||d.result)return
 d.result=a===0;d.first??=d.result
 logCheck('challenge',d.target,d.result)
 save();render()
}
const translations=["introduces or describes a woman or girl", "asks about possession or availability", "prepares a meal now", "links contrasting ideas", "describes transport you are using now", "beside", "politely asks for something", "asks about price", "politely requests help", "no later than Thursday", "checks what you heard", "introduces a purpose", "had to pay a particular amount", "introduces a consequence", "describes an ongoing review", "introduces a contrast"]
const simpleExamples=['She is my friend.','Do you have a pen?','Dad is cooking rice.','It’s cold but sunny.','I am taking a taxi.','Sit next to me.','Could I have some water?','How much is a ticket?','Could you help me?','Send it by Thursday.','What did you say?','Speak slowly so that I can follow.','I was charged twice.','It rained. As a result the match stopped.','I have been reviewing my notes.','It is cheap. However it breaks easily.']
const tips=["introduces or describes a woman or girl", "asks about possession or availability", "prepares a meal now", "links contrasting ideas", "describes transport you are using now", "beside", "politely asks for something", "asks about price", "politely requests help", "no later than Thursday", "checks what you heard", "introduces a purpose", "had to pay a particular amount", "introduces a consequence", "describes an ongoing review", "introduces a contrast"].map((x,i)=>"Use "+syllabus[i].key+" • "+x)
function explainUnit(u){
 return `<div class="panel stack"><h3>${courseTitle(u)}</h3><p class="bubble" dir="ltr">${u.model}</p><details><summary>How to use it</summary><p dir="ltr">${tips[u.i]}</p></details><details><summary>${('Simpler example')}</summary><p dir="ltr">${simpleExamples[u.i]}</p>${btn(icon('play')+('Listen'),'speak(simpleExamples['+u.i+'])','chip')}</details><details><summary>${('Use it in your life')}</summary><p dir="ltr">${u.prompt}</p><p dir="ltr">${u.criteria}</p></details><div class="row">${btn(('Save expression'),'saveWord(syllabus['+u.i+'].key)','chip')}${btn(('More practice'),'openChallenge('+u.i+')','chip')}</div></div>`
}
function saveWord(word){
 let a=state.words??=[];if(!a.includes(word))a.push(word);save()
 let el=$('#toast');if(el){el.textContent=('Saved to My Words');setTimeout(()=>el.textContent='',2200)}
}
const dictionary={"nice to meet you": "a greeting when first introduced", "are you": "starts a question about someone", "across from": "opposite, on the other side", "next to": "beside", "behind": "at the back of", "where is": "asks about a location", "work out": "exercise", "window seat": "a place beside a window", "aisle seat": "a seat by the walkway", "boarding pass": "the document you show to board a plane", "meal": "food eaten at one time", "seat": "a place to sit", "could i": "a polite way to ask permission", "can i": "asks for permission", "overweight": "heavier than allowed", "repack": "pack again", "voucher": "a document you can exchange for goods or services", "flight": "a journey by plane", "how much": "asks about price or quantity", "tray": "a flat holder for carrying things", "pockets": "small pouches in clothes", "under": "below", "upgrade": "move to a better option", "could you": "a polite request for help", "purpose": "the reason for doing something", "stay": "spend time in a place", "reservation": "an arrangement to hold a place", "how many": "asks for a number", "single": "for one person", "double": "for two people", "booking": "an arrangement made in advance", "key": "opens a lock", "discount": "a lower price", "would you": "introduces a polite request", "i’d like": "a polite way to say I want", "shuttle": "a vehicle making regular short trips", "wake-up call": "a phone call to wake a guest", "check out": "pay and leave a hotel", "sink": "a basin for washing", "complaint": "a statement about a problem", "bill": "a list of charges", "extras": "additional items", "train": "a vehicle on rails", "ticket": "proof that you paid for a journey or event", "speaking": "talking aloud", "new york": "a city and state in the US", "dc": "District of Columbia", "charge": "a fee", "cost": "the price of something", "front desk": "a hotel reception desk", "drain": "an opening for water to flow out", "card": "a small flat item used for payment or identification", "message": "information sent to someone", "call you back": "phone you later", "personal": "private or relating to one person", "personnel": "employees", "changing rooms": "places to try on clothes", "in stock": "available to buy", "trying them on": "checking how clothes fit", "delivery": "bringing goods to a destination", "deliver": "bring something to someone", "size": "how large or small something is", "refund": "money given back", "exchange": "swap for something else", "directions": "instructions for finding a place", "stairs": "steps between floors", "right": "the opposite of left", "nearest": "closest", "nervous": "worried or anxious", "french": "the language of France", "spanish": "a language spoken in Spain and much of Latin America", "mistakes": "errors", "meetings": "gatherings for discussion", "colleagues": "people you work with", "ideas": "thoughts or suggestions", "decisions": "choices made", "agenda": "a list of meeting topics", "speak up": "speak louder or share your view", "pointless": "without a useful purpose", "help": "give support", "spare": "make available", "minutes": "periods of sixty seconds", "busy": "occupied", "stock": "goods available for sale", "would you mind": "a polite request followed by an -ing form", "printer": "a machine that puts text on paper", "please": "makes a request more polite", "would you be able to": "asks politely if someone can help", "forty winks": "a short sleep", "shut-eye": "sleep", "nap": "a brief daytime sleep", "sleeping": "resting with your eyes closed", "small change": "coins of low value", "coins": "metal money", "trivial": "of little importance", "insignificant": "too small to matter much", "music": "sounds arranged in a rhythm or tune", "annoying": "irritating", "banging on": "hitting repeatedly or talking too long", "pan": "a cooking container", "schwa": "the unstressed vowel in the first syllable of about", "piece of cake": "something very easy", "cup of tea": "something you enjoy", "promises": "commitments to do something", "resolutions": "firm decisions to change", "february": "the second month", "year": "twelve months", "short-term memory": "the ability to hold information briefly", "mind": "the part of you that thinks", "information": "facts or details", "deteriorating": "getting worse", "bed": "a place to sleep", "read": "understand written words", "time": "what a clock measures", "relax": "rest and become calm", "star": "a way to structure an interview answer using situation, task, action and result", "situation": "the circumstances", "task": "a piece of work", "action": "what you did", "result": "the outcome", "challenging": "difficult in a way that tests you", "responsible for": "in charge of", "spent": "used time or money", "i have to": "expresses a duty", "tennis": "a racket sport", "wednesdays": "the days after Tuesdays", "sofa": "a long soft seat", "work": "an activity or a job", "evenings": "the later parts of the day", "call to action": "a request to take a specific step", "another time": "on a different occasion", "how about": "introduces a suggestion", "tired": "needing rest", "shopping": "buying goods", "feel like": "want to do something", "will": "marks a prediction or future decision", "client": "a person who uses a service", "tomorrow": "the day after today", "team": "a group working together", "offer": "suggest something you can give or do", "hometown": "the place where you grew up", "answer": "a reply", "fluently": "smoothly and easily", "peel": "remove the outer layer", "skin": "the outer layer", "bananas": "long yellow fruits", "chop": "cut into small pieces", "cut": "divide with a sharp edge", "immediate family": "your closest relatives", "extended family": "relatives beyond your immediate family", "cousins": "children of your aunts or uncles", "parents": "the people who raise you as their child", "conversation": "a talk between people", "recommendations": "suggestions based on experience", "ask": "request information", "travelling": "going from place to place", "have you ever": "asks about a past experience", "never": "at no time", "been to": "visited", "skydiving": "jumping from a plane with a parachute", "started": "began", "chopped": "cut into pieces", "vegetables": "plants grown for food", "process": "a series of steps", "continuous": "continuing over time", "if i": "introduces a condition about yourself", "if you": "introduces a condition about the listener", "would": "marks an imagined result or polite request", "sooner": "earlier", "president": "the head of a country or organisation", "holiday": "time away from work or school", "beach": "land beside the sea", "activities": "things people do", "prefer": "like one thing more than another", "vacation": "a holiday", "to go": "to take away", "for here": "to eat or drink on the premises", "latte": "coffee with steamed milk", "large": "big", "customer": "a person who buys goods or services", "topic sentence": "a sentence introducing the main point of a paragraph", "body paragraph": "a paragraph developing one point", "example": "a specific case that illustrates an idea", "main idea": "the most important point", "apartment": "a home within a larger building", "roommate": "someone who shares your home", "friend": "a person you know and like", "pen": "a writing tool using ink", "book": "pages bound together", "bag": "a container for carrying things", "i have": "expresses possession", "living room": "a room for relaxing", "bedroom": "a room for sleeping", "bathroom": "a room for washing", "what are you doing": "asks about a current activity", "are you recording": "asks if sound or video is being captured", "are you busy": "asks whether you have time", "sorry": "expresses regret", "cold": "low in temperature", "windy": "with a lot of moving air", "warm": "pleasantly hot", "sunny": "with bright sunlight", "forecast": "a prediction of the weather", "coffee shop": "a café", "near": "close to", "department store": "a large shop with different sections", "aunt": "a sibling of a parent or the spouse of an uncle or aunt", "sister": "a female sibling", "gardening": "growing and caring for plants", "today": "the current day", "listening": "paying attention to sound", "watching": "looking at something for a time", "formal": "suitable for an official occasion", "suit jacket": "the top part of a suit", "match": "go well together", "outfit": "clothes worn together", "curly hair": "hair that forms curls", "straight hair": "hair without curls", "wearing": "having clothes on", "want": "wish to have", "letters": "symbols in the alphabet", "sound": "something you hear", "listen": "pay attention to sound", "words": "units of language", "starbucks": "a coffee shop chain", "reduction": "a shorter or weaker spoken form", "going to": "expresses a future plan", "hey": "an informal greeting", "tongue": "the part of the mouth used to shape sounds", "air": "what we breathe", "stop": "end an action or block airflow", "weather": "conditions outside", "th": "the letters for the sounds in think and this", "stress": "emphasis on a syllable or word", "verb": "a word describing an action or state", "see": "notice with your eyes", "volume": "how loud a sound is", "length": "how long something lasts", "home": "where you live", "pitch": "how high or low a sound is", "sentence": "words expressing a complete thought", "better": "of higher quality", "roof": "the top covering of a building", "flap": "a quick tap of the tongue", "contact": "communication or touch", "office": "a place for desk work", "space": "room available", "month": "one of twelve parts of a year", "working": "doing a job", "gym": "a place to exercise", "gymnasium": "a hall for exercise", "hotel": "a place where guests pay to stay", "floor": "a level of a building", "lounge": "a room for waiting or relaxing", "mailroom": "a room where letters are sorted", "no": "a negative answer", "well": "a pause before replying", "change": "make something different", "coffee": "a drink made from roasted beans", "receipt": "proof of payment", "go that way": "move in that direction", "is that": "asks for confirmation", "would like": "want, said politely"}
function defineWord(w){
 let advanced=extraLessons.find(x=>x[0]===w);if(advanced)return advanced[1];let i=syllabus.findIndex(u=>u.key===w);return i>=0?translations[i]:dictionary[w.toLowerCase()]||''
}
function myWords(){
 let a=state.words||[]
 return `<div class="paper stack"><h2>${('My words')} • ${a.length}</h2>${a.length?a.map((w,i)=>`<div class="panel"><div class="row between"><bdi>${e(w)}</bdi>${btn(icon('L')+('Listen'),'speak(state.words['+i+'])','chip')}</div><details><summary>${('Check the meaning')}</summary><p>${defineWord(w)}</p><input aria-label="Note" dir="auto" placeholder="${('My example or meaning')}" maxlength="250" value="${e(state.wordNotes?.[i]||'')}" oninput="(state.wordNotes??={})[${i}]=this.value;save()"></details></div>`).join(''):('Save an expression from a video or lesson.')}${reviewDeck()}</div>`
}
let videoNo=0,videoStart=0,videoTask=-1,markedAt=0,yt=null,videoTimer,scriptReady=false
function playLesson(i,j=-1){
 videoNo=i;let a=library[i].units;videoTask=j<0?(a.length?0:-1):j
 let stamp=a[videoTask]?.time||'-';videoStart=stamp==='-'?0:stamp.split(':').reduce((s,n)=>s*60+Number(n),0);markedAt=videoStart;go('videoPage')
}
function suggestionCard(i,related=false){
 let r=library[i]
 return `<section class="panel stack"><small>${related?('Related video'):('For your interests')} · ${r.channel}</small><h3 dir="auto">${e(r.title)}</h3><div class="row">${btn(icon('play')+('Watch & practise'),'playLesson('+i+')','primary')}${btn(('More choices'),"go('picks')",'chip')}</div></section>`
}
function picks(){return '<div class="paper stack">'+btn(('Edit interests'),"go('setup')")+suggestions().map(suggestionCard).join('')+'</div>'}
function mountVideo(){
 if(page!=='videoPage'||!window.YT?.Player)return
 yt=new YT.Player('ytBox',{videoId:library[videoNo].id,playerVars:{start:videoStart,cc_load_policy:1,playsinline:1,origin:location.origin},events:{onReady:()=>{
 if(page!=='videoPage')return
 clearInterval(videoTimer);videoTimer=setInterval(()=>{
 if(page!=='videoPage'||!yt?.getCurrentTime)return
 if(yt.getCurrentTime()>=videoStart+40&&!$('#watchPrompt').open&&!$('#watchPrompt').dataset.shown){$('#watchPrompt').dataset.shown='1';yt.pauseVideo();$('#watchPrompt').open=true}
 },750)
 },onError:()=>{if(page==='videoPage')$('#ytTip').textContent=('Open the source below to watch this video.')}}})
}
function startPlayer(){
 if(page!=='videoPage')return
 if(window.YT?.Player)return mountVideo()
 window.onYouTubeIframeAPIReady=mountVideo
 if(!document.querySelector('#ytLoader')){let el=document.createElement('script');el.id='ytLoader';el.src='https://www.youtube.com/iframe_api';document.head.append(el)}
}
function videoPage(){
 let r=library[videoNo],u=r.units[videoTask]
 return `<section class="paper panel stack"><div class="row between">${btn(('Library'),"go('catalog')",'chip')}<small>${r.channel}</small></div><h2 dir="auto">${e(r.title)}</h2><div class="screen"><div id="ytBox"></div></div><small id="ytTip">${('Captions depend on the publisher. If embedding is blocked use YouTube.')}</small>
 <div class="row"><a class="chip" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${r.id}&t=${videoStart}s">YouTube ↗</a>${btn(('Mark start'),"if(yt?.getCurrentTime){markedAt=yt.getCurrentTime();$('#stamp').textContent=Math.floor(markedAt)+'s'}",'chip')}<span id="stamp">${videoStart}s</span>${btn(('Replay'),"if(yt?.seekTo){yt.seekTo(markedAt,true);yt.playVideo()}",'chip')}</div>
 <details id="watchPrompt"><summary>${('Pause and respond')}</summary><p>${u?(u.prompt):('Summarise the main idea in one sentence and note one useful phrase.')}</p>${draft('film'+videoNo)}${u?'<details><summary>'+('Self-check')+'</summary><p>'+e(u.criteria)+'</p></details>':''}</details>
 <div class="row">${(u?.terms||[]).map((w,j)=>btn(e(w),'chooseTerm('+j+')','chip')).join('')}</div><div id="termBox"></div>
 ${r.units.map((x,j)=>btn(label(x)+' · '+(x.time==='-'?('Full video'):x.time),'playLesson('+videoNo+','+j+')','chip')).join('')}
 ${btn(('Shadowing studio'),"go('shadow')")}</section>`
}
function chooseTerm(j){
 let w=library[videoNo].units[videoTask].terms[j]
 $('#termBox').innerHTML='<div class="bubble">'+e(w)+' • '+(defineWord(w)||('Add your own meaning in My Words'))+' '+btn(('Save'),'saveWord(library[videoNo].units[videoTask].terms['+j+'])','chip')+'</div>'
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
 let [j,lines]=cues[shadowNo];return `<div class="paper panel stack"><h2>${('Listen and repeat')}</h2><small>VOA Learning English • ${('Approximate audio timings')}</small><div class="row">${cues.map(([i],n)=>btn(clipName(i),'shadowNo='+n+';stopCue=Infinity;go(\'shadow\')',shadowNo===n?'primary':'chip')).join('')}</div>
 <audio controls id="original" src="${clips[j].file}" ontimeupdate="cueTick(this)"></audio>
 ${lines.map(([a,b,line,w],i)=>`<section class="line" id="cue${i}">${btn(icon('play')+line,'cuePlay('+i+')','chip')}<span>${defineWord(w)}</span>${btn('+ '+w,'saveWord(cues[shadowNo][1]['+i+'][3])','chip')}</section>`).join('')}
 <button id="record" onclick="record()">${('Record your version')}</button><div id="sound"></div><a href="${clips[j].source}" target="_blank" rel="noopener">VOA ↗</a></div>`
}
function navBar(){
 let section=['progress','report','account'].includes(page)?4:page==='myWords'?3:['practiceHub','ear','listening','practice','coach','challengeList','transfer','mistakes','shadow','repair','reviewDeck'].includes(page)?2:['home','session','setup','urgent'].includes(page)?0:1
 return [['home','map','Home',''],['learn','R','Learn',''],['practiceHub','play','Practice',''],['myWords','W','Words',''],['progress','chart','Progress','']].map(([p,k,a,b],i)=>btn(icon(k)+(a),"go('"+p+"')",section===i?'on':'')).join('')
}
function returnTools(){
 let d=todayPlan(),a=[]
 if(d&&d.step<5&&!['home','session'].includes(page))a.push(btn(('Resume today'),"go('session')",'chip'))
 if(page==='mission'&&state.urgent)a.push(btn(('My quick plan'),"go('urgent')",'chip'))
 if(['courseLesson','practice','ear','repair','transfer'].includes(page)&&state.errmap)a.push(btn(('My mistakes'),"go('mistakes')",'chip'))
 return a.length?'<div class="row quick">'+a.join('')+'</div>':''
}
function menuLinks(a){return '<div class="grid">'+a.map(([p,en,ar,k])=>btn(icon(k||'arrow')+'<span class="grow">'+(en)+'</span>',"go('"+p+"')",'lesson')).join('')+'</div>'}
function learn(){return '<h2>'+('Learn')+'</h2>'+menuLinks([['picks','My interests','','play'],['catalog','Video library','','play'],['mapview','Skill map','','map'],['search','Find a travel activity','','search'],['travel','Travel paths',''],['setup','My preferences','']])+courseCard()+entryCard()}
function practiceHub(){return '<h2>'+('Practice')+'</h2>'+menuLinks([['mistakes','Fix my mistakes',''],['urgent','English in a hurry',''],['listening','Listening lab','','L'],['shadow','Listen and repeat','','L'],['challengeList','Real-life challenges','','S'],['coach','Speaking & writing','','W'],['reviewDeck','Phrase review','','R']])}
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
 return '<section class="panel paper stack" dir="ltr"><h2>'+a[0]+'</h2>'+[1,2,3].map(i=>{let k=(i+repairId)%3+1;return btn(a[k],'repairScore('+k+')')}).join('')+(repairAnswer?'<p>'+a[1]+' • '+a[4]+'</p>'+btn(('Back to mistakes'),"go('mistakes')"):'')+'</section>'
}
function repairScore(k){if(repairAnswer)return;repairAnswer=k;logCheck('drill',repairId,k===1);save();render()}
function mistakes(){
 let a=openErrors(),n=Object.values(state.errmap||{}).filter(x=>x.fixed).length
 return '<section class="paper stack"><h2>'+('Fix my mistakes')+' • '+a.length+'</h2><p>'+('Resolved')+' '+n+' · '+('Listening requires a correct answer at normal speed without hints.')+'</p>'+(a.length?a.map((x,i)=>'<div class="panel"><small>'+x.date+' • '+('Misses')+' '+x.count+'</small><h3 dir="auto">'+e(errorTitle(x))+'</h3>'+btn(('Try again'),'fixErr('+i+')','primary')+'</div>').join(''):btn(('Try a new situation'),"go('challengeList')"))+'</section>'
}
const scenarios=[
 [/interview/i,'Interview','','D33 D34 D44 D39',13],
 [/airport|flight|travel/i,'Airport','','P1 P2 P3 P5 R3',6],
 [/hotel/i,'Hotel','','H1 H2 H3 H4 H5',12],
 [/meeting|work/i,'Meeting','','D15 D16 D17 D37',9],
 [/ielts|exam/i,'Exam speaking','','D40 D44 D46 D49',15]]
function quickPlan(k){
 let s=$('#situation').value.trim(),days=+$('#deadline').value
 if(k==null)k=scenarios.findIndex(a=>a[0].test(s))
 if(k<0){$('#quickError').textContent=('Choose the closest topic below');return}
 if(/tomorrow/i.test(s))days=1
 else if(/week/i.test(s))days=7
 else if(/3/i.test(s))days=3
 state.urgent={k,days,date:dayKey(),done:{}};go('urgent')
}
function urgent(){
 let p=pref(),u=state.urgent,days=u?.days||Math.max(1,Math.min(7,Math.round((Date.parse(p.until)-Date.parse(dayKey()))/86400000)||1))
 let html='<section class="paper stack"><h2>'+('English in a hurry')+'</h2><input id="situation" dir="auto" aria-label="Situation" placeholder="'+('I have an interview tomorrow')+'">'+field(('Days available'),'deadline',Array.from({length:7},(_,i)=>[i+1,i+1]),days)+btn(('Make a quick plan'),'quickPlan()','primary')+'<div role="alert" id="quickError"></div><div class="row">'+scenarios.map((a,i)=>btn((a[1]),'quickPlan('+i+')','chip')).join('')+'</div>'
 if(u){
 let [,en,ar,ids,i]=scenarios[u.k],a=ids.split(' '),n=Math.min(a.length,Math.max(1,Math.floor(p.time/10))),total=u.days*n
 html+='<h3>'+(en)+' • '+p.time+(' min/day')+'</h3>'+bar(Object.values(u.done).filter(Boolean).length,total)
 for(let d=0;d<u.days;d++){
 html+='<section class="panel stack"><b>'+('Day ')+(d+1)+' • '+new Date(Date.parse(u.date)+d*86400000).toISOString().slice(0,10)+'</b>'
 for(let j=0;j<n;j++){let k=d*n+j;html+=taskButton(by(a[k%a.length]))+'<label><input type="checkbox" '+(u.done[k]?'checked':'')+' onchange="state.urgent.done['+k+']=this.checked;if(this.checked)markActivity();save();render()"> '+(k>=a.length?('Repeated from memory'):('I practised'))+'</label>'}
 html+='</section>'
 }
 html+=btn(('Final challenge'),'retest('+i+')')
 }
 return html+'</section>'
}
let monthOffset=0
function insights(){
 let keys=Object.keys(state.active||{}).sort(),best=0,n=0,prev=-1
 for(let k of keys){let now=Date.parse(k);n=now-prev===86400000?n+1:1;prev=now;best=Math.max(best,n)}
 let dt=new Date();dt.setDate(1);dt.setMonth(dt.getMonth()+monthOffset)
 let month=dt.toLocaleDateString(('en'),{month:'long',year:'numeric'}),days=[],count=0
 while(dt.getDate()===days.length+1){
 let k=[dt.getFullYear(),String(dt.getMonth()+1).padStart(2,'0'),String(dt.getDate()).padStart(2,'0')].join('-'),ok=state.active?.[k]
 if(ok)count++
 days.push('<span class="'+(ok?'live':'')+'">'+dt.getDate()+(ok?' ✓':'')+'</span>');dt.setDate(dt.getDate()+1)
 }
 let week=Array.from({length:7},(_,i)=>dayKey(-i)).filter(k=>state.active?.[k]).length,g=state.weekGoal||4,completed=Object.keys(state.log||{}).length
 let results=Object.entries(state.proofs||{}).filter(([,a])=>a.pass).sort((a,b)=>b[1].date.localeCompare(a[1].date))
 let evidence=results.map(([i,a])=>'<section><small>'+a.date+' • '+(a.first?('First try'):('After retry'))+'</small><h3 dir="ltr">'+challengesPlus[i][1]+'</h3><p dir="ltr">'+challengesPlus[i][2]+'</p>'+btn(('Retest'),'retest('+i+')','chip')+'</section>').join('')
 let work=syllabus.filter(u=>courseData(u.i).done).map(u=>'<details><summary>'+courseTitle(u)+' • '+(courseData(u.i).doneAt||'')+'</summary><p dir="ltr">'+e(courseData(u.i).draft||'')+'</p>'+btn(('Try the challenge'),'retest('+u.i+')')+'</details>').join('')
 return '<h2>'+('My activity')+'</h2><div class="dash"><section class="panel stack"><h3>'+('Streak')+' '+streak()+' • '+('Best')+' '+best+'</h3>'+('Last 7 days')+' '+week+' / '+g+bar(Math.min(week,g),g)+'<label>'+('Goal in days')+' <select onchange="state.weekGoal=+this.value;save();render()">'+options([1,2,3,4,5,6,7].map(i=>[i,i]),g)+'</select></label><b>'+('Sessions completed')+' '+completed+'</b>'+(completed?('✓ First session'):'')+(week>=g?(' ✓ Goal met'):'')+(best>=7?(' ✓ Seven in a row'):'')+'</section><section class="panel"><div class="row between">'+btn(('Earlier'),'monthOffset--;render()','chip')+month+(monthOffset?btn(('Later'),'monthOffset++;render()','chip'):'')+'</div><div class="dates">'+days.join('')+'</div>'+count+(' active days')+'</section></div><section class="panel stack"><h2>'+('What can I do now?')+'</h2><b>'+('I chose an appropriate response')+'</b>'+evidence+btn(('Check another situation'),"go('challengeList')")+(work?'<b>'+('My self-reviewed tasks')+'</b>'+work:'')+'</section>'
}
const extraLessons=[
 ['may have','possibly happened','The change may have improved attendance.','Use may have with a past participle to express uncertainty about a past event.'],
 ['Could we revisit','could we discuss again','Could we revisit the shipping costs?','Name the point you would like to discuss again.'],
 ['whereas','in contrast','Members praised the service whereas former members reported delays.','Compare two groups and identify the source of each view.'],
 ['has yet to','has still not happened','Recruitment has yet to start.','Use yet to emphasise a delay.'],
 ['despite','even with','Despite the praise the process excluded several groups.','Follow despite with a noun or an -ing form.'],
 ['does not establish','does not prove','This sample does not establish a trend.','Explain what the evidence allows you to conclude.'],
 ['Granted','I accept this point','Granted the figures are old. They still provide useful context.','Acknowledge a point before questioning the conclusion.'],
 ['might benefit from','could improve with','The draft might benefit from another review.','Suggest a change politely and explain its benefit.']]
function advancedLesson(i){
 let [key,meaning,model,note]=extraLessons[i-16],q=challengesPlus[i]
 return '<section class="stack"><h3>'+q[1]+'</h3><p dir="ltr" class="bubble">'+model+'</p><details><summary>How to use it</summary>'+note+'</details><p dir="ltr">'+q[7]+'</p>'+btn('+ '+key,'saveWord(extraLessons['+(i-16)+'][0])')+'</section>'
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