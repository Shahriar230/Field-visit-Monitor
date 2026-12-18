let S,token=localStorage.token;
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const bn=n=>Number(n).toLocaleString(lang==='en'?'en-US':'bn-BD');
const tm=t=>t?new Date(t).toLocaleTimeString(lang==='en'?'en-US':'bn-BD',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Dhaka'}):'—';
const sum=(a,k)=>a.reduce((s,x)=>s+x[k],0);
const doc=id=>S.doctors.find(d=>d.id===id)||{};
const ST=Object.fromEntries([['pending','অপেক্ষমাণ','#d97706'],['approved','অনুমোদিত','#15803d'],['rejected','বাতিল','#dc2626']].map(([k,t,c])=>[k,`<span class="badge" style="background:${c}">${t}</span>`]));
const FONTS=['Noto Sans Bengali','Hind Siliguri','Baloo Da 2','Tiro Bangla','system-ui'];
const DEF={primary:'#6d28d9',secondary:'#db2777',accent:'#f59e0b',bg:'#f5f3ff',text:'#14282b',title:'ফিল্ড ভিজিট মনিটর',welcome:'স্বাগতম',tagline:'ডায়াগনস্টিক সেন্টার ম্যানেজমেন্ট',size:'16',font:'Noto Sans Bengali',logo:'',lang:'bn'};
let brand={...DEF};
function paint(b){
 const r=document.documentElement.style;
 for(const [k,v] of [['p',b.primary],['s',b.secondary],['a',b.accent],['bg',b.bg],['t',b.text]])r.setProperty('--'+k,v);
 r.fontSize=b.size+'px';
 const id='f'+b.font.replace(/\W/g,'');
 if(b.font!=='system-ui'&&!document.getElementById(id)){const l=document.createElement('link');l.id=id;l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+b.font.replace(/ /g,'+')+':wght@400;700&display=swap';document.head.append(l)}
 document.body.style.fontFamily=`"${b.font}",system-ui,sans-serif`;
 document.title=b.title;$('#title').textContent=b.title;$('#logo').src=b.logo||'icon-192.png';
}
async function applyBrand(){try{brand={...DEF,...await(await fetch('/api/brand')).json()}}catch{}paint(brand)}
const table=(h,r)=>r.length?`<table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${r.map(c=>`<tr>${c.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table>`:'<p>এখনো কোনো তথ্য নেই।</p>';
function say(t){const m=$('#msg');m.textContent=t;m.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>m.hidden=true,5000)}
async function api(name,body){
 let r;try{r=await fetch('/api/'+name,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token},body:body&&JSON.stringify(body)})}
 catch{throw Error('ইন্টারনেট সংযোগ নেই। সংযোগ পেলে আবার চেষ্টা করুন।')}
 const j=await r.json();if(r.status===401&&name!=='login')logout();if(!r.ok)throw Error(j.error);return j;
}
const locate=()=>new Promise((ok,no)=>{
 if(!navigator.geolocation)return no(Error('এই ডিভাইসে GPS নেই'));
 navigator.geolocation.getCurrentPosition(p=>ok({lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy}),
 e=>no(Error(e.code===1?'লোকেশন অনুমতি বন্ধ। ব্রাউজারের সাইট সেটিংস থেকে Location চালু করুন।':'লোকেশন পাওয়া যায়নি। GPS চালু করে খোলা জায়গায় চেষ্টা করুন।')),{enableHighAccuracy:true,timeout:15000,maximumAge:0});
});
async function photo(file){
 if(!file?.size)return null;const i=await createImageBitmap(file),k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');
 c.width=i.width*k;c.height=i.height*k;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.7);
}
function form(id,name,needsGps){
 const f=$(id);if(f)f.onsubmit=async e=>{
  e.preventDefault();const btn=f.querySelector('button');btn.disabled=true;
  try{const d=Object.fromEntries(new FormData(f));
   for(const k of ['photo','card','receipt','logo'])if(k in d)d[k]=await photo(d[k]);
   await api(name,needsGps?{...d,...await locate()}:d);say('সংরক্ষণ হয়েছে');await load();
  }catch(x){say(x.message);btn.disabled=false}
 };
}
