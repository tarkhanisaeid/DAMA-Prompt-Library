import {mkdir,readFile,writeFile,rm} from "node:fs/promises";
await rm("public",{recursive:true,force:true});await mkdir("public");
let html=await readFile("index.html","utf8");
html=html.replace("ویرایشگر محلی کتابخانه","مدیریت کتابخانه").replace("./admin.html","./manage.html").replace("نسخه آزمایشی عمومی","کتابخانه عمومی").replace("پرامپت‌ها پیش‌نویس هستند؛ نمونه‌های تصویری هنوز تأیید نشده‌اند.","فقط پرامپت‌های منتشرشده نمایش داده می‌شوند.").replace("fetch('./prompts.json')","fetch('/api/prompts')").replace("بارگذاری ناموفق بود. صفحه را از طریق سرور HTTP باز کنید.","بارگذاری کتابخانه ناموفق بود.");
html=html.replace("render()}catch", "render();const id=new URL(location.href).searchParams.get('id');if(id){const p=data.find(x=>x.id===id);if(p){$('search').value=id;render();$('grid').querySelector('button')?.click()}}}catch");
await writeFile("public/index.html",html);await writeFile("public/manage.html",await readFile("manage.html","utf8"));

await writeFile("public/production.html",(await readFile("production.html","utf8")).replace("load(\x27./prompts.json\x27)","load(\x27/api/prompts\x27)"));
