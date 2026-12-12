import {mkdir,readFile,writeFile,rm} from "node:fs/promises";
await rm("public",{recursive:true,force:true});await mkdir("public");
let html=await readFile("index.html","utf8");
html=html.replace("ویرایشگر محلی کتابخانه","مدیریت کتابخانه").replace("./admin.html","./manage.html").replace("نسخه آزمایشی عمومی","کتابخانه عمومی").replace("پرامپت‌ها پیش‌نویس هستند؛ نمونه‌های تصویری هنوز تأیید نشده‌اند.","فقط پرامپت‌های منتشرشده نمایش داده می‌شوند.").replace("fetch('./prompts.json')","fetch('/api/prompts')").replace("بارگذاری ناموفق بود. صفحه را از طریق سرور HTTP باز کنید.","بارگذاری کتابخانه ناموفق بود.");
await writeFile("public/index.html",html);await writeFile("public/manage.html",await readFile("manage.html","utf8"));

const seed=JSON.parse(await readFile("prompts.json","utf8")).map(({id,title,category,kind,prompt,status,version})=>({id,title,category,kind,prompt,status,version:version||1}));
const production=(await readFile("production.html","utf8")).replace('<script type="module">','<script id="productionSeed" type="application/json">'+JSON.stringify(seed).replaceAll('<','\\u003c')+'</script><script type="module">');
await writeFile("public/production.html",production);

for(const name of ["assets.html","asset-manage.html"])await writeFile("public/"+name,await readFile(name,"utf8"));

const brand=JSON.parse(await readFile("production/BRAND-RECIPES.json","utf8"));
const studio=(await readFile("brand-studio.html","utf8")).replace('<script id="brandSeed" type="application/json"></script>','<script id="brandSeed" type="application/json">'+JSON.stringify(brand).replaceAll('<','\\u003c')+'</script>');
await writeFile("public/brand-studio.html",studio);
