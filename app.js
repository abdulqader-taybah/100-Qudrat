'use strict'
const $=id=>document.getElementById(id),app=$('app'),modal=$('modal'),esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),ic=(n,w=18)=>'<svg'+icons[n].replace('width="24"','width="'+w+'"').replace('height="24"','height="'+w+'"'),b=t=>'<b>'+t+'</b>',sm=t=>'<small>'+t+'</small>',h=t=>'<h2>'+t+'</h2>',title=t=>'<h1>'+t+'</h1>',attr=a=>a?' data-a="'+esc(a)+'" tabindex="0"':'',div=(c,t,a)=>'<div class="'+c+'"'+attr(a)+'>'+t+'</div>',row=(...ts)=>div('r',ts.join('')),line=(a,c)=>div('r between',a+c),flex=(...ts)=>div('flex',ts.join('')),stack=(...ts)=>div('stack',ts.join('')),box=(t,c='',a)=>'<section class="'+c+'"'+attr(a)+'>'+t+'</section>',btn=(t,a,c='')=>'<button class="'+c+'"'+attr(a)+'>'+t+'</button>',cta=(t,a)=>btn(t,a,'white'),para=t=>div('text',t),meter=n=>div('meter','<div style="width:'+Math.max(0,Math.min(100,n||0))+'%"></div>'),select=(id,list,v)=>'<select id="'+id+'">'+list.map(k=>'<option '+(v===k?'selected':'')+'>'+esc(k)+'</option>').join('')+'</select>',label=(n,x)=>'<label>'+n+x+'</label>',num=(id,v,max)=>'<input id="'+id+'" type=number min=1 max='+max+' value="'+v+'">',letters='ABCD',day=86400000,today=()=>new Date(Date.now()+10800000).toISOString().slice(0,10),date=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'Asia/Riyadh'}),pct=n=>n==null?'—':n+'%',avg=a=>a.length?Math.round(a.reduce((s,x)=>s+x,0)/a.length):null,clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
const defaults=()=>({events:[],exams:[],notes:{},flags:{},theme:'Silver',minutes:30,goal:100,chat:[],decks:{},collections:{},issues:{}}),themes={Silver:'#eeeef1','Arctic blue':'#a6d6ff',Burgundy:'#d999a9',Violet:'#c2afff'}
let user=personal()?{id:'owner'}:null,sync=user?'Checking…':'On this device',localFail=false
function notice(t){sync=t;document.querySelectorAll('.saveText').forEach(n=>n.textContent=t)}
const store=storeFor('study',notice)
function guest(){try{return {...defaults(),...JSON.parse(localRead('q100guest')||'{}')}}catch{return defaults()}}
let st=user?{...defaults(),...store.read().payload}:guest(),page='Home',fold=false,phone=innerWidth<=900,focus=false,lastResult,scope='All skills',lesson='',feedback='',chartDays=30
function save(){
 if(!!user!==personal()){notice('Reload this tab');return}
 if(user)return store.save(st)
 localFail=!localWrite('q100guest',JSON.stringify(st))
 notice(localFail?'Storage full':'Saved on device')
}
const saveLabel=()=>'<small class="saveText">'+esc(sync)+'</small>'
function loadState(value){st={...defaults(),...value};if(st.run&&!st.run.exam)st.run.at=null;lastResult=null}
async function pull(remote){
 await store.refresh(loadState,remote)
 if(st.run?.exam)go('Session')
}
function meaningful(g){return g.events.length||g.run||Object.keys(g.notes).length||Object.keys(g.flags).length||g.date||g.chat.length||Object.keys(g.decks).length}
function progress(){
 if(!user||sync==='Code required'){
 pop('My progress',para('Enter your private code once on each device to back up your work and pick up where you left off.')+label('Personal code','<input id="ownerCode" type="password" autocomplete="current-password" placeholder="Paste your code" autocapitalize="off" spellcheck="false">')+cta('Connect and save','connect')+sm('<span id="authmsg"></span>')+sm('Guest work stays in this browser. If a cloud profile exists, you can merge your attempts.')+btn('Export local copy','export'))
 }else pop('My progress',saveLabel()+sm(st.events.length+' attempts · '+st.exams.length+' exams')+flex(cta('Sync now','sync'),btn('Export copy','export'))+(store.isBlocked()?stack(para('Another device saved a different version. Export this copy first. You can combine attempts or use the cloud version.'),btn('Combine attempts','combine'),btn('Use cloud version','cloud')):'')+(meaningful(guest())?btn('Merge guest attempts','merge'):'')+btn('Disconnect this device','logout'))
}
function combine(base,other){
 let m=structuredClone(base),indices=[],lookup=new Map(m.events.map((e,i)=>[e.when+'-'+e.id,i]))
 for(const e of other.events){let k=e.when+'-'+e.id;if(!lookup.has(k)){lookup.set(k,m.events.length);m.events.push(e)}indices.push(lookup.get(k))}
 function adjust(r){if(!r)return;let t=structuredClone(r);for(const a of t.answers)if(a.event!=null)a.event=indices[a.event];return t}
 for(const r of other.exams)if(!m.exams.some(x=>x.when===r.when))m.exams.push(adjust(r))
 if(!m.run&&other.run)m.run=adjust(other.run)
 m.flags={...other.flags,...m.flags};m.notes={...other.notes,...m.notes};m.decks={...other.decks,...m.decks}
 return m
}
async function connect(){
 const input=$('ownerCode'),el=$('authmsg');if(!input||input.disabled)return
 input.disabled=true;el.textContent='Checking code…'
 try{
 const out=await requestSave('study','login',{code:input.value.trim()})
 input.value=''
 const source=guest(),local=store.read()
 if(!localWrite(archiveKey,'yes'))throw Error('Enable browser storage to continue.')
 user={id:'owner'}
 loadState(local.payload||out.payload||source)
 await pull(out)
 if(!out.payload&&!local.payload){save();await store.push()}
 const sheetStore=storeFor('sheets',()=>{})
 const oldSheets=JSON.parse(localRead('qudratV1')||'{}')
 if(Object.keys(oldSheets).length&&!sheetStore.read().payload){
  try{let latest=await requestSave('sheets');await sheetStore.refresh(()=>{},latest);sheetStore.save({...oldSheets,...latest.payload});await sheetStore.push()}catch{}
 }
 go(st.run?.exam?'Session':'Home')
 if(out.payload&&meaningful(source)&&!localRead('guestMerged')&&!store.isBlocked()&&!st.run?.exam)pop('Keep your guest work?',para('Your cloud profile is open. Add attempts, bookmarks, and notes from this browser? Your guest copy will remain here.'),)
 if($('modal').open&&$('modal').textContent.includes('Keep your guest'))$('modal').querySelector('.stack').insertAdjacentHTML('beforeend',cta('Merge guest attempts','merge'))
 }catch(e){if(user){go('Home');progress()}else el.textContent=e.status===401?'That code didn’t match. Try pasting it again.':'Could not connect. Your local progress is unchanged.'}
 finally{input.disabled=false}
}
function pop(t,content){modal.innerHTML=line(h(t),btn(ic('x'),'close','quiet'))+stack(content);if(!modal.open)modal.showModal()}
const nav=[['house','Home'],['book-open','Learn'],['target','Practice'],['clipboard-list','Exams'],['history','Review'],['chart-no-axes-combined','Analytics'],['bookmark','Saved'],['sparkles','AI tutor'],['settings-2','Settings']]
const brand=()=>div('r brand','<img src="icon.png" alt="100%">'+b('Qudrat'),'go:Home')
function links(){return nav.map(([i,t],j)=>(j===0?sm('STUDY'):j===5?sm('WORKSPACE'):'')+div('r item '+(page===t?'on':''),ic(i)+(fold&&!phone?'':t),'go:'+t)).join('')}
function go(t){modal.close();modal.replaceChildren();if(page==='Session'&&t!=='Session'&&st.run){timeSpent();st.run.at=null;save()}feedback='';focus=false;page=t;render();window.scrollTo(0,0)}
function render(){
 document.body.style.setProperty('--accent',themes[st.theme]||themes.Silver)
 const exam=st.run?.exam,locked=exam&&page==='Session'
 const sidebar='<aside class="'+(fold?'fold':'')+'">'+brand()+links()+div('sp','')+div('r profile',div('avatar',ic('settings-2',16))+div('',b('My progress')+saveLabel())+ic('chevrons-up-down',15),'progress')+'</aside>'
 const header='<header>'+line(phone?brand():row(btn(ic('panel-left'),'fold','quiet'),'<i></i>',page),flex(page==='Session'?'':btn(user?saveLabel():'My progress','progress',user?'savedBadge':'white'),page==='Session'?btn(ic('expand',16)+(focus?' Exit':' Focus'),'focus','quiet'):phone?'':btn(ic('sparkles',16)+' AI tutor','go:AI tutor','chip'),phone?btn(ic('menu'),'menu','quiet'):''))+'</header>'
 const foot='<footer>'+row(...nav.slice(0,5).map(([i,t])=>'<center class="'+(page===t?'sel':'')+'"'+attr('go:'+t)+'>'+ic(i,19)+t+'</center>'))+'</footer>'
 const content=({Home:home,Practice:practice,Session:session,Exams:exams,Results:results,Analytics:analytics,Learn:learn,Lesson:lessonView,Review:review,Saved:review,Settings:settings,'AI tutor':tutor,Explorer:explore,Flashcards:flash})[page]()
 app.className=phone?'phone':'mac';app.innerHTML=(phone||focus||locked?'':sidebar)+'<main>'+(locked?'<header>'+line(b('Exam in progress'),btn('Question grid','grid'))+'</header>':header)+'<article>'+(localFail?sm('Storage is full. Export your progress before closing.'):'')+content+'</article>'+(phone&&!focus&&!locked?foot:'')+'</main>'
 if(page==='Explorer')search()
 tick()
}
function mastery(a){
 const unique=new Map(a.map(e=>[e.id,e]))
 if(unique.size<5)return null
 const recent=[...unique.values()].sort((a,b)=>b.when-a.when).slice(0,40)
 const score=avg(recent.map(e=>e.ok?(e.hint?55:e.conf==='Guessing'?65:e.conf==='Unsure'?85:100)-(e.sec>90?5:0):0))
 const cap=unique.size<10?79:new Set(recent.map(e=>e.date)).size<2?94:recent.some(e=>bank[e.id].d>=4)&&unique.size>=20?100:98
 return Math.min(cap,score)
}
const skillEvents=s=>st.events.filter(e=>bank[e.id].s===s),gradeName=n=>n==null?'Unassessed':n===100?'Mastered':n>=95?'Expert':n>=80?'Advanced':n>=60?'Proficient':n>=40?'Developing':'Beginner'
function stats(){
 const weak=skillNames.map(s=>[s,mastery(skillEvents(s))]).filter(x=>x[1]!=null).sort((a,b)=>a[1]-b[1])
 const scores=[Q,V].map(g=>avg(weak.filter(([s])=>skills[s].group===g).map(x=>x[1])))
 return {weak,scores,n:avg(scores.filter(n=>n!=null))}
}
function ring(n){return div('ring',`<svg viewBox="0 0 160 160"><defs><linearGradient id="silver" x2="1" y2=".65"><stop stop-color="var(--accent)"/><stop offset=".6" stop-color="#a4a6af"/><stop offset="1" stop-color="var(--accent)"/></linearGradient></defs><g fill="none" stroke-width="9"><circle cx="80" cy="80" r="71" stroke="#313136"/>${n?'<circle cx="80" cy="80" r="71" stroke="url(#silver)" pathLength="100" stroke-dasharray="'+n+' 100" stroke-linecap="round" transform="rotate(-90 80 80)"/>':''}</g></svg><center><div>${n==null?'—':n+'<em>%</em>'}</div>${sm('Mastery')}</center>`)}
const latest=()=>[...new Map(st.events.map(e=>[e.id,e])).values()],retry=()=>latest().filter(e=>!e.ok||e.hint||e.conf==='Guessing').map(e=>e.id)
function placements(){
 // Legacy tests used these ten fixed IDs, shuffled. Ignore unfinished runs.
 const fixed=[0,501,1502,2503,6004,10000,10011,10020,10025,10035]
 let legacy=[],groups=new Map(),out=[]
 const active=new Set(st.run?.answers.map(a=>a.event))
 function add(indices){
  const events=indices.map(i=>st.events[i])
  out.push({name:'Placement test',when:events.at(-1).when,ids:events.map(e=>e.id),score:avg(events.map(e=>100*e.ok)),answers:indices.map(event=>({event}))})
 }
 st.events.forEach((e,i)=>{
  if(e.source!=='Placement test'||active.has(i))return
  if(e.placement){
   if(!groups.has(e.placement))groups.set(e.placement,[])
   groups.get(e.placement).push(i)
  }else if(fixed.includes(e.id)){
   if(legacy.some(j=>st.events[j].id===e.id))legacy=[]
   legacy.push(i)
   if(legacy.length===10){add(legacy);legacy=[]}
  }
 })
 for(const g of groups.values())if(g.length===10)add(g)
 return out.sort((a,b)=>b.when-a.when)
}
function signals(r){
 if(!r)return []
 const events=r.answers.map(a=>st.events[a.event])
 return [...new Set(events.map(e=>bank[e.id].s))].map(s=>{
  const rows=events.filter(e=>bank[e.id].s===s)
  const misses=rows.filter(e=>!e.ok).length
  const prior=skillEvents(s).filter(e=>!e.ok&&e.when<=r.when&&!events.includes(e))
  const repeat=rows.some(e=>!e.ok&&prior.some(p=>p.id===e.id))
  return {s,misses,total:rows.length,time:avg(rows.map(e=>e.sec)),support:rows.some(e=>e.hint||e.conf==='Guessing'),repeat}
 }).sort((a,b)=>b.misses/b.total-a.misses/a.total||Number(b.repeat)-Number(a.repeat)||b.time-a.time)
}
function placementPanel(){
 const r=placements()[0]
 if(!r)return ''
 const rows=signals(r),weak=rows.filter(x=>x.misses).map(x=>x.s)
 return box(stack(sm('PLACEMENT COMPLETE · '+date(r.when)),line(h(r.score+'% correct'),cta('View results →','placement:0')),para(weak.length?'Review first · '+weak.slice(0,3).join(' · '):'All ten correct. Try a timed set next.')),'report')
}
function placementReport(r,ev){
 const rows=signals(r),bad=rows.filter(x=>x.misses),good=rows.filter(x=>!x.misses)
 const list=arr=>arr.map(x=>line(div('',b(x.s)+sm((x.total-x.misses)+' / '+x.total+' correct · '+x.time+'s avg'+(x.repeat?' · Missed this question before':'')+(x.support?' · Hint or guess':''))),flex(btn('Lesson','lesson:'+x.s),btn('Practice','skill:'+x.s)))).join('')
 const slow=ev.filter(e=>e.pick>=0).sort((a,b)=>b.sec-a.sec)[0],history=placements()
 return box(stack(line(h('Placement · '+r.score+'%'),sm(date(r.when))),...[Q,V].map(g=>{
  const items=ev.filter(e=>bank[e.id].group===g)
  return line(b(g),items.filter(e=>e.ok).length+' / '+items.length)
 }),sm('Raw accuracy · '+ev.filter(e=>e.pick<0).length+' skipped · '+ev.filter(e=>e.changed).length+' changed from correct'),
 slow?para('Longest answer · '+bank[slow.id].s+' ('+slow.sec+'s, '+(slow.ok?'correct':'missed')+')'):'',
 sm('These are early signals. Mastery needs five different questions per skill. Repeated attempts on one question count once toward mastery.')),'report')+
 box(stack(h('What to work on'),bad.length?list(bad):para('No misses on this test.'),bad.length?cta('Practice missed skills →','target'):btn('Try a mini mock','exam:Mini mock')),'report')+
 box(stack(h('What went well'),good.length?list(good):para('No fully correct skills in this set yet. Start with one lesson above.')),'report')+
 box(stack(h('Placement history'),...history.map((p,i)=>line(b(date(p.when)+' · '+p.score+'%'),btn('View test '+(history.length-i),'placement:'+i))),btn('Retake with a new set','start:Placement test')),'report')
}
function poolFor(s){
 const matches=core.filter(q=>q.s===s)
 return matches.length?matches:bank.filter(q=>q.s===s)
}
function choosePlacement(pool){
 const bySkill=g=>[...new Set(pool.filter(q=>q.group===g).map(q=>q.s))].slice(0,5).map(s=>pool.find(q=>q.s===s).id)
 return [...bySkill(Q),...bySkill(V)]
}
function resume(){
 if(!st.run&&placements().length)return placementPanel()
 const r=st.run
 return box(line(div('',sm(r?r.exam?'EXAM IN PROGRESS':'CONTINUE PRACTICE':'GET STARTED')+h(r?esc(r.name):'Placement test')+sm(r?'Question '+(r.pos+1)+' of '+r.ids.length:'10 questions · Find a starting point')),cta((r?'Resume':'Start')+ic('arrow-right',16),r?'go:Session':'start:Placement test')),'continue')
}
function home(){
 const {n,scores,weak}=stats(),done=new Set(st.events.map(e=>e.id)).size
 const days=st.date?Math.round((Date.parse(st.date)-Date.parse(today()))/day):null
 const head=line(title('Study overview'),div('r muted',ic('calendar-days',16)+(days==null||days<0?'Set exam date':days===0?'Exam today':days+' days left'),'go:Settings'))
 const hero=row(ring(n),div('bars',[Q,V].map((g,i)=>line(b(g),pct(scores[i]))+meter(scores[i])).join(''))).replace('class="r"','class="r hero"')
 const info=done.toLocaleString()+' / '+bank.length.toLocaleString()
 const block=box(hero+(phone?line(sm(info+' attempted'),b(gradeName(n))):div('stats',line(sm('Questions attempted'),b(info))+line(sm('Current level'),b(gradeName(n))))),'master')
 const tiles=div('tiles',nav.slice(1,5).map(([i,t])=>box(ic(i,22)+b(t==='Exams'?'Mock exam':t)+ic('arrow-up-right',15),'','go:'+t)).join(''))
 const daily=st.events.filter(e=>e.date===today()),mins=Math.floor(daily.reduce((n,e)=>n+e.sec,0)/60),s=weak[0]?.[0]||signals(placements()[0]).find(x=>x.misses)?.s||skillNames.find(t=>!skillEvents(t).length)||'Shaded regions'
 const plan=box(line(h('Today’s plan'),sm(mins+' / '+st.minutes+' min'))+line(row(ic(st.notes[s]?.read?'circle-check':'circle'),'Learn '+s),btn('Open','lesson:'+s,'quiet'))+line(row(ic('target'),'Targeted practice'),btn(Math.max(1,Math.min(30,Math.ceil((st.minutes-mins)/2)))+' questions','daily:'+s,'quiet'))+line(row(ic('history'),'Mistake review'),btn(retry().length+' due','go:Review','quiet')))
 const weakbox=box(h('Weakest skills')+(weak.length?weak.slice(0,3).map(([t,v])=>line(row('<span>'+v+'%</span>',t),btn('Practice '+ic('arrow-up-right',14),'skill:'+t,'quiet'))).join(''):stack(para('Answer five different questions in a skill to see your first mastery estimate.'),btn('Practice '+s,'skill:'+s))))
 return head+block+resume()+(st.run?placementPanel():'')+tiles+div('pair',plan+weakbox)+sm('Target '+st.goal+' · Mastery covers assessed skills only · '+weak.length+' of '+skillNames.length+' assessed. This is a study estimate, not a GAT score.')
}
const modes={'Quick practice':'10 mixed questions','Topic practice':'Pick a skill and difficulty','Adaptive practice':'Difficulty follows your answers','Weakness training':'Target your lowest assessed skills','Mistake review':'Incorrect answers, hints and guesses','Speed training':'10 questions in 6 minutes','Custom session':'Choose content, timing and feedback','Mastery challenge':'10 correct in a row without hints'}
function tiles(obj,prefix){return div('list',Object.entries(obj).map(([name,note])=>box(h(name)+sm(note)+btn('Start '+ic('arrow-right',15),prefix+name))).join(''))}
function practice(){return title('Practice')+(st.run?resume():'')+flex(cta('Question bank','go:Explorer'),btn('Tutor worksheets · 333 cards','worksheets'),btn('100% track','start:Advanced'))+tiles(modes,'start:')+sm('Quantitative sets use original worksheet scans. Verbal uses supplementary practice. Generated math is available separately in the question bank and for topics without scans.')}
function exams(){return title('Mock exams')+sm('Original practice simulations. Timing and section splits are training presets. Results show raw accuracy only.')+(st.run?resume():'')+tiles({'Full simulation':'5 sections · 25 minutes each · 120 questions','Mini mock':'20 questions · 20 minutes','Section mock':'One section of 24 questions','Custom mock':'Select question count, skill and time'},'exam:')+h('Exam history')+(st.exams.map((r,i)=>box(line(div('',b(r.name)+sm(date(r.when)+' · '+r.ids.length+' questions')),btn(r.score+'% · Review','report:'+i)))).reverse().join('')||sm('Finished exams will appear here.'))}
function setup(name,exam){
 if(['Custom session','Topic practice','Section mock','Custom mock','Mastery challenge'].includes(name)){
 const challenge=name==='Mastery challenge'
 pop(name+'',label('Section',select('group',challenge?['Mixed']:name==='Section mock'?[Q,V]:['Mixed',Q,V]))+label('Skill',select('skill',challenge?skillNames:['All skills',...skillNames],scope))+label('Difficulty',select('level',['All levels','1','2','3','4','5']))+(!challenge?flex(label('Questions',num('size',name==='Section mock'?24:10,120)),label(exam?'Minutes':'Minutes · 0 for untimed',num('minutes',exam?25:0,180).replace('min=1',exam?'min=1':'min=0'))):'')+(!exam&&!challenge?label('Feedback',select('fb',['Instant','End of set'])):'')+row('<input type=checkbox id=fresh>','Unseen only')+sm('Original math scans and supplementary verbal. Topics without scans use labeled generated drills.')+cta('Begin','begin:'+name)+sm('<span id="warning"></span>'))
 $('group').onchange=()=>{$('skill').innerHTML=Array.from(['All skills',...skillNames.filter(s=>$('group').value==='Mixed'||skills[s].group===$('group').value)]).map(s=>'<option>'+s+'</option>').join('')};return}
 createRun(name,{exam})
}
function createRun(name,o={}){
 if(st.run&&st.run.exam){go('Session');return}
 const exam=o.exam,challenge=name==='Mastery challenge',full=name==='Full simulation',adapt=name==='Adaptive practice'
 let count=o.count||({['Full simulation']:120,'Mini mock':20,'Placement test':10}[name]||10)
 let mins=o.mins||({'Full simulation':25,'Mini mock':20,'Speed training':6}[name]||0)
 const seen=new Set(st.events.map(e=>e.id)),low=[...new Set([...stats().weak.map(a=>a[0]),...signals(placements()[0]).filter(x=>x.misses).map(x=>x.s)])].slice(0,3)
 let pool=o.ids?o.ids.map(id=>bank[id]):(o.s?poolFor(o.s):core).filter(q=>(!o.s||q.s===o.s)&&(!o.g||q.group===o.g)&&(!o.d||q.d==o.d)&&(!o.fresh||!seen.has(q.id)))
 if(name==='Weakness training')pool=low.flatMap(poolFor)
 if(name==='Mistake review')pool=retry().map(id=>bank[id])
 if(name==='Advanced')pool=pool.filter(q=>q.d>=4)
 const random=a=>shuffle(a,Math.random()*4294967296)
 pool=random(pool).sort((a,b)=>+seen.has(a.id)- +seen.has(b.id))
 
 if(!pool.length){const msg=name==='Weakness training'?'Assess a skill first by answering five different questions in it.':'No matching questions yet. Try a wider selection.';if(modal.open&&$('warning'))$('warning').textContent=msg;else pop(name,para(msg));return}
 let ids=pool.slice(0,count).map(q=>q.id);if(o.s==='Shaded regions'&&!o.d&&!o.fresh&&!o.ids&&name!=='Mastery challenge'){const featured=pool.filter(q=>q.pic&&!seen.has(q.id)).slice(0,3);ids=[...new Set([...featured.map(q=>q.id),...ids])].slice(0,count)}
 if(!o.ids&&!o.s&&!o.g&&name!=='Mistake review'&&!adapt&&name!=='Weakness training'){
 const a=pool.filter(q=>q.group===Q),v=pool.filter(q=>q.group===V)
 if(a.length&&v.length){ids=[];while(ids.length<count&&(a.length||v.length))ids.push(((ids.length%2?v.shift():a.shift())||a.shift()||v.shift()).id)}
 }
 if(name==='Placement test')ids=choosePlacement(pool);if(name==='Quick practice'||name==='Placement test'||exam)ids=random(ids)
 if(adapt)ids=pool.filter(q=>q.d===3).slice(0,count).map(q=>q.id)
 if(ids.length<count&&(challenge||o.count&&!o.ids)&&$('warning')){
 if(challenge||exam){$('warning').textContent='Only '+ids.length+' available. Reduce the count or broaden your filters.';return}
 if(!confirm('Only '+ids.length+' questions match. Practice those now?'))return
 }
 if(!o.ids&&ids.some(id=>bank[id].group===Q&&!bank[id].card)&&!confirm('Some topics here have no scored worksheet scans. Include generated math for those skills?'))return
 if(st.run&&!confirm('Replace the unfinished practice session? Graded attempts stay in your history.'))return
 const now=Date.now()
 st.run={name,exam:!!exam,ids,challenge,adapt,mins,full,delayed:!!(exam||o.delay||name==='Placement test'),pos:0,begin:0,end:full?24:ids.length,deadline:mins?now+mins*60000:0,at:now,answers:ids.map(()=>({cross:[],sec:0}))}
 save();go('Session')
}
function answer(){return st.run.answers[st.run.pos]}
function timeSpent(){let r=st.run;if(!r||(!r.exam&&page!=='Session'))return;let a=answer(),now=Date.now();if(!a.graded&&r.at)a.sec+=Math.max(0,(Math.min(now,r.deadline||now)-r.at)/1000);r.at=now}
function record(r,i){
 let a=r.answers[i],id=r.ids[i],q=bank[id]
 if(a.graded)return
 const e={id,when:Date.now(),date:today(),pick:a.pick??-1,conf:a.conf||'',sec:Math.round(a.sec),hint:!!a.hint,ok:q.a===a.pick,changed:a.first===q.a&&a.pick!==q.a,source:r.name}
 a.elim=false;a.graded=true;a.event=st.events.length;st.events.push(e)
}
function submit(){
 let r=st.run,a=answer();if(a.pick==null||a.graded)return
 timeSpent();record(r,r.pos)
 if(r.adapt&&r.pos+1<r.end){
 const q=bank[r.ids[r.pos]],level=Math.max(1,Math.min(5,q.d+(q.a===a.pick&&!a.hint?1:-1)))
 let pool=core.filter(t=>t.d===level&&!r.ids.includes(t.id)&&t.group===q.group)
 
 if(!pool.length)pool=core.filter(t=>t.d===level&&!r.ids.includes(t.id))
 if(pool.length)r.ids[r.pos+1]=pool[Math.floor(Math.random()*pool.length)].id
 }
 save();render()
}
function finish(expired=false){
 let r=st.run;if(!r)return
 if(!expired&&r.name==='Placement test'&&r.answers.some(a=>a.pick==null)){
  move(r.answers.findIndex(a=>a.pick==null));return pop('One more step',para('Answer each placement question to get your results.')+btn('Continue','close'))
 }
 if(!expired&&r.delayed&&r.name!=='Placement test'&&!confirm('Submit '+(r.full?'this section':'this set')+'? '+r.answers.slice(r.begin,r.end).filter(a=>a.pick==null).length+' unanswered.'))return
 timeSpent()
 if(r.end<r.ids.length){r.begin=r.pos=r.end;r.end+=24;r.deadline=(expired?r.deadline:Date.now())+r.mins*60000;r.at=Date.now();save();modal.close();render();return}
 r.answers.forEach((_,i)=>record(r,i))
 if(r.name==='Placement test'){
  const key=Date.now()+'-'+Math.random()
  for(const a of r.answers)st.events[a.event].placement=key
 }
 if(document.fullscreenElement)document.exitFullscreen();r.score=Math.round(100*r.answers.filter((a,i)=>a.pick===bank[r.ids[i]].a).length/r.ids.length)
 r.when=Date.now();lastResult=r;if(r.exam)st.exams.push(r)
 st.last=r;st.run=null;save();go('Results')
}
function tick(){const r=st.run;if(!r)return
 if(r.deadline&&r.deadline<=Date.now()){finish(true);return}
 if($('clock'))$('clock').textContent=clock(r.deadline?Math.ceil((r.deadline-Date.now())/1000):Math.floor(answer().sec+(answer().graded||!r.at?0:(Date.now()-r.at)/1000)))}
setInterval(tick,500)
function promptView(q){
 if(q.card)return sm('ORIGINAL · '+q.t+' · Tap to enlarge')+scanImage(q)
 return sm(sourceName(q))+'<h3>'+esc(q.t).replace(/\^(\d+)/g,'<sup>$1</sup>')+'</h3>'+(q.pic?div('diagram',q.pic):'')}
function feedbackView(q,e){
 const s=skills[q.s]
 return box(stack(h((e.ok?'Correct':'Answer')+' · '+letters[q.a]+(q.card?'':'  '+esc(q.options[q.a]))),para(q.why),q.card&&q.card.marked?scanImage(q,true):'',q.card?sm(esc(files[q.card.i][0])+' · p. '+q.card.p):'',sm('KEY IDEA'),para(s.rule),sm('WATCH FOR'),para(s.trap),flex(poolFor(q.s).some(x=>x.id!==q.id)?btn('Similar questions','similar:'+q.id):'',btn('Lesson','lesson:'+q.s),btn('Report','issue:'+q.id)),e.ok?'':cause(e)),'feedback')
}
function cause(e){return stack(sm('What went wrong?'),flex(...['Concept gap','Careless mistake','Time pressure'].map(t=>btn(t,'cause:'+st.events.indexOf(e)+':'+t,e.reason===t?'chosen':''))))}
function session(){
 const r=st.run,q=bank[r.ids[r.pos]],a=answer(),graded=a.graded,end=r.pos===r.end-1
 const top=line(row(btn(ic('arrow-left',17),r.exam?'grid':'go:Home','quiet'),b(q.s)),row(ic('timer',16),'<span id="clock"></span>',btn(ic('flag',16),'flag',a.flag?'chosen':'quiet'),!r.exam?btn(ic('bookmark',17),'save:'+q.id,st.flags[q.id]?'chosen':'quiet'):''))
 const progress=line(btn('Question '+(r.pos+1)+' of '+r.ids.length,'grid','quiet'),sm((r.full?'Section '+(r.begin/24+1)+' · ':'')+skills[q.s].topic))+meter(100*(r.pos+1)/r.ids.length)
 const options=q.options.map((v,i)=>div('r option '+(a.pick===i?'picked ':'')+(a.cross.includes(i)?'cross ':'')+(graded?(q.a===i?'good':a.pick===i?'bad':''):''),'<kbd>'+letters[i]+'</kbd>'+(q.card?'':esc(v))+ic(a.pick===i?'circle-check':'circle',17),graded?'':'pick:'+i)).join('')
 const confidence=line(b('Confidence'),row(...['Guessing','Unsure','Confident'].map(t=>btn(t,'conf:'+t,t===a.conf?'chosen':''))))
 const content=box(div(q.card?'sheet':'split',div('',promptView(q))+div('answers',options))+(graded||r.exam?'':confidence),'qbox')
 const actions=line(flex(!r.exam&&!r.challenge&&r.name!=='Placement test'?btn(ic('lightbulb',16)+' Hint','hint','quiet')+(q.card?'':btn(ic('sparkles',16)+' Ask AI','ask','quiet')):'',!graded?btn(ic('scissors',16)+' Eliminate','cross',a.elim?'chosen':'quiet'):''),flex(r.pos?btn('Back','back'):'',graded||r.delayed?cta(end?'Submit set':'Next →','next'):'<button class="white" data-a="submit" '+(a.pick==null?'disabled':'')+'>Submit →</button>'))
 return div('quiz',top+progress+content+actions+(a.elim?para('Select an option to cross it out or restore it. Tap Eliminate again to exit.'):'')+(a.hint&&!graded?box(para(q.hint)):'')+(graded?feedbackView(q,st.events[a.event]):'')+(r.exam?'':saveLabel()))
}
function results(){
 let r=lastResult||st.last,ev=r.answers.map(a=>st.events[a.event]),right=ev.filter(e=>e.ok).length
 const group=g=>pct(avg(ev.filter(e=>bank[e.id].group===g).map(e=>100*e.ok)))
 const streak=r.challenge?(r.score===100?'Challenge complete':'Challenge missed · Try again'):'Session complete'
 let misses=[...new Set(ev.filter(e=>!e.ok).map(e=>bank[e.id].s))]
 return title(streak)+(r.name==='Placement test'?placementReport(r,ev):(misses.length?box(stack(h('Revision plan'),...misses.slice(0,4).map(s=>line(b(s),btn('Review lesson','lesson:'+s))))):'')+box(stack(h(r.name+' · '+r.score+'%'),para(right+' / '+ev.length+' correct · '+ev.filter(e=>e.pick<0).length+' blank · '+ev.filter(e=>e.changed).length+' changed from correct'),line(b(Q+' '+group(Q)),b(V+' '+group(V))),sm('Raw accuracy · '+ev.filter(e=>e.sec<10&&e.pick>=0).length+' answered in under 10 seconds'),flex(cta('Review mistakes','go:Review'),btn('Analytics','go:Analytics')))))+h('Your answers')+ev.map((e,i)=>box(line(div('',b((i+1)+'. '+bank[e.id].s)+sm((e.pick<0?'Skipped':letters[e.pick])+' · '+e.sec+'s · '+(e.ok?'Correct':'Incorrect'))),btn('Review','view:'+r.answers[i].event)))).join('')
}
function analytics(){
 const {weak,n}=stats(),e=st.events.filter(e=>Date.now()-e.when<=chartDays*day),wrong=e.filter(x=>!x.ok),reviewed=wrong.filter(x=>x.reason)
 const acc=a=>pct(avg(a.map(x=>100*x.ok)))
 const metrics=div('metrics',[['Accuracy',acc(e)],['Avg. time',e.length?avg(e.map(x=>x.sec))+'s':'—'],['Attempts',e.length]].map(([t,v])=>box(sm(t)+h(v))).join(''))
 const dates=[...new Set(e.map(x=>x.date))]
 let points=dates.map(d=>[d,avg(skillNames.map(s=>mastery(st.events.filter(x=>x.date<=d&&bank[x.id].s===s))).filter(x=>x!=null))]).filter(p=>p[1]!=null)
 let path=points.map((p,i)=>(i*700/(points.length-1))+','+(155-p[1]*1.5)).join(' ')
 const chart=points.length>1?div('graph',div('',sm('100%')+sm('50%')+sm('0%'))+'<svg width="100%" height="100%" viewBox="0 0 700 160" preserveAspectRatio="none"><defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".25"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs><path d="M0 5H700M0 80H700M0 155H700" stroke="#38383d" stroke-dasharray="5 5"/><polygon fill="url(#area)" points="0,160 '+path+' 700,160"/><polyline points="'+path+'" stroke="var(--accent)" stroke-width="2.5" vector-effect="non-scaling-stroke" fill="none"/></svg>')+line(sm(date(points[0][0])),sm(date(points.at(-1)[0]))):para('Practice on two separate days with assessed skills to see your trend.')
 const graph=box(line(h('Mastery history'),sm('Overall'))+div('value',pct(n)+(points.length>=2?' <em>'+((points.at(-1)[1]-points[0][1])>0?'+':'')+(points.at(-1)[1]-points[0][1])+' pts</em>':''))+chart)
 const low=box(h('Weakest skills')+(weak.length?weak.slice(0,3).map(([s,v])=>line(b(s),pct(v))+meter(v)).join('')+cta('Practice weak skills →','start:Weakness training'):para('Complete five different questions per skill to assess it.')))
 const causes=['Concept gap','Time pressure','Careless mistake'],counts=causes.map(t=>reviewed.filter(x=>x.reason===t).length),colors=['#e5e6ed','#969ba9','#515462']
 const why=box(h('Why you missed questions')+sm(reviewed.length+' of '+wrong.length+' mistakes classified')+div('flex',counts.map((v,i)=>v?'<div style="flex:'+v+';height:10px;background:'+colors[i]+'"></div>':'').join(''))+causes.map((t,i)=>line(row('<u style="background:'+colors[i]+'"></u>',t),b(counts[i]))).join(''))
 return line(title('Analytics'),btn(chartDays+' days '+ic('chevron-down',14),'days'))+metrics+graph+div('pair',low+why)+box(stack(h('Confidence accuracy'),...['Guessing','Unsure','Confident'].map(t=>line(t,acc(e.filter(x=>x.conf===t)))),sm('Only attempts with confidence recorded.'),h('Personal bests'),line('Best mock',st.exams.length?pct(Math.max(...st.exams.map(r=>r.score))):'—'),line('Fastest correct answer',e.some(x=>x.ok)?Math.min(...e.filter(x=>x.ok).map(x=>x.sec))+'s':'—'),line('Skills due for revision',weak.filter(([s])=>Date.now()-skillEvents(s).at(-1).when>day*7).length+'') ))+h('Skill breakdown')+div('list',skillNames.map(s=>{let a=skillEvents(s),m=mastery(a);return box(b(s)+sm(gradeName(m)+' · '+pct(m))+sm(a.length?a.length+' attempts · '+avg(a.map(x=>x.sec))+'s average · '+date(a.at(-1).when):'No attempts')+btn('Practice','skill:'+s))}).join(''))+box(para('Mastery uses your latest attempt per question, up to 40 distinct questions. Hints, guesses and slow responses reduce credit. Five questions unlock a rating, ten unlock Advanced, and Expert requires two days. A 100% rating requires 20 distinct questions including a difficult one. Overall mastery averages the assessed sections.'))
}
function learn(){
 return title('Learn')+flex(placements().length?cta('Placement results','placement:0'):cta('Placement test','start:Placement test'),btn('Formula library','formula'),btn('Flashcards','go:Flashcards'),btn('100% track','start:Advanced'),btn('Vocabulary','vocab'))+para('Follow the course in order or open any skill. Check off lessons as you go.')+[Q,V].map(g=>h(g)+div('list',skillNames.filter(s=>skills[s].group===g).map(s=>box(sm(skills[s].topic+' · '+(st.notes[s]?.read?'Read':gradeName(mastery(skillEvents(s)))))+h(s)+para(skills[s].rule)+btn('Open lesson →','lesson:'+s))).join(''))).join('')
}
function worked(x){if(x.card)return box(stack(promptView(x),b('Answer · '+letters[x.a]),para(x.why),x.card.marked?scanImage(x,true):''));return box(stack(h('Example · Level '+x.d),promptView(x),...x.options.map((o,j)=>sm(letters[j]+' · '+esc(o))),para(x.why),b('Answer · '+esc(x.options[x.a]))))}
function lessonView(){
 let examples=poolFor(lesson),q=examples[0],s=skills[lesson],next=skillNames[skillNames.indexOf(lesson)+1]
 return line(title(lesson),btn('All lessons','go:Learn'))+box(stack(h('Key idea'),para(s.rule),worked(q),examples.length>1?worked(examples.at(-1)):'',h('Common trap'),para(s.trap),flex(cta('Practice','skill:'+lesson),btn(st.notes[lesson]?.read?'Mark unread':'Mark as read','read'),next?btn('Next lesson','lesson:'+next):'')))+box(stack(h('Personal notes'),'<textarea id="note" placeholder="What would you remember next time?">'+esc(st.notes[lesson]?.text)+'</textarea>',btn('Save note','note')))
}
function flash(){
 let s=skillNames.find(k=>!st.decks[k]||st.decks[k].due<=Date.now())
 return title('Flashcards')+btn('Back to Learn','go:Learn')+(!s?para('All caught up. Check back tomorrow.'):box(stack(sm('Try to recall the key rule'),h(s),'<details><summary>Show rule</summary>'+para(skills[s].rule+' '+skills[s].trap)+flex(btn('Again in 10 min','deck:0:'+s),cta('Remembered','deck:1:'+s))+'</details>')))
}
function explore(){return title('Question bank')+flex(btn('All 333 worksheet cards','worksheets'),btn('Practice','go:Practice'))+flex(select('origin',['Tutor worksheets',...new Set(cards.map(c=>'Part '+c.part)),'Supplementary verbal','Generated math']),select('which',['All skills',...skillNames],scope),'<input type=search placeholder="Search text or #number" id=find>')+sm(scanKeys.length+' automatically scored scans · Remaining cards open for self-review. Tap a scan to enlarge.')+div('stack','<div id="found" class="stack"></div>')}
function search(){
 const q=$('find').value.trim().toLowerCase(),origin=$('origin').value
 scope=$('which').value
 const graded=new Map(core.filter(x=>x.card).map(x=>[x.card.id,x]))
 let entries=origin==='Generated math'||origin==='Supplementary verbal'?bank.filter(x=>sourceName(x)===origin):cards.filter(c=>origin==='Tutor worksheets'||origin==='Part '+c.part).map(c=>graded.get(c.id)||{card:c,t:sourceLabel(c),s:'Self-review'})
 entries=entries.filter(x=>(scope==='All skills'||x.s===scope)&&(q.startsWith('#')?x.card?.n===Number(q.slice(1)):(x.t+' '+(x.card?.t||'')+' '+x.s).toLowerCase().includes(q)))
 const found=$('found')
 const ids=entries.filter(x=>x.id!=null).map(x=>x.id)
 found.innerHTML=flex(sm(entries.length+' matches'),ids.length?cta('Practice '+Math.min(10,ids.length)+' from this selection','selection'):'')
 if(ids.length)found.querySelector('[data-a="selection"]').onclick=event=>{
  event.stopPropagation()
  createRun(origin,{ids,count:Math.min(10,ids.length)})
 }
 function more(){
  for(const x of entries.splice(0,20))found.insertAdjacentHTML('beforeend',box(stack(sm(x.s+(x.d?' · Level '+x.d:'')),b(esc(x.t)),x.card?scanImage(x):'',x.id==null?btn('Self-review','sheet:'+x.card.id):flex(btn('Solve','one:'+x.id),btn(st.flags[x.id]?'Saved':'Save','save:'+x.id)))))
  if(entries.length){const el=document.createElement('button');el.textContent='Show more';el.onclick=()=>{el.remove();more()};found.append(el)}
 }
 more()
}
function review(){
 const saved=page==='Saved',ids=saved?Object.keys(st.flags).map(Number):retry()
 return title(saved?'Saved questions':'Review')+flex(btn(saved?'Mistakes':'Saved questions','go:'+(saved?'Review':'Saved')),btn('Worksheet review','worksheets'),ids.length?cta('Practice set','list'):'' )+sm(saved?'Your bookmarked questions.':'Wrong answers, guesses and assisted attempts return here until solved independently.')+(ids.length?ids.map(id=>{
 const q=bank[id],e=latest().find(e=>e.id===id)
 return box(stack(sm(q.s),b(esc(q.t)),flex(btn('Solve again','one:'+id),e?btn('Explanation','view:'+st.events.indexOf(e)):'',btn(st.flags[id]?'Unsave':'Save','save:'+id))))}).join(''):para(saved?'Tap the bookmark on a question to save it.':'You have no pending mistakes.'))+(!saved?h('Recent attempts')+st.events.slice(-20).reverse().map((e,i)=>box(line(b(bank[e.id].s),btn(e.ok?'Correct':'Missed','view:'+(st.events.length-i-1))))).join(''):'')
}
function settings(){
 return title('Settings')+box(stack(h('My progress'),saveLabel(),btn(user?'Manage backup':'Connect with my code','progress')))+box(stack(h('Study plan'),flex(label('Exam date','<input id=date type=date value="'+esc(st.date)+'">'),label('Daily minutes',num('mins',st.minutes,360)),label('Target score',num('goal',st.goal,100))),label('Accent',select('theme',Object.keys(themes),st.theme)),cta('Apply settings','apply'),btn('Export progress','export')))+box(stack(h('About the question bank'),para('Independent English GAT practice. Difficulty labels are estimates. Digital math drills vary numerical inputs. Worksheet answers are supplied by the tutor and are self-graded. Your practice accuracy is not a predicted official score.'),btn('All tutor files','worksheets')))
}
function tutor(){return title('AI tutor')+chatBox()}
function chatBox(){return !user?box(stack(para('Connect your personal code to use the tutor. Lessons, hints and worked examples are available as a guest.'),cta('My progress','progress'))):box(stack(sm('Questions and recent chat context are sent to OpenAI. Check important answers. Up to 300 requests per month.'),...st.chat.slice(-8).map(m=>stack(b(m.from),para(esc(m.text)))),flex(...['Hint only','Explain simply','Show a shortcut','Similar example','Analyze my performance'].map(v=>btn(v,'prompt:'+v))),'<textarea id=msg maxlength=900 placeholder="Ask about a concept or solution"></textarea>',line(btn('Clear chat','clear'),cta('Ask tutor','send')),sm('<span id=status></span>')))}
async function send(){
 let text=$('msg').value.trim();if(!text||!user||st.run?.exam)return
 const uid=user.id,ctx=page==='Session'?bank[st.run.ids[st.run.pos]]:null
 let context=ctx?ctx.t+' '+ctx.options.join(' / ')+' Chosen: '+(ctx.options[answer().pick]||'none')+' Solution: '+ctx.why:''
 let summary=text.includes('performance')?JSON.stringify(stats()):''
 const body=[st.chat.slice(-2).map(m=>m.text.slice(0,320)).join('\n'),context,summary,text].join('\n')
 const el=$('status');if(el.dataset.busy)return;el.dataset.busy='1';el.textContent='Thinking…'
 try{
 
 const res=await fetch('/api/tutor',{method:'POST',headers:{'Content-Type':'application/json','X-Qudrat':'1'},body:JSON.stringify({text:body})})
 const out=await res.json();if(!res.ok)throw Error(out.error)
 if(user?.id!==uid)return
 st.chat=[...st.chat,{from:'You',text},{from:'Tutor',text:out.reply}].slice(-40);save()
 if(page==='Session'&&modal.open)pop('AI tutor',chatBox());if(page==='AI tutor'){render();window.scrollTo(0,document.body.scrollHeight)}
 }catch(e){el.textContent=e.message}finally{delete el.dataset.busy}
}
function move(pos){const r=st.run;if(pos<r.begin||pos>=r.end)return;timeSpent();r.pos=pos;save();modal.close();render();scrollTo(0,0)}
function grid(){
 let r=st.run
 pop('Question grid',sm('✓ Answered · ⚑ Flagged')+flex(...r.answers.slice(r.begin,r.end).map((a,i)=>btn((r.begin+i+1)+(a.pick!=null?' ✓':'')+(a.flag?' ⚑':''),'jump:'+(r.begin+i),r.pos===r.begin+i?'chosen':'')))+(r.delayed?cta('Submit section','finish'):'')+(r.exam?btn('End exam early','endExam'):''))
}
async function act(action){
 let [op,v,w]=action.split(':'),r=st.run,a=r&&answer(),q=r&&bank[r.ids[r.pos]]
 const id=Number(v)
 if(r?.exam&&page!=='Session')return go('Session')
 if(r?.exam&&['go','menu','ask','hint','worksheets','view','save'].includes(op))return
 switch(op){
 case 'go':if(document.fullscreenElement)document.exitFullscreen();if(v==='Session'&&!r)return go('Home');if(v==='Session'&&r)r.at=Date.now();return go(v)
 case 'close':modal.close();modal.replaceChildren();return
 case 'menu':return pop('Menu',links())
 case 'fold':fold=!fold;break
 case 'focus':focus=!focus;if(focus)document.documentElement.requestFullscreen?.().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen();break
 case 'placement':lastResult=placements()[id];return go('Results')
 case 'sheet':location.href='/worksheets.html#'+id;return
 case 'target':return createRun('Targeted practice',{ids:signals(lastResult||st.last).filter(x=>x.misses).flatMap(x=>poolFor(x.s).map(q=>q.id))})
 case 'worksheets':location.href='/worksheets.html';return
 case 'start':return setup(v,false)
 case 'exam':return setup(v,true)
 case 'begin':return createRun(v,{s:$('skill').value==='All skills'?'':$('skill').value,g:$('group').value==='Mixed'?'':$('group').value,d:+$('level').value||0,fresh:$('fresh').checked,delay:$('fb')?.value==='End of set',exam:page==='Exams',count:Math.min(120,Math.max(1,Math.floor(+$('size')?.value||10))),mins:Math.min(180,Math.max(page==='Exams'?1:0,Math.floor(+$('minutes')?.value||0)))})
 case 'skill':case 'daily':return createRun(v,{s:v,count:Math.min(poolFor(v).length,op==='skill'?10:Math.max(1,Math.min(30,Math.ceil((st.minutes-Math.floor(st.events.filter(e=>e.date===today()).reduce((n,e)=>n+e.sec,0)/60))/2))))})
 case 'one':return createRun(bank[id].s,{ids:[id]})
 case 'similar':return createRun(bank[id].s,{ids:poolFor(bank[id].s).filter(x=>x.id!==id).map(x=>x.id),count:5})
 case 'list':{const ids=page==='Saved'?Object.keys(st.flags).map(Number):retry();return createRun(page,{ids,count:ids.length})}
 case 'pick':if(a.graded)return;if(a.elim){a.cross=a.cross.includes(id)?a.cross.filter(x=>x!==id):[...a.cross,id];if(a.pick===id)delete a.pick}else{a.pick=id;a.first??=id;a.cross=a.cross.filter(x=>x!==id)}break
 case 'conf':a.conf=v;break
 case 'cross':a.elim=!a.elim;break
 case 'flag':a.flag=!a.flag;break
 case 'hint':a.hint=true;break
 case 'ask':if(!a.graded&&user)a.hint=true;save();return pop('AI tutor',chatBox())
 case 'submit':return submit()
 case 'back':return move(r.pos-1)
 case 'next':if(!a.graded&&!r.delayed)return;if(r.pos+1===r.end){if(!r.delayed&&r.answers.some(a=>!a.graded))return move(r.answers.findIndex(a=>!a.graded));return finish()}return move(r.pos+1)
 case 'finish':return finish()
 case 'endExam':if(confirm('End the entire exam and grade unanswered questions as missed?')){r.end=r.ids.length;finish(true)}return
 case 'grid':return grid()
 case 'jump':return move(id)
 case 'cause':st.events[id].reason=w;save();if(modal.open)return act('view:'+id);break
 case 'report':lastResult=st.exams[id];return go('Results')
 case 'view':{let e=st.events[id],q=bank[e.id];return pop(q.s,promptView(q)+para('Your answer · '+esc(q.options[e.pick]??'Unanswered'))+feedbackView(q,e))}
 case 'save':if(st.flags[id])delete st.flags[id];else st.flags[id]=true;save();if(page==='Explorer')return search();break
 case 'issue':{let t=prompt('What seems wrong? Your flag will be saved in your study record.');if(t){st.issues[id]=t;save();alert('Flag saved locally.')}return}
 case 'lesson':lesson=v;return go('Lesson')
 case 'read':st.notes[lesson]={read:!st.notes[lesson]?.read,text:$('note').value};break
 case 'note':st.notes[lesson]={...st.notes[lesson],text:$('note').value};save();return pop('Note saved',sm(lesson))
 case 'vocab':return pop('Vocabulary',words.map(([w,a,z])=>box(b(w)+para(a+' · Opposite: '+z))).join(''))
 case 'formula':return pop('Formula library',skillNames.filter(s=>skills[s].group===Q).map(s=>box(b(s)+para(skills[s].rule))).join(''))
 case 'deck':{let interval=id?Math.min(60,(st.decks[w]?.interval||0)*2||1):0;st.decks[w]={interval,due:Date.now()+(id?interval*day:600000)};break}
 case 'days':chartDays=chartDays===30?7:chartDays===7?90:30;break
 case 'apply':st.theme=$('theme').value;st.date=$('date').value;st.minutes=Math.min(360,Math.max(1,Math.round(+$('mins').value)));st.goal=Math.min(100,Math.max(1,Math.round(+$('goal').value)));save();return go('Home')
 case 'export':{const link=document.createElement('a');link.download='Qudrat-'+today()+'.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(st)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);return}

 case 'progress':return progress()
 case 'connect':return connect()
 case 'sync':await pull();if(!st.run?.exam){render();progress()}return
 case 'merge':st=combine(st,guest());localWrite('guestMerged','1');save();await store.push();return go(st.run?.exam?'Session':'Home')
 case 'combine':case 'cloud':{
 if(!confirm('Use the cloud profile'+(op==='combine'?' with this device’s attempts added':'')+'? The current local copy will be archived.'))return
 try{const current=st;await store.choose(true,loadState);if(op==='combine'){st=combine(st,current);save();await store.push()}return go(st.run?.exam?'Session':'Home')}catch{return pop('Sync failed','Your local copy was kept. Please try again.')}}
 case 'logout':{
 await store.push()
 if(store.read().dirty||store.isBlocked())return pop('Sync pending','Please save your changes before disconnecting.')
 try{await requestSave('study','logout')}catch{return pop('Offline','Reconnect to sign out safely.')}
 for(const k of [archiveKey,store.key,store.key+'backup',archiveKey+'sheets',archiveKey+'sheetsbackup'])localStorage.removeItem(k)
 location.reload();return}
 case 'send':return send()
 case 'prompt':$('msg').value=v;return $('msg').focus()
 case 'clear':st.chat=[];save();if(modal.open)return pop('AI tutor',chatBox());break
 default:return
 }
 if(!['menu','fold','focus','sync','logout','local','days'].includes(op))save()
 render()
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t&&!t.disabled)act(t.dataset.a)})
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,textarea,select')||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='Enter'&&e.target.dataset.a&&e.target.tagName!=='BUTTON'){e.preventDefault();return act(e.target.dataset.a)}
 if(page!=='Session'||modal.open||e.repeat)return
 if(/^[abcd]$/i.test(e.key))act('pick:'+letters.indexOf(e.key.toUpperCase()))
 if(e.key==='Enter'&&!e.target.matches('button'))act(answer().graded||st.run.delayed?'next':'submit')
})
document.addEventListener('input',e=>{if(e.target.matches('#find,#which,#origin'))search()})
addEventListener('resize',()=>{if(phone!==(innerWidth<=900)){phone=!phone;render()}})

addEventListener('pagehide',()=>{if(page==='Session'&&st.run){timeSpent();save()}if(user)store.push()})
addEventListener('focus',async()=>{if(user&&page==='Home'&&!modal.open&&!st.run){await pull();render()}})
addEventListener('storage',e=>{if(e.key===archiveKey)location.reload();else if(e.key===store.key&&user){if(page==='Home'&&!modal.open){loadState(store.read().payload);render()}else notice('Reload this tab')}})
async function boot(){
 if(user)await pull()
 if(st.run?.exam)go('Session');else{if(st.run)st.run.at=null;render()}
}
boot()
