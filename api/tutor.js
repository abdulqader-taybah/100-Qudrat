const {service,publish}=require('../config.js')
module.exports=async(req,res)=>{
res.setHeader('Cache-Control','no-store')
const fail=(n,error)=>res.status(n).json({error})
if(req.method!=='POST')return fail(405,'POST required')
if(!process.env.OPENAI_API_KEY)return fail(503,'Tutor unavailable')
const text=req.body?.text
if(typeof text!=='string'||!text.trim()||Buffer.byteLength(text)>3200)return fail(400,'Please shorten the question.')
let authorization=req.headers.authorization
if(!authorization?.startsWith('Bearer '))return fail(401,'Sign in to ask the tutor.')
try{
const gate=await fetch(service+'/rest/v1/rpc/take_turn',{method:'POST',headers:{apikey:publish,authorization,'Content-Type':'application/json'},body:'{}'})
if(!gate.ok)return fail(401,'Sign in again to use the tutor.')
if(await gate.json()!==true)return fail(429,'Monthly tutor allowance reached. Lessons and explanations are still available.')
const result=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-4.1-mini',store:false,max_output_tokens:600,instructions:'Tutor English Saudi GAT only. Explain clearly in concise plain text. If asked for a hint, do not give the answer. Use short steps. Check arithmetic and note ambiguity. Never claim access to official live exam material.',input:text})})
if(!result.ok)return fail(503,'The AI provider is unavailable. Check the project key and API balance.')
const reply=(await result.json()).output.flatMap(o=>o.content||[]).find(c=>c.type==='output_text')?.text
if(!reply)return fail(503,'No explanation returned.')
res.json({reply})
}catch{return fail(503,'Tutor connection interrupted. Please try again.')}
}
