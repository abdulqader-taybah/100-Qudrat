const {service,publish}=require('./config.js')
async function owner(req,res,area,login=false){
 res.setHeader('Cache-Control','private, no-store')
 if(req.method!=='POST'||req.headers['x-qudrat']!=='1'||(req.headers.origin&&req.headers.origin!=='https://'+req.headers.host)){
 res.status(403).json({error:'Open the app to continue.'});return}
 const proof=login?String(req.body.code||'').trim().toLowerCase():(req.headers.cookie||'').match(/(?:^|; *)__Host-qprogress=([a-f0-9]{32})(?:;|$)/)?.[1]
 if(!/^[a-f0-9]{32}$/.test(proof||'')){res.status(401).json({error:'Enter your personal code.'});return}
 try{
 const args={proof,area_name:area}
 if(!login&&area!=='tutor'&&req.body.action==='save'){
 args.expected=req.body.rev;args.document=req.body.payload
 }
 const result=await fetch(service+'/rest/v1/rpc/personal_progress',{method:'POST',headers:{apikey:publish,'Content-Type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(12000)})
 if(!result.ok)throw Error()
 const data=await result.json()
 if(data.denied){res.status(401).json({error:'Check your personal code.'});return}
 if(login)res.setHeader('Set-Cookie','__Host-qprogress='+proof+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=31536000')
 return data
 }catch{res.status(503).json({error:'Cloud unavailable. Your local copy is still here.'})}
}
module.exports=owner
