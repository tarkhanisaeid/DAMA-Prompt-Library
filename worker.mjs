import {creativeAssets} from "./creative-assets.mjs";
import {upload,image} from "./assets.mjs";
const json=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
const decode=r=>({...r,examples:JSON.parse(r.examples)});
function valid(p){return p&&typeof p.id==="string"&&/^[A-Za-z0-9-]{1,80}$/.test(p.id)&&["title","category","prompt"].every(k=>typeof p[k]==="string"&&p[k].trim()&&p[k].length<20000)&&["image","video"].includes(p.kind)&&["draft","published","archived"].includes(p.status)&&Array.isArray(p.examples)&&p.examples.length<=8&&p.examples.every(x=>{try{return typeof x==="string"&&new URL(x).protocol==="https:"}catch{return false}})}
async function authorized(req,env){if(!env.ADMIN_TOKEN||env.ADMIN_TOKEN.length<32)return false;const v=req.headers.get("Authorization")||"";const enc=new TextEncoder();const [a,b]=await Promise.all([v,"Bearer "+env.ADMIN_TOKEN].map(s=>crypto.subtle.digest("SHA-256",enc.encode(s))));let diff=0;const x=new Uint8Array(a),y=new Uint8Array(b);for(let i=0;i<x.length;i++)diff|=x[i]^y[i];return diff===0}
export default {async fetch(req,env){const u=new URL(req.url),path=u.pathname;try{
if(path.startsWith("/api/bale/"))return json({error:"Direct Bale integration disabled"},404);
if(path==="/api/assets"||path.startsWith("/api/assets/"))return await creativeAssets(req,env);
if(path.startsWith("/api/images/"))return await image(req,env);
if(!path.startsWith("/api/"))return env.ASSETS.fetch(req);
if(path==="/api/prompts"&&req.method==="GET"){const r=await env.DB.prepare("SELECT * FROM prompts WHERE status='published' ORDER BY id").all();return json(r.results.map(decode))}
if(path.startsWith("/api/prompts/")&&req.method==="GET"){const id=decodeURIComponent(path.slice(13));const r=await env.DB.prepare("SELECT * FROM prompts WHERE id=? AND status='published'").bind(id).first();return r?json(decode(r)):json({error:"Not found"},404)}
if(!path.startsWith("/api/admin/"))return json({error:"Not found"},404);
if(!await authorized(req,env))return json({error:"Unauthorized"},401);
if(path==="/api/admin/assets")return await creativeAssets(req,env,true);
if(path==="/api/admin/images")return await upload(req,env);
if(path==="/api/admin/bale/publish")return json({error:"Use future AUTONET integration"},503);
if(path==="/api/admin/prompts"&&req.method==="GET"){const r=await env.DB.prepare("SELECT * FROM prompts ORDER BY id").all();return json(r.results.map(decode))}
if(path==="/api/admin/prompts"&&req.method==="PUT"){if(!req.headers.get("Content-Type")?.includes("application/json"))return json({error:"JSON required"},415);const raw=await req.text();if(raw.length>100000)return json({error:"Too large"},413);let p;try{p=JSON.parse(raw)}catch{return json({error:"Invalid JSON"},400)}if(!valid(p))return json({error:"Invalid prompt"},400);if(p.status==="published"&&!p.examples.length)return json({error:"Example required before publication"},400);
const old=await env.DB.prepare("SELECT * FROM prompts WHERE id=?").bind(p.id).first();const expected=old?.version||0;if(p.version!==expected)return json({error:"Version conflict"},409);const next=expected+1;const snapshot={id:p.id,title:p.title,category:p.category,kind:p.kind,prompt:p.prompt,examples:p.examples,status:p.status,version:next};
const write=old?env.DB.prepare("UPDATE prompts SET title=?,category=?,kind=?,prompt=?,examples=?,status=?,version=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND version=?").bind(p.title,p.category,p.kind,p.prompt,JSON.stringify(p.examples),p.status,next,p.id,expected):env.DB.prepare("INSERT INTO prompts(id,title,category,kind,prompt,examples,status,version) VALUES(?,?,?,?,?,?,?,?)").bind(p.id,p.title,p.category,p.kind,p.prompt,JSON.stringify(p.examples),p.status,next);
try{await env.DB.batch([env.DB.prepare("INSERT INTO prompt_history(id,version,snapshot) VALUES(?,?,?)").bind(p.id,next,JSON.stringify(snapshot)),write])}catch{return json({error:"Write conflict or database failure"},409)}return json(snapshot)}
return json({error:"Not found"},404)
}catch{return json({error:"Request failed"},500)}}};
