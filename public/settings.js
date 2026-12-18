function adminExtras(){
 const opts=a=>a.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('');
 const color=(k,l)=>`<label>${l}<input type="color" name="${k}" value="${esc(brand[k])}"></label>`;
 $('#app').insertAdjacentHTML('beforeend',`<div class="cols">
 <section><h2>TA/DA ও ভাতা যোগ করুন</h2><form id="ex"><select name="exec_id">${opts(S.users)}</select><select name="type"><option>TA</option><option>DA</option><option>ভাতা</option></select><input name="category" placeholder="খাত" required><input name="amount" type="number" min="1" placeholder="টাকা" required><input name="notes" placeholder="মন্তব্য"><label>রসিদ<input type="file" name="receipt" accept="image/*"></label><button>যোগ করুন</button></form></section>
 <section><h2>নতুন লগইন তৈরি</h2><form id="ac"><select name="role"><option value="exec">মার্কেটিং এক্সিকিউটিভ</option><option value="doctor">ডাক্তার</option></select><input name="name" placeholder="নাম (এক্সিকিউটিভ)"><select name="doctor_id">${opts(S.doctors)}</select><input name="target" type="number" min="1" placeholder="মাসিক টার্গেট (এক্সিকিউটিভ)"><input name="username" placeholder="ইউজারনেম" required><input name="password" type="password" placeholder="পাসওয়ার্ড (কমপক্ষে ৬)" required><button>লগইন তৈরি করুন</button></form></section>
</div>`);
 form('#ex','expense');form('#ac','account');

}
