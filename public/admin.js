let map;
function adminView(){
 const name=id=>esc(S.users.find(u=>u.id===id)?.name);
 const sumRows=S.users.map(u=>{const v=S.visits.filter(x=>x.exec_id===u.id&&x.day===S.day),r=S.referrals.filter(x=>x.exec_id===u.id);
  return [esc(u.name),bn(v.length),bn(v.filter(x=>x.is_new).length),tm(v[0]?.in_at),tm(v.at(-1)?.out_at),v.length?bn(Math.round(v.filter(x=>x.out_at).length/v.length*100))+'%':'—',`${bn(sum(r,'tests'))}/${bn(u.target)}`,'৳'+bn(sum(r,'commission'))]});
 const pics=(...a)=>a.filter(Boolean).map(s=>`<a download="photo.jpg" href="${s}"><img src="${s}" width="44" alt="প্রমাণ ছবি"></a>`).join(' ');
 $('#app').innerHTML=`<div class="kpis"><div>আজকের ভিজিট<b>${bn(S.visits.filter(v=>v.day===S.day).length)}</b></div><div>মাসের রেফার<b>${bn(sum(S.referrals,'tests'))}</b></div><div>অনুমোদিত খরচ<b>৳${bn(sum(S.expenses.filter(e=>e.status==='approved'),'amount'))}</b></div></div><section><input type="date" id="day" value="${S.day}"><button class="sm" id="csv">CSV ডাউনলোড</button> <button class="sm" onclick="print()">প্রিন্ট</button> <button class="sm" onclick="load()">রিফ্রেশ</button></section>
 <section><h2>লাইভ ম্যাপ ও রুট</h2><div id="map"></div></section>
 <section><h2>দৈনিক সারাংশ (রেফার ও কমিশন: চলতি মাস)</h2>${table(['এক্সিকিউটিভ','ভিজিট','নতুন','প্রথম ইন','শেষ আউট','সম্পন্ন','রেফার/টার্গেট','কমিশন'],sumRows)}</section>
 <section><h2>ভিজিট রিপোর্ট</h2>${table(['এক্সিকিউটিভ','স্থান','ইন–আউট','নোট','ছবি'],S.visits.map(v=>[name(v.exec_id),esc(doc(v.doctor_id).name),`${tm(v.in_at)}–${tm(v.out_at)}`,esc(v.notes),pics(v.in_photo,v.card)]))}</section>
 <section><h2>TA/DA অনুমোদন</h2>${table(['এক্সিকিউটিভ','তারিখ','বিবরণ','টাকা','রসিদ','অবস্থা'],S.expenses.map(e=>[name(e.exec_id),e.day,esc(`${e.type} ${e.category} ${e.notes}`),bn(e.amount),pics(e.receipt),e.status==='pending'?`<button class="sm" data-id="${e.id}" data-s="approved">অনুমোদন</button> <button class="sm red" data-id="${e.id}" data-s="rejected">বাতিল</button>`:ST[e.status]]))}</section>
 <section><h2>ডাক্তার ডাটাবেস</h2><input id="q" placeholder="নাম, বিশেষত্ব বা ঠিকানা দিয়ে খুঁজুন">${table(['নাম','ধরন','বিশেষত্ব','ঠিকানা','সময়','দায়িত্বে','রেফার','কমিশন'],S.doctors.map(d=>{const r=S.referrals.filter(x=>x.doctor_id===d.id);return [...[d.name,d.kind,d.specialty,d.address,d.hours].map(esc),name(d.exec_id),bn(sum(r,'tests')),'৳'+bn(sum(r,'commission'))]})).replace('<table>','<table id="dt">')}</section>
`;
 adminExtras();
 manage();admin2();
 $('#day').onchange=e=>load(e.target.value);
 $('#q').oninput=e=>document.querySelectorAll('#dt tr').forEach((r,i)=>r.hidden=i>0&&!r.textContent.includes(e.target.value));
 document.querySelectorAll('[data-s]').forEach(b=>b.onclick=async()=>{try{await api('review',{id:b.dataset.id,status:b.dataset.s});await load()}catch(x){say(x.message)}});
 $('#csv').onclick=()=>{
  const head=['এক্সিকিউটিভ','ভিজিট','নতুন','প্রথম ইন','শেষ আউট','সম্পন্ন','রেফার/টার্গেট','কমিশন'];
  const unesc=s=>{const t=document.createElement('textarea');t.innerHTML=s;return t.value};
  const csv=[head,...sumRows].map(r=>r.map(c=>`"${unesc(String(c)).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`).join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download=`summary-${S.day}.csv`;a.click();
 };
 drawMap(name);
}
function drawMap(name){
 if(!window.L)return $('#map').textContent='ম্যাপ লোড হয়নি। ইন্টারনেট সংযোগ দেখুন।';
 map?.remove();map=L.map('map').setView([23.8,90.38],11);
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(map);
 S.users.forEach((u,i)=>{
  const c=['#0b5c63','#d98a00','#8a3ffc','#b23b3b'][i%4];
  const p=[...S.visits.filter(v=>v.exec_id===u.id&&v.day===S.day).flatMap(v=>[{at:v.in_at,lat:v.in_lat,lng:v.in_lng},...(v.out_at?[{at:v.out_at,lat:v.out_lat,lng:v.out_lng}]:[])]),...S.pings.filter(x=>x.exec_id===u.id)].sort((a,b)=>a.at-b.at);
  if(!p.length)return;const pts=p.map(x=>[x.lat,x.lng]),last=p.at(-1);
  L.polyline(pts,{color:c,dashArray:'6'}).addTo(map);
  pts.forEach(x=>L.circleMarker(x,{radius:4,color:c}).addTo(map));
  L.circleMarker([last.lat,last.lng],{radius:10,color:c,fillOpacity:.8}).bindTooltip(`${name(u.id)} (${tm(last.at)})`,{permanent:true}).addTo(map);
 });
}
