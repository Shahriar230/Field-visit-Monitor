function manage(){
 const ex=S.users.filter(u=>u.active),who=id=>esc(S.users.find(u=>u.id===id)?.name);
 const opt=a=>a.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('');
 $('#ex select').innerHTML=opt(ex);
 $('#app').insertAdjacentHTML('beforeend',`<section><h2>রেফার ও কমিশন</h2><form id="rf"><input type="hidden" name="id"><select name="exec_id">${opt(ex)}</select><select name="doctor_id"><option value="">ডাক্তার (ঐচ্ছিক)</option>${opt(S.doctors)}</select><input type="date" name="day" value="${S.day}" required><input name="tests" type="number" min="1" placeholder="টেস্ট সংখ্যা" required><input name="commission" type="number" min="0" placeholder="কমিশন (টাকা)" required><button>সংরক্ষণ</button></form>
 ${table(['তারিখ','এক্সিকিউটিভ','ডাক্তার','টেস্ট','কমিশন',''],S.referrals.map(r=>[r.day,who(r.exec_id),esc(doc(r.doctor_id).name),bn(r.tests),'৳'+bn(r.commission),`<button class="sm" data-edit="${r.id}">সংশোধন</button> <button class="sm red" data-del="${r.id}">মুছুন</button>`]))}</section>
 <section><h2>অ্যাকাউন্ট সম্পাদনা</h2><form id="eu"><select name="id">${S.accounts.map(a=>`<option value="${a.id}">${esc(a.name)} (${esc(a.username)})${a.active?'':' – বন্ধ'}</option>`).join('')}</select><input name="name" placeholder="নাম"><input name="target" type="number" min="0" placeholder="মাসিক টার্গেট"><input name="area" placeholder="এলাকা / টেরিটরি"><select name="active"><option value="1">চালু</option><option value="0">বন্ধ</option></select><input name="password" type="password" placeholder="নতুন পাসওয়ার্ড (না বদলালে খালি)"><button>হালনাগাদ</button></form></section>
 <section><h2>রিপোর্ট</h2><select id="rp"><option value="day">দৈনিক</option><option value="month">মাসিক</option></select><input type="date" id="rd" value="${S.day}"><button class="sm" data-r="xlsx">Excel</button> <button class="sm" data-r="pdf">PDF</button></section><div id="report"></div>`);
 form('#rf','referral');form('#eu','edituser');
 const eu=$('#eu'),fill=()=>{const a=S.accounts.find(x=>x.id==eu.elements.id.value);for(const k of ['name','target','area','active'])eu.elements[k].value=a[k]??''};
 eu.elements.id.onchange=fill;fill();
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{const r=S.referrals.find(x=>x.id==b.dataset.edit);for(const k of ['id','exec_id','doctor_id','day','tests','commission'])$('#rf').elements[k].value=r[k]??'';$('#rf').scrollIntoView()});
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(confirm('এন্ট্রিটি মুছবেন?'))try{await api('unrefer',{id:b.dataset.del});await load()}catch(x){say(x.message)}});
 document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>report(b.dataset.r).catch(x=>say(x.message)));
 document.querySelectorAll('#app section table:not(#dt)').forEach(t=>{const i=document.createElement('input');i.placeholder='খুঁজুন';t.before(i);i.oninput=()=>[...t.rows].forEach((r,n)=>r.hidden=n>0&&!r.textContent.includes(i.value))});
}
async function report(kind){
 const r=await api(`report?period=${$('#rp').value}&date=${$('#rd').value}`);
 const h=['এক্সিকিউটিভ','টার্গেট','ভিজিট','নতুন','সম্পন্ন','রেফার','কমিশন','অনুমোদিত TA/DA ও ভাতা'];
 const s=r.summary.map(x=>[x.name,x.target,x.visits,x.fresh,x.done,x.tests,x.commission,x.expense]);
 const vh=['তারিখ','এক্সিকিউটিভ','স্থান','ইন','আউট','নোট'],v=r.visits.map(x=>[x.day,x.exec,x.place,tm(x.in_at),tm(x.out_at),x.notes||'']);
 if(kind==='xlsx'){
  if(!window.XLSX)throw Error('Excel লাইব্রেরি লোড হয়নি। ইন্টারনেট দেখুন।');
  const wb=XLSX.utils.book_new();
  for(const [n,rows] of [['সারাংশ',[h,...s]],['ভিজিট',[vh,...v]]]){const ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=rows[0].map(()=>({wch:20}));XLSX.utils.book_append_sheet(wb,ws,n)}
  return XLSX.writeFile(wb,`report-${r.period}.xlsx`);
 }
 const safe=a=>a.map(c=>c.map(esc));
 $('#report').innerHTML=`<h2>${esc(brand.title)}: রিপোর্ট ${r.period}</h2>${table(h,safe(s))}<h2>ভিজিট</h2>${table(vh,safe(v))}`;
 document.body.classList.add('rep');addEventListener('afterprint',()=>document.body.classList.remove('rep'),{once:true});print();
}
