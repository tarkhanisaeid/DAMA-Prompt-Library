// Fallback for REST Worker uploads using the exact production HTML build.
import {mkdir,readFile,writeFile,copyFile} from "node:fs/promises";
import "./build.mjs";
const out=".direct-worker";
await mkdir(out,{recursive:true});
const pages={};
for(const name of ["index.html","manage.html","production.html","assets.html","asset-manage.html","brand-studio.html"]){pages["/"+name]=await readFile("public/"+name,"utf8")}
pages["/"]=pages["/index.html"];
let code=await readFile("worker.mjs","utf8");
const marker="return env.ASSETS.fetch(req);";
if(!code.includes(marker))throw Error("Static dispatch changed; update direct builder");
code=code.replace(marker,"return servePage(req);");
code+="\nconst pages="+JSON.stringify(pages)+";\n";
code+="function servePage(req){const path=new URL(req.url).pathname;const page=Object.hasOwn(pages,path)?pages[path]:null;if(!page)return new Response('Not found',{status:404});if(!['GET','HEAD'].includes(req.method))return new Response('Method not allowed',{status:405});return new Response(req.method==='HEAD'?null:page,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}})}\n";
await writeFile(out+"/worker.mjs",code);
for(const f of ["assets.mjs","creative-assets.mjs"])await copyFile(f,out+"/"+f);
