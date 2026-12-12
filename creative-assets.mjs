const json=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
const categories=['brand','cover','poster','template','raw','example','editable','motion','document'];
const idok=x=>typeof x==='string'&&/^[A-Za-z0-9-]{1,80}$/.test(x);
const urlok=x=>{try{const u=new URL(x);return typeof x==='string'&&x.length<=4096&&u.protocol==='https:'&&!u.username&&!u.password}catch{return false}};
const str=(x,n)=>typeof x==='string'&&x.length<=n;
const fields=['id','title','category','description','source_url','preview_url','provenance','rights_status','visibility','status','prompt_id','version'];
const publicFields="id,title,category,description,source_url,preview_url,CASE WHEN EXISTS(SELECT 1 FROM prompts WHERE prompts.id=creative_assets.prompt_id AND prompts.status='published') THEN prompt_id ELSE NULL END AS prompt_id,version";
const filter="visibility='public' AND status='approved' AND rights_status='cleared'";
export function validAsset(p){return !!(p&&idok(p.id)&&str(p.title,250)&&p.title.trim()&&categories.includes(p.category)&&str(p.description,5000)&&urlok(p.source_url)&&(p.preview_url===null||urlok(p.preview_url))&&str(p.provenance,2000)&&['unknown','cleared','restricted'].includes(p.rights_status)&&['internal','public'].includes(p.visibility)&&['draft','approved','archived'].includes(p.status)&&(p.prompt_id===null||idok(p.prompt_id))&&Number.isSafeInteger(p.version)&&p.version>=0&&(p.visibility!=='public'||(p.status==='approved'&&p.rights_status==='cleared')))}
export async function creativeAssets(req,env,admin=false){
 const url=new URL(req.url),path=url.pathname;
 if(!admin){
  if(req.method!=='GET')return json({error:'Method'},405);
  if(path==='/api/assets'){
   const prompt=url.searchParams.get('prompt_id');
   if(prompt!==null&&!idok(prompt))return json({error:'Invalid prompt ID'},400);
   const condition=prompt!==null?" AND prompt_id=? AND EXISTS(SELECT 1 FROM prompts WHERE prompts.id=creative_assets.prompt_id AND prompts.status='published')":"";
   let query=env.DB.prepare('SELECT '+publicFields+' FROM creative_assets WHERE '+filter+condition+' ORDER BY updated_at DESC LIMIT 500');
   if(prompt!==null)query=query.bind(prompt);
   const r=await query.all();return json(r.results)
  }
  const id=path.slice('/api/assets/'.length);if(!idok(id))return json({error:'Not found'},404);
  const r=await env.DB.prepare('SELECT '+publicFields+' FROM creative_assets WHERE id=? AND '+filter).bind(id).first();return r?json(r):json({error:'Not found'},404)
 }
 if(req.method==='GET'){const r=await env.DB.prepare('SELECT * FROM creative_assets ORDER BY updated_at DESC LIMIT 500').all();return json(r.results)}
 if(req.method!=='PUT')return json({error:'Method'},405);
 if(!req.headers.get('Content-Type')?.includes('application/json'))return json({error:'JSON required'},415);
 const raw=await req.text();if(raw.length>50000)return json({error:'Too large'},413);
 let p;try{p=JSON.parse(raw)}catch{return json({error:'Invalid JSON'},400)}
 if(!validAsset(p))return json({error:'Invalid asset or publication rights'},400);
 if(p.prompt_id){const linked=await env.DB.prepare('SELECT id FROM prompts WHERE id=?').bind(p.prompt_id).first();if(!linked)return json({error:'Unknown prompt'},400)}
 const old=await env.DB.prepare('SELECT version FROM creative_assets WHERE id=?').bind(p.id).first();
 if(p.version!==(old?.version||0))return json({error:'Version conflict'},409);
 const next=Object.fromEntries(fields.map(k=>[k,p[k]]));next.version++;
 const values=fields.map(k=>next[k]);
 const write=old?env.DB.prepare('UPDATE creative_assets SET '+fields.slice(1).map(k=>k+'=?').join(',')+',updated_at=CURRENT_TIMESTAMP WHERE id=? AND version=?').bind(...values.slice(1),p.id,p.version):env.DB.prepare('INSERT INTO creative_assets('+fields.join(',')+') VALUES('+fields.map(()=>'?').join(',')+')').bind(...values);
 try{await env.DB.batch([write,env.DB.prepare('INSERT INTO creative_asset_history(asset_id,version,snapshot) VALUES(?,?,?)').bind(p.id,next.version,JSON.stringify(next))])}catch{return json({error:'Write conflict or database failure'},409)}
 return json(next,old?200:201)
}
