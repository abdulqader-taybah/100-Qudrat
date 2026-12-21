'use strict'
const archiveKey='qudrat-personal-v1'
function localRead(k){try{return localStorage.getItem(k)}catch{return null}}
function localWrite(k,v){try{localStorage.setItem(k,v);return true}catch{return false}}
function personal(){return localRead(archiveKey)==='yes'}
async function requestSave(area,action='load',details={}){
 let result=await fetch('/api/progress',{method:'POST',headers:{'Content-Type':'application/json','X-Qudrat':'1'},body:JSON.stringify({area,action,...details}),cache:'no-store',signal:AbortSignal.timeout(18000)})
 const data=await result.json()
 if(!result.ok&&!data.conflict)throw Object.assign(Error(data.error||'Sync failed'),{status:result.status})
 return data
}
function storeFor(area,notify){
 const key=archiveKey+area
 let writing=false, timer,blocked=false,changed=0
 const read=()=>{try{return JSON.parse(localRead(key))||{rev:0}}catch{return {rev:0}}}
 function schedule(){clearTimeout(timer);timer=setTimeout(push,450)}
 function save(payload){
 const record=read()
 changed++
 if(!localWrite(key,JSON.stringify({...record,payload,dirty:true}))){
 blocked=true;notify('Storage full · export now');return}
 if(blocked)return notify('Check sync')
 notify('Saving…');schedule()
 }
 async function push(){
 if(!personal()||blocked||writing)return
 const entry=read();if(!entry.dirty)return
 writing=true
 try{
 const out=await requestSave(area,'save',entry)
 if(!personal())return
 if(out.conflict){blocked=true;notify('Check sync');return}
 let now=read()
 const pending=JSON.stringify(now.payload)!==JSON.stringify(entry.payload)
 if(now.rev!==entry.rev){blocked=true;notify('Check sync');return}
 if(!localWrite(key,JSON.stringify({...now,rev:out.rev,dirty:pending}))){blocked=true;notify('Storage full · export now');return}
 if(pending)schedule()
 notify(pending?'Saving…':'Cloud saved')
 }catch(e){notify(e.status===401?'Code required':'Saved locally · retrying');if(e.status!==401)timer=setTimeout(push,15000)}
 finally{writing=false}
 }
 async function refresh(callback,remote){
 if(!personal()||writing)return
 const start=changed
 try{
 const out=remote||await requestSave(area)
 if(!personal()||start!==changed||writing)return
 let now=read()
 if(now.dirty&&now.rev!==out.rev){blocked=true;notify('Check sync');return}
 blocked=false
 if(now.dirty)return push()
 if(out.payload){
 if(!localWrite(key,JSON.stringify(out)))throw Error()
 callback(out.payload)
 }else if(now.payload){blocked=true;notify('Check sync');return}
 notify(out.payload?'Cloud saved':'Ready to save')
 }catch(e){notify(e.status===401?'Code required':'Offline · on device')}
 }
 async function choose(cloud,callback){
 const out=await requestSave(area),now=read()
 if(!out.payload||!now.payload||writing)throw Error()
 if(!localWrite(key+'backup',JSON.stringify(now)))throw Error()
 if(!localWrite(key,JSON.stringify(cloud?out:{...now,rev:out.rev,dirty:true})))throw Error()
 blocked=false
 if(cloud){callback(out.payload);notify('Cloud saved')}else await push()
 }
 window.addEventListener('online',push)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)push()})
 return {read,save,refresh,push,choose,key,isBlocked:()=>blocked}
}
