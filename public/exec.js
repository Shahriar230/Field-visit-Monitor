function execView(){
 const v=S.visits.find(x=>!x.out_at),tests=sum(S.referrals,'tests'),t=S.user.target,pct=Math.round(tests/t*100);
 const file=(n,l)=>`<label>${l}<input type="file" name="${n}" accept="image/*" capture="environment"></label>`;
 $('#app').innerHTML=`<div class="cols">
 ${v?`<section class="live"><h2>চালু ভিজিট: ${esc(doc(v.doctor_id).name)}</h2><p>সময় অতিবাহিত: <b id="el"></b></p><form id="out"><textarea name="notes" placeholder="আলোচনার সারাংশ" required></textarea>${file('card','ভিজিটিং কার্ডের ছবি')}<button>চেক-আউট করুন</button></form></section>`
 :`<section><h2>নতুন ভিজিট</h2><form id="in"><select name="doctor_id"><option value="">+ নতুন ডাক্তার/ক্লিনিক/ফার্মেসি</option>${S.doctors.map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select>
 <div id="nw"><input name="name" placeholder="নাম"><input name="address" placeholder="চেম্বারের ঠিকানা"><select name="kind"><option>ডাক্তার</option><option>ক্লিনিক</option><option>ফার্মেসি</option></select><input name="specialty" placeholder="বিশেষত্ব"><input name="hours" placeholder="চেম্বারের সময়"></div>
 ${file('photo','অবস্থানের ছবি (ঐচ্ছিক)')}<button>GPS দিয়ে চেক-ইন</button></form></section>`}
 <section data-p="overview performance"><h2>মাসিক টার্গেট</h2><p>${bn(tests)} / ${bn(t)} রেফার্ড টেস্ট (${bn(pct)}%)</p><progress max="${t}" value="${tests}"></progress><p>অবস্থা: ${pct>=100?'টার্গেট পূর্ণ':pct>=60?'ভালো অগ্রগতি':'আরও চেষ্টা প্রয়োজন'}</p></section>
 <section><h2>আমার রেফার ও কমিশন (চলতি মাস: ৳${bn(sum(S.referrals,'commission'))})</h2>${table(['তারিখ','টেস্ট','কমিশন'],S.referrals.map(r=>[r.day,bn(r.tests),'৳'+bn(r.commission)]))}</section>
 <section><h2>আমার TA/DA ও ভাতা</h2>${table(['তারিখ','ধরন','টাকা','অবস্থা'],S.expenses.map(e=>[e.day,e.type,bn(e.amount),ST[e.status]]))}</section></div>`;
 form('#in','checkin',true);form('#out','checkout',true);
 const s=$('#in select');if(s)s.onchange=()=>$('#nw').hidden=!!s.value;
 clearInterval(execView.a);clearInterval(execView.b);
 if(v){
  const tick=()=>{const m=Math.floor((Date.now()-v.in_at)/6e4);if($('#el'))$('#el').textContent=`${bn(Math.floor(m/60))} ঘণ্টা ${bn(m%60)} মিনিট`};tick();
  execView.a=setInterval(tick,30000);
  execView.b=setInterval(async()=>{if(token)try{await api('ping',await locate())}catch(e){say(e.message)}},120000);
 }
}

function doctorView(){
 const d=S.doctor,e=S.exec;
 $('#app').innerHTML=`<div class="kpis" data-p="overview"><div>মাসের রেফার্ড টেস্ট<b>${bn(sum(S.referrals,'tests'))}</b></div><div>সাম্প্রতিক ভিজিট<b>${bn(S.visits.length)}</b></div></div>
 <section data-p="overview info"><h2>পেশাগত তথ্য</h2><p><b>${esc(d.name)}</b><br>${esc(d.specialty)}<br>${esc(d.address)}<br>${esc(d.hours)}${S.user.bmdc?'<br>BMDC: '+esc(S.user.bmdc):''}</p></section>
 <section data-p="info"><h2>দায়িত্বপ্রাপ্ত এক্সিকিউটিভ</h2>${e?`<p><b>${esc(e.name)}</b><br>${esc(e.phone)}<br>${esc(e.area)}</p>`:'<p>এখনো কাউকে দায়িত্ব দেওয়া হয়নি।</p>'}</section>
 <section data-p="overview"><h2>রেফার্ড টেস্ট</h2>${table(['তারিখ','টেস্ট'],S.referrals.map(r=>[r.day,bn(r.tests)]))}</section>
 <section data-p="visits"><h2>ভিজিট ইতিহাস</h2>${table(['তারিখ','এক্সিকিউটিভ','সময়'],S.visits.map(v=>[v.day,esc(v.exec),`${tm(v.in_at)}–${tm(v.out_at)}`]))}</section>`;
}
