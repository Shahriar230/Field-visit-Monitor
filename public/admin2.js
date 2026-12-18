function admin2(){
 const A=S.accounts,ex=A.filter(a=>a.role==='exec'),dr=A.filter(a=>a.role==='doctor'),pend=A.filter(a=>a.status==='pending');
 const act=(id,a,l,c='')=>`<button class="sm ${c}" data-act="${a}" data-id="${id}">${l}</button>`;
 const stat=a=>a.status==='pending'?ST.pending:a.status==='rejected'?ST.rejected:a.active?'<span class="badge" style="background:#15803d">সক্রিয়</span>':'<span class="badge" style="background:#6b7280">নিষ্ক্রিয়</span>';
 const btns=a=>[a.status==='pending'?act(a.id,'approved','অনুমোদন')+' '+act(a.id,'rejected','প্রত্যাখ্যান','red'):'',a.status==='approved'?act(a.id,a.active?'off':'on',a.active?'নিষ্ক্রিয়':'সক্রিয়'):'',a.id===S.user.id?'':act(a.id,'del','মুছুন','red')].join(' ');
 const opt=(l,v='id')=>l.map(x=>`<option value="${x[v]}">${esc(x.name)}</option>`).join('');
 const col=(k,l)=>`<label>${l}<input type="color" name="${k}" value="${esc(brand[k])}"></label>`;
 const yes='✓',no='—';
 $('#app').insertAdjacentHTML('beforeend',`
 ${S.weak?'<section data-p="overview" style="border-top-color:#dc2626"><b>⚠ আপনার পাসওয়ার্ড এখনো ডিফল্ট (admin123)। প্রোফাইল পাতা থেকে এখনই বদলান।</b></section>':''}
 <section data-p="executives"><h2>এক্সিকিউটিভ তালিকা</h2>${table(['নাম','ফোন','এলাকা','অবস্থা','আজকের ভিজিট','মাসের রেফার','টার্গেট',''],ex.map(a=>{const t=sum(S.referrals.filter(r=>r.exec_id===a.id),'tests');return [esc(a.name),esc(a.phone),esc(a.area),stat(a),bn(S.visits.filter(v=>v.exec_id===a.id&&v.day===S.day).length),bn(t),a.target?bn(Math.round(t/a.target*100))+'%':'—',act(a.id,'view','কার্যক্রম')+' '+btns(a)]}))}</section>
 <section data-p="doctors"><h2>ডাক্তার অ্যাকাউন্ট</h2>${table(['নাম','BMDC','বিশেষত্ব','কর্মস্থল','ফোন','অবস্থা',''],dr.map(a=>{const d=doc(a.doctor_id);return [esc(a.name),esc(a.bmdc),esc(d.specialty),esc(d.address),esc(a.phone),stat(a),btns(a)]}))}</section>
 <section data-p="doctors"><h2>ডাক্তারের তথ্য সম্পাদনা</h2><form id="ed"><select name="id">${opt(S.doctors)}</select><input name="name" placeholder="নাম"><input name="specialty" placeholder="বিশেষত্ব"><input name="address" placeholder="ঠিকানা / কর্মস্থল"><input name="hours" placeholder="চেম্বারের সময়"><select name="exec_id"><option value="">দায়িত্বপ্রাপ্ত এক্সিকিউটিভ নেই</option>${opt(S.users.filter(u=>u.active))}</select><button>সংরক্ষণ</button></form></section>
 <section data-p="approvals"><h2>অনুমোদনের অপেক্ষায়</h2>${table(['নাম','ধরন','ফোন','ইমেইল','বিবরণ',''],pend.map(a=>[esc(a.name),a.role==='doctor'?'ডাক্তার':'এক্সিকিউটিভ',esc(a.phone),esc(a.email),esc(a.role==='doctor'?doc(a.doctor_id).specialty:a.area),btns(a)]))}
  <h2 style="margin-top:14px">পাসওয়ার্ড রিসেট অনুরোধ</h2><p>${A.filter(a=>a.reset_req).map(a=>esc(a.name)+' ('+esc(a.email)+')').join('<br>')||'কোনো অনুরোধ নেই'}</p><p>নতুন পাসওয়ার্ড দিতে এক্সিকিউটিভ ব্যবস্থাপনা › অ্যাকাউন্ট সম্পাদনা ব্যবহার করুন।</p></section>
 <section data-p="roles"><h2>ভূমিকা ও অনুমতি</h2>${table(['সুবিধা','সুপার অ্যাডমিন','এক্সিকিউটিভ','ডাক্তার'],[['নিবন্ধন অনুমোদন ও ব্যবহারকারী মোছা',yes,no,no],['রেফার, কমিশন ও TA/DA যোগ',yes,no,no],['অ্যাপ কাস্টমাইজেশন',yes,no,no],['ভিজিট চেক-ইন/আউট',no,yes,no],['নিজের রেফার, কমিশন ও খরচ দেখা',yes,yes,no],['নিজের রেফার্ড টেস্ট দেখা',yes,no,yes]])}
  <form id="sr"><select name="id">${opt(A.filter(a=>a.role!=='doctor'&&a.id!==S.user.id&&a.status==='approved'))}</select><select name="role"><option value="exec">এক্সিকিউটিভ</option><option value="admin">সুপার অ্যাডমিন</option></select><button>ভূমিকা বদলান</button></form></section>
 <section data-p="settings"><h2>সাধারণ সেটিংস</h2><form id="gs"><label>ডিফল্ট ভাষা<select name="lang"><option value="bn">বাংলা</option><option value="en">English</option></select></label><button>সংরক্ষণ</button></form><button type="button" id="bk">ডেটাবেস ব্যাকআপ ডাউনলোড</button></section>
 <section data-p="custom"><h2>অ্যাপ কাস্টমাইজেশন (শুধু সুপার অ্যাডমিন)</h2><p>পরিবর্তন করলেই সঙ্গে সঙ্গে প্রিভিউ দেখা যাবে। সংরক্ষণ না করলে তা কারও জন্য বদলাবে না।</p><form id="st"><input name="title" value="${esc(brand.title)}" aria-label="অ্যাপের নাম"><input name="welcome" value="${esc(brand.welcome)}" aria-label="লগইন শিরোনাম"><input name="tagline" value="${esc(brand.tagline)}" aria-label="ট্যাগলাইন">
  ${col('primary','প্রধান রং')}${col('secondary','দ্বিতীয় রং')}${col('accent','অ্যাকসেন্ট রং')}${col('bg','ব্যাকগ্রাউন্ড')}${col('text','লেখার রং')}
  <label>ফন্ট<select name="font">${FONTS.map(f=>`<option ${brand.font===f?'selected':''}>${f}</option>`).join('')}</select></label><label>লেখার আকার<select name="size">${[['15','ছোট'],['16','মাঝারি'],['18','বড়']].map(([v,l])=>`<option value="${v}" ${brand.size===v?'selected':''}>${l}</option>`).join('')}</select></label>
  <label>লোগো<input type="file" name="logo" accept="image/*"></label><label><input type="checkbox" name="removeLogo"> লোগো সরান</label><button>সংরক্ষণ করুন</button><button type="button" id="pc">প্রিভিউ বাতিল</button><button type="button" class="red" id="rs">ডিফল্টে ফিরুন</button></form></section>`);
 $('#gs').elements.lang.value=brand.lang;
 const ed=$('#ed'),fill=()=>{const d=doc(+ed.elements.id.value);for(const k of ['name','specialty','address','hours'])ed.elements[k].value=d[k]??'';ed.elements.exec_id.value=d.exec_id??''};
 ed.elements.id.onchange=fill;fill();
 form('#ed','editdoctor');form('#sr','setrole');form('#gs','settings');
 $('#app').onclick=async e=>{
  const b=e.target.closest('[data-act]');if(!b)return;const id=b.dataset.id,a=b.dataset.act;
  try{
   if(a==='view'){go('activity');const i=document.querySelector('#app section[data-p="activity"] input[placeholder]');const n=S.accounts.find(x=>x.id==id).name;if(i){i.value=n;i.dispatchEvent(new Event('input'))}return}
   if(a==='del'){if(!confirm('অ্যাকাউন্টটি মুছবেন? লগইন বন্ধ হবে, তবে আগের ভিজিট ও হিসাব সংরক্ষিত থাকবে।'))return;await api('removeuser',{id})}
   else if(a==='on'||a==='off')await api('setactive',{id,active:a==='on'});
   else await api('approve',{id,status:a});
   say('সম্পন্ন হয়েছে');await load();
  }catch(x){say(x.message)}
 };
 const st=$('#st'),pv=async e=>{const d=Object.fromEntries(new FormData(st));if(e.target.name==='logo')pv.l=await photo(e.target.files[0]);paint({...brand,...d,logo:pv.l||brand.logo})};
 st.oninput=pv;
 st.onsubmit=async e=>{e.preventDefault();try{const d=Object.fromEntries(new FormData(st));d.logo=await photo(d.logo);d.removeLogo=d.removeLogo?'1':'';await api('settings',d);pv.l=null;await applyBrand();say('সংরক্ষণ হয়েছে')}catch(x){say(x.message)}};
 $('#pc').onclick=()=>{pv.l=null;paint(brand);adminView()};
 $('#rs').onclick=async()=>{if(confirm('সব ডিজাইন ডিফল্টে ফিরবে?'))try{await api('reset',{});await applyBrand();render();say('ডিফল্ট ডিজাইন')}catch(x){say(x.message)}};
 $('#bk').onclick=async()=>{try{const r=await fetch('/api/backup',{headers:{Authorization:'Bearer '+token}});if(!r.ok)throw Error('ব্যাকআপ হয়নি');const a=document.createElement('a');a.href=URL.createObjectURL(await r.blob());a.download=`backup-${S.day}.db`;a.click()}catch(x){say(x.message)}};
}
