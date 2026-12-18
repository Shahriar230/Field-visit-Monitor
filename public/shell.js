let lang=localStorage.lang||'',page=location.hash.slice(1)||'overview',authMode='login';
const MENU={
 admin:[['overview','🏠','ড্যাশবোর্ড'],['executives','👥','এক্সিকিউটিভ ব্যবস্থাপনা'],['doctors','🩺','ডাক্তার ব্যবস্থাপনা'],['approvals','✅','নিবন্ধন অনুমোদন'],['activity','🗺','মার্কেটিং কার্যক্রম'],['reports','📊','রিপোর্ট ও বিশ্লেষণ'],['custom','🎨','অ্যাপ কাস্টমাইজেশন'],['roles','🔑','ভূমিকা ও অনুমতি'],['settings','⚙','সাধারণ সেটিংস'],['profile','👤','প্রোফাইল']],
 exec:[['overview','🏠','ড্যাশবোর্ড'],['visit','📍','ভিজিট'],['doctors','🩺','ডাক্তার ডিরেক্টরি'],['history','🕘','ভিজিট ইতিহাস'],['performance','📈','পারফরম্যান্স'],['reports','📄','রিপোর্ট'],['profile','👤','প্রোফাইল']],
 doctor:[['overview','🏠','ড্যাশবোর্ড'],['info','📋','পেশাগত তথ্য'],['visits','🕘','ভিজিট ইতিহাস'],['profile','👤','অ্যাকাউন্ট']]};
const RULES={
 admin:[['kpis','overview'],['datebar','activity'],['দৈনিক সারাংশ','overview reports'],['লাইভ','activity'],['ভিজিট রিপোর্ট','activity'],['TA/DA','reports'],['ডাক্তার ডাটাবেস','doctors'],['রেফার ও কমিশন','reports'],['রিপোর্ট','reports'],['অ্যাকাউন্ট সম্পাদনা','executives'],['নতুন লগইন','executives']],
 exec:[['চালু ভিজিট','overview visit'],['নতুন ভিজিট','visit'],['আমার রেফার','performance reports'],['আমার TA/DA','performance reports']],doctor:[]};
const EN={'ড্যাশবোর্ড':'Dashboard','এক্সিকিউটিভ ব্যবস্থাপনা':'Executive Management','ডাক্তার ব্যবস্থাপনা':'Doctor Management','নিবন্ধন অনুমোদন':'Registration Approvals','মার্কেটিং কার্যক্রম':'Marketing Activity','রিপোর্ট ও বিশ্লেষণ':'Reports & Analytics','অ্যাপ কাস্টমাইজেশন':'Customization','ভূমিকা ও অনুমতি':'Roles & Permissions','সাধারণ সেটিংস':'General Settings','প্রোফাইল':'Profile','লগআউট':'Logout','ভিজিট':'Visit','ডাক্তার ডিরেক্টরি':'Doctor Directory','ভিজিট ইতিহাস':'Visit History','পারফরম্যান্স':'Performance','রিপোর্ট':'Reports','পেশাগত তথ্য':'Professional Info','অ্যাকাউন্ট':'Account','লগইন':'Login','নিবন্ধন':'Register','প্রবেশ করুন':'Sign in','পাসওয়ার্ড ভুলে গেছেন?':'Forgot password?','সংরক্ষণ':'Save','সংরক্ষণ করুন':'Save','অনুমোদন':'Approve','প্রত্যাখ্যান':'Reject','মুছুন':'Delete','সক্রিয়':'Active','নিষ্ক্রিয়':'Inactive','অপেক্ষমাণ':'Pending','অনুমোদিত':'Approved','বাতিল':'Rejected','নাম':'Name','ফোন':'Phone','এলাকা':'Area','অবস্থা':'Status','তারিখ':'Date','টেস্ট':'Tests','কমিশন':'Commission','টার্গেট':'Target','এক্সিকিউটিভ':'Executive','ডাক্তার':'Doctor','ইমেইল':'Email','খুঁজুন':'Search','লাইভ ম্যাপ ও রুট':'Live Map & Routes','এক্সিকিউটিভ তালিকা':'Executives','ডাক্তার অ্যাকাউন্ট':'Doctor Accounts','অনুমোদনের অপেক্ষায়':'Awaiting Approval','মার্কেটিং এক্সিকিউটিভ':'Marketing Executive','ইমেইল / ফোন / ইউজারনেম':'Email / phone / username','পাসওয়ার্ড':'Password','পূর্ণ নাম':'Full name','মোবাইল নম্বর':'Mobile number','ইমেইল ঠিকানা':'Email address','পাসওয়ার্ড নিশ্চিত করুন':'Confirm password','নিয়োগকৃত এলাকা':'Assigned area','বিশেষত্ব':'Specialization','কর্মস্থল':'Workplace','এক্সিকিউটিভ নিবন্ধন':'Executive Registration','ডাক্তার নিবন্ধন':'Doctor Registration','ব্যক্তিগত প্রোফাইল':'My Profile','পাসওয়ার্ড পরিবর্তন':'Change password','বর্তমান পাসওয়ার্ড':'Current password','মাসিক টার্গেট':'Monthly target','নতুন ভিজিট':'New visit','চালু ভিজিট':'Active visit','আমার এলাকা':'My area','সাধারণ সেটিংস ':'Settings','ডিফল্ট ভাষা':'Default language','রং, লোগো':'Colours, logo','প্রধান রং':'Primary colour','দ্বিতীয় রং':'Secondary colour','ব্যাকগ্রাউন্ড':'Background','লেখার রং':'Text colour','ফন্ট':'Font','লোগো':'Logo','প্রিভিউ বাতিল':'Cancel preview','ডিফল্টে ফিরুন':'Reset to default','ভূমিকা বদলান':'Change role','সুবিধা':'Feature'};
function tr(root){
 if(lang!=='en')return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const k=n.nodeValue.trim();if(EN[k])n.nodeValue=n.nodeValue.replace(k,EN[k])}
 root.querySelectorAll('[placeholder]').forEach(e=>{if(EN[e.placeholder])e.placeholder=EN[e.placeholder]});
}
function go(p){page=p;history.replaceState(null,'','#'+p);paint(brand);assign();nav();window.map?.invalidateSize?.()}
function assign(){
 const R=RULES[S.user.role]||[];
 document.querySelectorAll('#app section,#app .kpis').forEach(el=>{
  if(el.dataset.p===undefined){const k=el.classList.contains('kpis')?'kpis':el.querySelector('#day')?'datebar':el.querySelector('h2')?.textContent.trim()||'';el.dataset.p=(R.find(r=>k.startsWith(r[0]))||['',''])[1]}
  el.hidden=!el.dataset.p.split(' ').includes(page);
 });
 if(typeof map!=='undefined')map?.invalidateSize?.();
}
function nav(){
 const m=MENU[S.user.role],pend=S.user.role==='admin'?S.accounts.filter(a=>a.status==='pending'||a.reset_req).length:0;
 $('#nav').hidden=false;
 $('#nav').innerHTML=`<div class="tg">${esc(brand.tagline)}</div>`+m.map(([id,ic,l])=>`<a data-go="${id}" class="${id===page?'on':''}">${ic} ${l}${id==='approvals'&&pend?` <span class="badge" style="background:#dc2626">${pend}</span>`:''}</a>`).join('')+'<a data-go="logout">🚪 লগআউট</a>';
 $('#pg').textContent=(m.find(x=>x[0]===page)||m[0])[2];tr($('#nav'));tr($('#pg'));
}
function profileSection(){
 const u=S.user,d=S.doctor,f=(n,p,v,t='text')=>`<label>${p}<input name="${n}" type="${t}" value="${esc(v)}"></label>`;
 $('#app').insertAdjacentHTML('beforeend',`<section data-p="profile"><h2>ব্যক্তিগত প্রোফাইল</h2><form id="pf">${f('name','পূর্ণ নাম',u.name)}${f('phone','মোবাইল নম্বর',u.phone)}${f('email','ইমেইল ঠিকানা',u.email,'email')}${d?f('specialty','বিশেষত্ব',d.specialty)+f('workplace','কর্মস্থল',d.address):''}${u.role==='exec'?`<p>নিয়োগকৃত এলাকা: <b>${esc(u.area)||'—'}</b></p>`:''}<button>সংরক্ষণ</button></form></section>
 <section data-p="profile"><h2>পাসওয়ার্ড পরিবর্তন</h2><form id="pw"><input name="old" type="password" placeholder="বর্তমান পাসওয়ার্ড" required><input name="new" type="password" placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)" required><button>পরিবর্তন করুন</button></form></section>`);
 form('#pf','profile');form('#pw','passwd');
}
function execExtras(){
 const me=S.user,mine=S.doctors.filter(d=>d.exec_id===me.id);
 $('#app').insertAdjacentHTML('beforeend',`<section data-p="overview"><h2>আমার এলাকা</h2><p><b>${esc(me.area)||'—'}</b> · ${bn(mine.length)} জন ডাক্তার/প্রতিষ্ঠান আপনার দায়িত্বে</p></section>
 <section data-p="doctors"><h2>ডাক্তার ডিরেক্টরি</h2><input id="dq" placeholder="খুঁজুন">${table(['নাম','ধরন','বিশেষত্ব','ঠিকানা','সময়','আমার'],S.doctors.map(d=>[...[d.name,d.kind,d.specialty,d.address,d.hours].map(esc),d.exec_id===me.id?'✓':'']))}</section>
 <section data-p="history"><h2>ভিজিট ইতিহাস</h2>${table(['তারিখ','স্থান','ইন–আউট','নোট'],S.history.map(v=>[v.day,esc(doc(v.doctor_id).name),`${tm(v.in_at)}–${tm(v.out_at)}`,esc(v.notes)]))}</section>`);
 $('#dq').oninput=e=>[...$('#dq').nextElementSibling.rows].forEach((r,i)=>r.hidden=i>0&&!r.textContent.includes(e.target.value));
}
function render(){
 ({admin:adminView,exec:()=>{execView();execExtras()},doctor:doctorView})[S.user.role]();
 profileSection();assign();nav();tr($('#app'));$('#lg').textContent=lang==='en'?'বাংলা':'English';
}
async function load(day=S?.day){
 S=await api('state'+(day&&S?.user.role==='admin'?'?day='+day:''));
 if(!MENU[S.user.role].some(m=>m[0]===page))page='overview';
 $('#who').textContent=S.user.name;render();
}
function logout(){localStorage.removeItem('token');token='';S=null;page='overview';authPage('login')}
function post(sel,route,after){
 const f=$(sel);f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button');b.disabled=true;
  try{await after(await api(route,Object.fromEntries(new FormData(f))))}catch(x){say(x.message)}b.disabled=false};
}
function authPage(mode=authMode){
 authMode=mode;$('#nav').hidden=true;$('#pg').textContent='';$('#who').textContent='';
 const i=(n,p,t='text',r=true)=>`<input name="${n}" type="${t}" placeholder="${p}" ${r?'required':''}>`;
 const pw=i('password','পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)','password')+i('confirm','পাসওয়ার্ড নিশ্চিত করুন','password');
 const base=i('name','পূর্ণ নাম')+i('phone','মোবাইল নম্বর','tel')+i('email','ইমেইল ঠিকানা','email');
 const tabs='<p><button class="sm" data-m="login">লগইন</button> <button class="sm" data-m="reg">নিবন্ধন</button></p>';
 const V={
  setup:`<h2>প্রথম সেটআপ: সুপার অ্যাডমিন তৈরি করুন</h2><form id="f">${base}${pw}<button>তৈরি করুন</button></form>`,
  login:`${tabs}<h2>${esc(brand.welcome)}</h2><p>${esc(brand.tagline)}</p><form id="f">${i('username','ইমেইল / ফোন / ইউজারনেম')}${i('password','পাসওয়ার্ড','password')}<button>প্রবেশ করুন</button></form><p><a href="#" data-m="forgot">পাসওয়ার্ড ভুলে গেছেন?</a></p>`,
  forgot:`${tabs}<h2>পাসওয়ার্ড রিসেট</h2><form id="f">${i('email','ইমেইল ঠিকানা','email')}<button>অনুরোধ পাঠান</button></form><p>অ্যাডমিন আপনাকে নতুন পাসওয়ার্ড দেবেন।</p>`,
  reg:`${tabs}<div class="cols"><section><h2>এক্সিকিউটিভ নিবন্ধন</h2><form id="re"><input type="hidden" name="role" value="exec">${base}${i('area','নিয়োগকৃত এলাকা','text',false)}${pw}<button>নিবন্ধন করুন</button></form></section>
   <section><h2>ডাক্তার নিবন্ধন</h2><form id="rd"><input type="hidden" name="role" value="doctor">${i('name','পূর্ণ নাম')}${i('bmdc','BMDC রেজিস্ট্রেশন নম্বর','text',false)}${i('specialty','বিশেষত্ব')}${i('workplace','কর্মস্থল / হাসপাতাল / চেম্বার')}${i('phone','মোবাইল নম্বর','tel')}${i('email','ইমেইল ঠিকানা','email')}${pw}<button>নিবন্ধন করুন</button></form></section></div>`};
 const m=brand.setup?'setup':mode;
 $('#app').innerHTML=`<section style="max-width:${m==='reg'?'900':'400'}px;margin:30px auto" data-p="x">${V[m]}</section>`;
 const s=r=>{token=r.token;localStorage.token=token;return load()};
 if(m==='setup')post('#f','setup',async r=>{await s(r);brand.setup=false});
 if(m==='login')post('#f','login',s);
 if(m==='forgot')post('#f','resetreq',()=>say('অনুরোধ পাঠানো হয়েছে। অ্যাডমিন যোগাযোগ করবেন।'));
 if(m==='reg')for(const id of ['#re','#rd'])post(id,'register',async()=>{say('নিবন্ধন জমা হয়েছে। অ্যাডমিন অনুমোদন করলে লগইন করতে পারবেন।');authPage('login')});
 $('#app').onclick=e=>{const b=e.target.closest('[data-m]');if(b){e.preventDefault();authPage(b.dataset.m)}};
 tr($('#app'));$('#lg').textContent=lang==='en'?'বাংলা':'English';
}
async function start(){
 if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
 addEventListener('offline',()=>say('আপনি অফলাইনে আছেন। চেক-ইন ও জমা দেওয়া যাবে না।'));
 document.body.dataset.theme=localStorage.theme||'';
 $('#th').onclick=()=>{localStorage.theme=document.body.dataset.theme==='dark'?'':'dark';document.body.dataset.theme=localStorage.theme};
 $('#lg').onclick=()=>{lang=lang==='en'?'bn':'en';localStorage.lang=lang;S?render():authPage()};
 $('#nav').onclick=e=>{const a=e.target.closest('[data-go]');if(a)a.dataset.go==='logout'?logout():go(a.dataset.go)};
 await applyBrand();if(!lang)lang=brand.lang||'bn';
 token?load().catch(e=>{authPage();say(e.message)}):authPage();
}
