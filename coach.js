let coachMode=0,scenario=0,dialogue=[],micSession,practiceText='',writingFeedback='',pendingCoach=false,coachDraft='',lastWriting='',heardLine=''
const scenes=[
 ['Hotel','','Welcome! How can I help you?','Ask for a quiet room and agree on a price.','What dates would you like?','We have a quiet room for $80 a night. Does that work for you?','Would you like breakfast as well?','Please confirm your booking details.'],
 ['Interview','','Tell me about your most recent project.','Give one example of a challenge and its outcome.','What was your role?','Which part was most difficult?','How did you solve it?','What would you do differently next time?'],
 ['Study','','What would you like to improve this month?','Agree on a realistic learning goal.','Why does that matter to you?','How much time can you spend each day?','What might stop you?','How will you check your progress?'],
 ['Café','','What can I get you today?','Order a drink and change one detail.','What size would you like?','Would you prefer that hot or cold?','Would you like anything else?','Can you confirm your full order?']
]
const repairs=[
 [/\bi am agree\b/gi,'I agree','Agree is a verb',''],
 [/\b(he|she|it) go\b/gi,'$1 goes','Third-person singular',''],
 [/\b(did not|didn’t|didn\x27t) went\b/gi,'$1 go','Use the base form after did',''],
 [/\bmake my homework\b/gi,'do my homework','Use do with homework',''],
 [/\bmore better\b/gi,'better','One comparative is enough',''],
 [/\bdepend of\b/gi,'depend on','Use on with depend',''],
 [/\bdiscuss about\b/gi,'discuss','Use a direct object after discuss',''],
 [/\b(an advice|advices)\b/gi,'advice','Advice is uncountable',''],
 [/\bi\b/g,'I','Capitalise the pronoun I',''],
 [/\bcan able to\b/gi,'can','Use can or be able to','']
]
function inspectEnglish(v){
 let notes=[],out=v.trim()
 for(let [re,to,en,ar] of repairs){
 let before=out;out=out.replace(re,to)
 if(before!==out)notes.push((en))
 }
 if(!/[.!?]$/.test(out))notes.push(('Check the final punctuation'))
 if(wordCount(out)<10)notes.push(('Add a reason or a concrete detail'))
 return {out,notes}
}
async function browserTutor(text,mode){
 if(!window.LanguageModel)return ''
 let model
 try{
 if(await LanguageModel.availability()!=='available')return ''
 model=await LanguageModel.create()
 return await model.prompt((mode===0?'Continue this English dialogue in character. Reply to the last learner message, recast one mistake if relevant, and ask one follow-up question. Under 45 words.':'Coach the learner on this English text. Explain one or two genuine problems with meaning, grammar or organisation, show a possible improvement and request a rewrite. No level or score. Under 130 words.')+'\n'+text)
 }catch{return ''}finally{model?.destroy?.()}
}
function speechMatch(target,heard){
 let words=s=>s.toLowerCase().replace(/[^a-z0-9’' ]/g,' ').replace(/[’']/g,'').split(/\s+/).filter(Boolean),a=words(target),b=words(heard)
 let dp=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0))
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)dp[i][j]=a[i-1]===b[j-1]?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1])
 let missed=[],i=a.length,j=b.length
 while(i){if(j&&a[i-1]===b[j-1]){i--;j--}else if(j&&dp[i][j-1]>dp[i-1][j])j--;else missed.unshift(a[--i])}
 return {matched:a.length-missed.length,total:a.length,missed}
}
function startSpeech(){
 let R=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!R||micSession)return
 let m=micSession=new R();m.lang='en-US';m.interimResults=false
 const hint=$('#micNote');hint.textContent=('Listening…')
 m.onresult=ev=>{if(m!==micSession)return;let v=ev.results[0][0].transcript;micSession=null;if(coachMode===2)heardLine=v;else coachDraft=v;render()}
 m.onerror=()=>{hint.textContent=('Could not recognise speech. Check microphone permission or use recording.')}
 m.onend=()=>{if(m===micSession){micSession=null;if(hint.textContent===('Listening…'))hint.textContent=('Try again')}}
 try{m.start()}catch{micSession=null;hint.textContent=('Unavailable')}
}
function cancelSpeech(){let r=micSession;micSession=null;r?.abort()}
function micTools(){
 return (window.SpeechRecognition||window.webkitSpeechRecognition)?`<small>${('Your browser may send audio to its speech service. Use only if you agree.')}</small><div>${btn(('Speak now'),'startSpeech()')} <span id="micNote" role="status"></span></div>`:'<p>'+('Speech recognition unavailable here. Use typing or record and compare.')+'</p>'
}
async function askCoach(){
 let mode=coachMode,v=(mode?practiceText:coachDraft).trim(),token=seq
 if(!v||pendingCoach)return
 pendingCoach=true;$('#coachWait').textContent=('Checking…')
 let sc=scenes[scenario],input=mode?v:sc[3]+'\nPartner: '+sc[2]+'\n'+dialogue.slice(-4).map(x=>'Learner: '+x.v+'\nPartner: '+x.reply).join('\n')+'\nLearner: '+v
 let answer=await browserTutor(input,mode)
 if(token!==seq)return
 pendingCoach=false
 if(mode){trackWriting(v);lastWriting=v;writingFeedback=answer}
 else{dialogue.push({v,reply:answer||sc[4+dialogue.length%4],ai:!!answer});coachDraft=''}
 render()
}
function coach(){
 let sc=scenes[scenario],sample=syllabus[state.voiceIndex||0].model,match=speechMatch(sample,heardLine)
 let reply=dialogue.at(-1),review=inspectEnglish(lastWriting)
 return `<div class="paper stack"><div class="row between"><h2>${('Practice studio')}</h2>${btn(('Back'),"go('home')")}</div>
 <div class="row">${[('Conversation'),('Writing'),('Pronunciation')].map((s,i)=>btn(s,'coachMode='+i+';go(\'coach\')',coachMode===i?'primary':'chip')).join('')}</div>
 <section class="panel stack"><small>${('Uses an installed browser model when available. Otherwise guided practice and basic rules. No paid API.')}</small>
 ${coachMode===0?`<select aria-label="Scene" onchange="scenario=+this.value;dialogue=[];coachDraft='';go('coach')">${options(scenes.map((s,i)=>[i,(s[0])]),scenario)}</select><p dir="ltr">${sc[3]}</p><div class="bubble" dir="ltr">${sc[2]}</div>
 ${dialogue.slice(-4).map(x=>'<p dir="ltr">You • '+e(x.v)+'</p><div class="bubble" dir="ltr">'+e(x.reply)+'</div><small>'+(x.ai?('On-device AI'):('Guided dialogue'))+'</small>').join('')}
 ${btn(('Listen'),"speak(dialogue.at(-1)?.reply||scenes[scenario][2])",'chip')}
 ${!reply?.ai&&dialogue.length>=4?'<p>'+('Review your replies against the task then try again.')+'</p>':`<textarea dir="ltr" rows="3" maxlength="600" aria-label="Reply" oninput="coachDraft=this.value">${e(coachDraft)}</textarea>${micTools()}${btn(('Send'),'askCoach()','cta')}`}
 ${btn(('New conversation'),"dialogue=[];coachDraft='';go('coach')",'chip')}`:coachMode===1?`
 <p>${('Write freely or revise your diagnostic email. No text leaves this coach for a paid service.')}</p>
 <textarea rows="7" dir="ltr" maxlength="2000" aria-label="Writing" oninput="practiceText=this.value">${e(practiceText)}</textarea>
 ${currentTest()?.written?btn(('Load my email'),"practiceText=currentTest().written;render()",'chip'):''}
 ${btn(('Check my draft'),'askCoach()','cta')}
 ${lastWriting?`<div class="bubble"><strong>${writingFeedback?('On-device AI'):('Limited rule check')}</strong><p dir="ltr" style="white-space:pre-wrap">${e(writingFeedback)}</p>${review.notes.map(x=>'<p>'+x+'</p>').join('')}${review.out!==lastWriting?'<p dir="ltr">'+e(review.out)+'</p>':''}${!writingFeedback&&!review.notes.length?('No match in the limited rules. This does not verify accuracy.'):''}<details><summary>${('Original')}</summary><p dir="ltr">${e(lastWriting)}</p></details></div>`:''}`:`
 <select aria-label="Phrase" onchange="state.voiceIndex=+this.value;heardLine='';go('coach')">${options(syllabus.map((u,i)=>[i,levels[u.level]+' · '+courseTitle(u)]),state.voiceIndex||0)}</select><h3 dir="ltr">${sample}</h3>
 ${btn(('Listen slowly'),'speak(syllabus[state.voiceIndex||0].model,.8)')}${micTools()}
 ${heardLine?`<div class="bubble"><p dir="ltr">${e(heardLine)}</p>${('Words recognised in order')} ${match.matched} / ${match.total}<p dir="ltr">${match.missed.length?'Try again • '+e(match.missed.join(' · ')):''}</p></div>`:''}
 <p>${('Recognition is affected by noise and accent. It does not score pronunciation.')}</p><button id="record" onclick="record()">${('Record for comparison')}</button><div id="sound"></div>`}
 <span role="status" id="coachWait"></span></section></div>`
}
