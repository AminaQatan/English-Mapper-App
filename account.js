const hostedMode=false
let me=null,storeKey=null,activeSync=false,syncMode='local',pushing=false,dirty=false,pushTimer,legacy=false
const syncLabel=()=>({local:('On this browser'),saved:('Synced'),busy:('Saving'),offline:('Sync unavailable'),conflict:('Another device has changes')})[syncMode]
function setSync(mode){syncMode=mode;let el=$('#syncStatus');if(el)el.textContent=syncLabel()}
function cacheProgress(){
 if(!storeKey)return
 try{localStorage.setItem(storeKey,JSON.stringify({state,activeSync,dirty,revision:me.revision}));local=true}catch{local=false}
}
function save(){
 if(!hostedMode){try{localStorage.setItem('emap3',JSON.stringify(state))}catch{local=false}return}
 if(!me)return
 if(activeSync){
 dirty=true
 if(syncMode!=='conflict'){clearTimeout(pushTimer);setSync('busy');pushTimer=setTimeout(pushProgress,850)}
 }
 cacheProgress()
}
async function pushProgress(){
 if(!activeSync||pushing||!dirty||syncMode==='conflict')return
 pushing=true
 let data=JSON.stringify(state)
 try{
 let r=await fetch('/api/progress',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"revision":'+me.revision+',"state":'+data+'}',keepalive:data.length<15000})
 if(r.status===409){setSync('conflict');return}
 if(!r.ok)throw Error()
 me.revision=(await r.json()).revision;dirty=JSON.stringify(state)!==data
 setSync(dirty?'busy':'saved');if(dirty)setTimeout(pushProgress,50)
 }catch{setSync('offline')}finally{pushing=false;cacheProgress()}
}
async function pullProgress(){
 if(!me||pushing)return
 try{
 let before=JSON.stringify(state),r=await fetch('/api/progress')
 if(!r.ok)throw Error()
 let x=await r.json()
 if(!x.state||before!==JSON.stringify(state)){setSync('conflict');return}
 state=x.state;activeSync=true;dirty=false;me.revision=x.revision;setSync('saved');cacheProgress();page='home';render()
 }catch{setSync('offline')}
}
async function bootAccount(){
 if(!hostedMode){try{Object.assign(state,JSON.parse(localStorage.getItem('emap3')||'{}'))}catch{local=false}initStudio();render();return}
 try{
 let response=await fetch('/api/me')
 if(!response.ok)throw Error()
 me=await response.json();storeKey='englishmap:'+me.key
 let c
 try{c=JSON.parse(localStorage.getItem(storeKey)||'null');legacy=!!localStorage.getItem('emap3')}catch{local=false}
 if(c){
 state=c.state;activeSync=c.activeSync;dirty=c.dirty
 if(activeSync&&me.revision!==c.revision){
 if(dirty){setSync('conflict')}else await pullProgress()
 }else if(activeSync){setSync(dirty?'busy':'saved');if(dirty)pushProgress()}
 }else if(me.revision)await pullProgress()
 else if(legacy){state={...state,...JSON.parse(localStorage.getItem('emap3'))};cacheProgress()}
 }catch{setSync('offline');local=false}
 initStudio();render()
}
function account(){
 if(!hostedMode)return '<section class="panel"><h2>'+('Device storage')+'</h2>'+('This standalone edition stores progress in this browser only.')+'</section>'
 return `<section class="panel paper stack"><h2>${('My account')}</h2><p>${me?'ChatGPT • '+me.key.slice(0,8):('Could not load account')}</p><p>${('Sync saves your plan, answers, writing and notes with this account. Audio recordings and coach chats are excluded.')}</p>
 ${!me?btn(('Reload'),'location.reload()'):!activeSync&&!me.revision?btn(('Enable sync'),"activeSync=true;render();save();pushProgress()",'cta'):''}
 ${me&&me.revision?'<details><summary>'+('Restore account copy')+'</summary><p>'+('Replaces this device’s unsynced progress')+'</p>'+btn(('Restore'),'pullProgress()')+'</details>':''}
 ${activeSync?btn(('Pause on this device'),"if(!pushing){activeSync=false;dirty=false;setSync('local');cacheProgress();render()}"):''}
 ${syncMode==='conflict'?'<p>'+('Your local copy is preserved. Restore the account copy only if you want to replace it.')+'</p>':''}
 ${activeSync&&syncMode==='offline'?btn(('Retry'),'pushProgress()'):''}
 ${!activeSync&&me?.revision?'<p>'+('Restore the current account copy to resume sync')+'</p>':''}
 </section>`
}
function learnerTools(){return '<div class="row quick">'+btn(('Challenges'),"go('challengeList')")+btn(('Speaking & writing'),"go('coach')",'primary')+btn(('My account')+' • <span id="syncStatus">'+syncLabel()+'</span>',"go('account')")+'</div>'}
