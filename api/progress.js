const owner=require('../owner.js')
module.exports=async(req,res)=>{
 if(req.body?.action==='logout'&&req.method==='POST'&&req.headers['x-qudrat']==='1'&&req.headers.origin==='https://'+req.headers.host){
 res.setHeader('Set-Cookie','__Host-qprogress=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0')
 return res.json({ok:true})
 }
 const data=await owner(req,res,req.body?.area==='sheets'?'sheets':'study',req.body?.action==='login')
 if(data)res.status(data.conflict?409:200).json(data)
}
