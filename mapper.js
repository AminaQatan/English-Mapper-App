const mapperDialog=document.querySelector('#mapperDialog')
let installEvent
window.addEventListener('beforeinstallprompt',ev=>{ev.preventDefault();installEvent=ev})
window.addEventListener('appinstalled',()=>{installEvent=null;mapperDialog.close();document.body.classList.add('installedMapper')})
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)document.body.classList.add('installedMapper')
function mapperShow(html){
 mapperDialog.innerHTML='<button class="closeMapper chip" onclick="mapperDialog.close()">Close</button>'+html
 if(!mapperDialog.open)mapperDialog.showModal()
 mapperDialog.scrollTop=0
}
async function mapperInstall(){
 if(installEvent){let ev=installEvent;installEvent=null;await ev.prompt();return}
 mapperShow(`<h2>Install English Mapper App</h2><p>Open the published app in your browser.</p><p><b>Android</b> · In Chrome, open the menu and choose Install app or Add to Home screen.</p><p><b>iPhone or iPad</b> · In Safari, tap Share, then Add to Home Screen. Enable Open as Web App if shown.</p><p><b>Laptop or desktop</b> · In Chrome or Edge, look for Install in the address bar or browser menu. On supported Macs, use Safari’s File menu and Add to Dock.</p><p>Install options vary by browser. You can also bookmark this page. Progress is stored in this browser on this device.</p>`)
}
function askMapper(){
 const n=openErrors().length
 mapperShow(`<div class="guideIntro"><img src="student-192.png" alt=""><h2>Hi, I’m Sami!</h2></div><p>${n?'You have '+n+' practice items to revisit. Let’s start with one.':'Try a short listening challenge. Listen once without looking at the text, then repeat the sentence aloud.'}</p><div class="row"><button class="primary" onclick="mapperDialog.close();go('${n?'mistakes':'listening'}')">${n?'Review mistakes':'Try listening'}</button><button onclick="mapperReport()">My report</button></div>`)
}
function mapperReport(){
 const logs=Object.entries(state.log||{}).sort(([a],[b])=>b.localeCompare(a)),days=logs.length,first=logs.filter(([,d])=>d.correct).length
 const wordsSaved=new Set(state.words||[]).size,done=completedUnits(),[played,firstClear,clear]=counts(),errors=openErrors().length
 const answers=Object.values(state.answers||{}).flat(),date=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})
 const ratio=(a,b)=>b?a+' / '+b+' ('+Math.round(100*a/b)+'%)':'No attempts'
 const rows=[['Daily sessions completed',days],['Daily exit checks correct on first try',ratio(first,days)],['Core units completed',done+' / '+syllabus.length],['Listening clips attempted',played+' / '+clips.length],['Clips correct without help on latest attempt',ratio(clear,played)],['Travel choices correct, including retries',ratio(answers.filter(Boolean).length,answers.length)],['Words saved',wordsSaved],['Practice items to revisit',errors]]
 let advice=errors?'Open Practice and choose Fix my mistakes. Retry one missed question and explain the answer aloud.':played>clear?'Replay a listening clip at normal speed without a hint.':!days?'Start a daily session and complete all five steps.':wordsSaved?'Choose two saved expressions and use them in a short conversation.':'Save two new phrases from your next lesson and use each in a sentence.'
 mapperShow(`<article id="mapperSheet"><small>ENGLISH MAPPER APP &nbsp; • &nbsp; ${date}</small><h2>Student progress report</h2><label>Student name <input id="mapperName" maxlength="80" placeholder="Enter your name" autocomplete="off"></label><p>All recorded activity in this profile</p><table>${rows.map(([k,v])=>'<tr><th>'+k+'</th><td>'+v+'</td></tr>').join('')}</table>${days?'<h3>Latest session · '+e(logs[0][0])+'</h3><p>'+e(challengesPlus[logs[0][1].target]?.[1]||'Daily practice')+' · '+(logs[0][1].correct?'Correct on the first try':'Correct after review')+'</p>':''}<h3>Next step</h3><p>${advice}</p><small>Practice results include self-reported completion. Speaking and writing are not formally graded.</small></article><div class="row mapperActions"><button class="primary" onclick="window.print()">Print / Save PDF</button><button onclick="mapperDownload()">Download report</button></div>`)
}
function mapperDownload(){
 let sheet=document.querySelector('#mapperSheet').cloneNode(true)
 sheet.querySelector('label').textContent='Student · '+(document.querySelector('#mapperName').value.trim()||'Learner')
 let html='<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>English Mapper App | Student progress</title><style>body{max-width:680px;margin:5% auto;padding:20px;font:16px/1.5 system-ui;color:#172e3d}h2,h3,small{color:#087665}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #ccc;padding:9px;text-align:left}td{text-align:right}</style><body>'+sheet.outerHTML+'</body></html>'
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download='English-Mapper-Report-'+dayKey()+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{document.querySelector('#mapperOffline').textContent='Offline storage unavailable'})
