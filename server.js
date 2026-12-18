const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {run,all,get,day,hash}=require('./db');
const PUB=path.join(__dirname,'public');
const MIME={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png'};
const fail=(code,msg)=>{throw Object.assign(Error(msg),{code})};
const str=(v,n=500)=>String(v??'').trim().slice(0,n);
const img=v=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v||'')?v:null;
const gps=b=>{if(!Number.isFinite(b.lat)||!Number.isFinite(b.lng)||!(b.acc<=200))fail(400,'সঠিক GPS পাওয়া যায়নি (নির্ভুলতা ২০০ মিটারের মধ্যে হতে হবে)')};
const exec=u=>u.role==='exec'||fail(403,'অনুমতি নেই');
const admin=u=>u.role==='admin'||fail(403,'অনুমতি নেই');
const open=u=>get('SELECT * FROM visits WHERE exec_id=? AND out_at IS NULL',u.id);

const tries={};
const ME=u=>({id:u.id,name:u.name,role:u.role,target:u.target,phone:u.phone,email:u.email,area:u.area,bmdc:u.bmdc});
const EMAIL=/^[^@\s]+@[^@\s]+\.[^@\s]+$/,phone=v=>str(v,20).replace(/[\s-]/g,'').replace(/^\+?88/,'');
const mk=uid=>{const token=crypto.randomBytes(24).toString('hex');run('INSERT INTO sessions VALUES(?,?,?)',token,uid,Date.now()+432e5);return {token}};
const newUser=(un,pw,name,role,did,email,ph,area,bmdc,status)=>{
  const s=crypto.randomBytes(8).toString('hex');
  return Number(run('INSERT INTO users(username,pass,salt,name,role,target,doctor_id,email,phone,area,bmdc,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',un,hash(pw,s),s,name,role,100,did,email,ph,area,bmdc,status).lastInsertRowid);
};
const checkNew=(b)=>{
  const name=str(b.name,80),email=str(b.email,100).toLowerCase(),ph=phone(b.phone),pw=str(b.password,100);
  if(name.length<3||!EMAIL.test(email)||!/^01\d{9}$/.test(ph))fail(400,'নাম, সঠিক ইমেইল ও ১১ সংখ্যার মোবাইল নম্বর দিন');
  if(pw.length<8||pw!==b.confirm)fail(400,'পাসওয়ার্ড কমপক্ষে ৮ অক্ষর ও দুইবার একই হতে হবে');
  if(get('SELECT 1 x FROM users WHERE email=? OR phone=?',email,ph))fail(409,'এই ইমেইল বা ফোন নম্বর আগে থেকেই নিবন্ধিত');
  return {name,email,ph,pw};
};
const PUBR={
 login(b){
  const k=str(b.username,100).toLowerCase(),t=tries[k]?.until>Date.now()?tries[k]:(tries[k]={n:0,until:Date.now()+9e5});
  if(++t.n>10)fail(429,'অনেকবার ভুল হয়েছে, ১৫ মিনিট পরে চেষ্টা করুন');
  const u=get('SELECT * FROM users WHERE lower(username)=? OR email=? OR phone=?',k,k,k.replace(/^\+?88/,''));
  if(!u||hash(str(b.password,100),u.salt)!==u.pass)fail(401,'ইউজারনেম বা পাসওয়ার্ড ভুল');
  if(u.status==='pending')fail(403,'আপনার নিবন্ধন অ্যাডমিনের অনুমোদনের অপেক্ষায় আছে');
  if(u.status!=='approved'||!u.active)fail(403,'এই অ্যাকাউন্ট বন্ধ বা প্রত্যাখ্যাত। অ্যাডমিনের সাথে যোগাযোগ করুন');
  delete tries[k];return mk(u.id);
 },
 register(b){
  const role=b.role==='doctor'?'doctor':'exec',c=checkNew(b);let did=null;
  if(role==='doctor'){
   if(!str(b.specialty)||!str(b.workplace))fail(400,'বিশেষত্ব ও কর্মস্থল দিন');
   did=Number(run('INSERT INTO doctors(name,kind,specialty,address,hours) VALUES(?,?,?,?,?)',c.name,'ডাক্তার',str(b.specialty),str(b.workplace),'').lastInsertRowid);
  }
  newUser(c.email,c.pw,c.name,role,did,c.email,c.ph,str(b.area),str(b.bmdc,30),'pending');
 },
 resetreq(b){run('UPDATE users SET reset_req=1 WHERE email=?',str(b.email,100).toLowerCase())},
 setup(b){
  if(get("SELECT 1 x FROM users WHERE role='admin'"))fail(403,'সেটআপ আগেই সম্পন্ন হয়েছে');
  const c=checkNew(b);return mk(newUser(c.email,c.pw,c.name,'admin',null,c.email,c.ph,'','','approved'));
 }
};
const routes={
 state(u,b,q){
  if(u.role==='doctor')return {user:ME(u),exec:get('SELECT name,phone,area FROM users WHERE id=(SELECT exec_id FROM doctors WHERE id=?)',u.doctor_id)||null,
   doctor:get('SELECT * FROM doctors WHERE id=?',u.doctor_id),
   visits:all('SELECT day,in_at,out_at,users.name exec FROM visits JOIN users ON users.id=exec_id WHERE visits.doctor_id=? ORDER BY in_at DESC LIMIT 30',u.doctor_id),
   referrals:all('SELECT day,tests FROM referrals WHERE doctor_id=? AND substr(day,1,7)=? ORDER BY day DESC',u.doctor_id,day().slice(0,7))};
  const d=/^\d{4}-\d\d-\d\d$/.test(q.get('day'))?q.get('day'):day(), a=u.role==='admin';
  const mine=(sql,...p)=>all(sql.replace('$',a?'1=1':'exec_id=?'),...p,...(a?[]:[u.id]));
  return {user:ME(u),weak:a&&hash('admin123',u.salt)===u.pass,day:d,
   users:a?all("SELECT id,name,target,active FROM users WHERE role='exec'"):[],
   accounts:a?all("SELECT id,username,name,role,target,active,phone,email,area,status,doctor_id,reset_req,bmdc FROM users WHERE status!='removed'"):[],
   doctors:all('SELECT * FROM doctors'),
   visits:mine('SELECT * FROM visits WHERE (day=? OR out_at IS NULL) AND $ ORDER BY in_at',d),
   pings:mine('SELECT * FROM pings WHERE day=? AND $ ORDER BY at',d),
   expenses:mine('SELECT * FROM expenses WHERE substr(day,1,7)=? AND $ ORDER BY id DESC',d.slice(0,7)),
   referrals:mine('SELECT * FROM referrals WHERE substr(day,1,7)=? AND $',d.slice(0,7)),
   history:a?[]:all('SELECT id,doctor_id,day,in_at,out_at,notes,is_new FROM visits WHERE exec_id=? ORDER BY in_at DESC LIMIT 60',u.id)};
 },
 checkin(u,b){
  exec(u);gps(b);if(open(u))fail(409,'আগে বর্তমান ভিজিট থেকে চেক-আউট করুন');
  let id=Number(b.doctor_id),isNew=0;
  if(id){if(!get('SELECT 1 x FROM doctors WHERE id=?',id))fail(400,'ডাক্তার পাওয়া যায়নি')}
  else{
   if(!str(b.name)||!str(b.address))fail(400,'নাম ও ঠিকানা দিন');
   id=Number(run('INSERT INTO doctors(name,kind,specialty,address,hours,exec_id) VALUES(?,?,?,?,?,?)',str(b.name),str(b.kind),str(b.specialty),str(b.address),str(b.hours),u.id).lastInsertRowid);isNew=1;
  }
  run('INSERT INTO visits(exec_id,doctor_id,day,in_at,in_lat,in_lng,in_acc,in_photo,is_new) VALUES(?,?,?,?,?,?,?,?,?)',u.id,id,day(),Date.now(),b.lat,b.lng,b.acc,img(b.photo),isNew);
 },
 checkout(u,b){
  exec(u);gps(b);const v=open(u)||fail(409,'চালু ভিজিট নেই');
  if(!str(b.notes))fail(400,'আলোচনার সারাংশ লিখুন');
  run('UPDATE visits SET out_at=?,out_lat=?,out_lng=?,notes=?,card=? WHERE id=?',Date.now(),b.lat,b.lng,str(b.notes,2000),img(b.card),v.id);
 },
 ping(u,b){exec(u);gps(b);if(open(u))run('INSERT INTO pings VALUES(?,?,?,?,?)',u.id,day(),Date.now(),b.lat,b.lng)},
 expense(u,b){
  admin(u);const n=Number(b.amount),e=get("SELECT id FROM users WHERE id=? AND role='exec'",Number(b.exec_id));
  if(!e||!(n>0&&n<=100000))fail(400,'এক্সিকিউটিভ ও সঠিক টাকার পরিমাণ দিন');
  run("INSERT INTO expenses(exec_id,day,type,category,amount,notes,receipt,status) VALUES(?,?,?,?,?,?,?,'approved')",e.id,day(),['TA','DA','ভাতা'].includes(b.type)?b.type:'TA',str(b.category),n,str(b.notes),img(b.receipt));
 },
 account(u,b){
  admin(u);const name=str(b.name),un=str(b.username,40),pw=str(b.password,100),role=b.role==='doctor'?'doctor':'exec';
  const d=role==='doctor'?get('SELECT * FROM doctors WHERE id=?',Number(b.doctor_id)):null;
  if(!un||pw.length<6||(role==='exec'?!name:!d))fail(400,'নাম, ইউজারনেম ও কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন');
  if(get('SELECT 1 x FROM users WHERE username=?',un))fail(409,'এই ইউজারনেম আগে থেকেই আছে');
  const s=crypto.randomBytes(8).toString('hex');
  run('INSERT INTO users(username,pass,salt,name,role,target,doctor_id) VALUES(?,?,?,?,?,?,?)',un,hash(pw,s),s,d?d.name:name,role,Math.max(1,Number(b.target)||100),d?d.id:null);
  if(un.includes('@'))run('UPDATE users SET email=? WHERE username=?',un.toLowerCase(),un);
 },
 settings(u,b){
  admin(u);const set=(k,v)=>run('INSERT OR REPLACE INTO settings VALUES(?,?)',k,v);
  for(const k of ['primary','secondary','accent','bg','text'])if(/^#[0-9a-f]{6}$/i.test(b[k]))set(k,b[k]);
  for(const k of ['title','welcome','tagline'])if(str(b[k],80))set(k,str(b[k],80));
  if(['15','16','18'].includes(b.size))set('size',b.size);
  if(['Noto Sans Bengali','Hind Siliguri','Baloo Da 2','Tiro Bangla','system-ui'].includes(b.font))set('font',b.font);
  if(['bn','en'].includes(b.lang))set('lang',b.lang);
  if(b.removeLogo)set('logo','');else if(img(b.logo))set('logo',b.logo);
 },
 reset(u){admin(u);run('DELETE FROM settings')},
 approve(u,b){
  admin(u);if(!['approved','rejected'].includes(b.status))fail(400,'ভুল অবস্থা');
  run('UPDATE users SET status=? WHERE id=? AND id!=?',b.status,Number(b.id),u.id);
  if(b.status==='rejected')run('DELETE FROM sessions WHERE user_id=?',Number(b.id));
 },
 setactive(u,b){
  admin(u);const id=Number(b.id);if(id===u.id)fail(400,'নিজের অ্যাকাউন্ট বন্ধ করা যাবে না');
  run('UPDATE users SET active=? WHERE id=?',b.active?1:0,id);if(!b.active)run('DELETE FROM sessions WHERE user_id=?',id);
 },
 removeuser(u,b){
  admin(u);const id=Number(b.id),x=get('SELECT * FROM users WHERE id=?',id);if(!x||id===u.id)fail(400,'এই অ্যাকাউন্ট মোছা যাবে না');
  run("UPDATE users SET status='removed',active=0,pass='x',salt='removed',username=?,email=NULL,phone=NULL WHERE id=?",x.username+'#removed'+id,id);
  run('DELETE FROM sessions WHERE user_id=?',id);
  if(x.role==='doctor'&&x.doctor_id&&!get('SELECT 1 x FROM visits WHERE doctor_id=?',x.doctor_id)&&!get('SELECT 1 x FROM referrals WHERE doctor_id=?',x.doctor_id))run('DELETE FROM doctors WHERE id=?',x.doctor_id);
  if(x.role==='exec')run('UPDATE doctors SET exec_id=NULL WHERE exec_id=?',id);
 },
 setrole(u,b){
  admin(u);const id=Number(b.id),x=get('SELECT * FROM users WHERE id=?',id);
  if(!x||id===u.id||x.role==='doctor'||!['exec','admin'].includes(b.role))fail(400,'ভূমিকা বদলানো যাবে না');
  run('UPDATE users SET role=? WHERE id=?',b.role,id);run('DELETE FROM sessions WHERE user_id=?',id);
 },
 editdoctor(u,b){
  admin(u);const id=Number(b.id),e=Number(b.exec_id)||null;
  if(!get('SELECT 1 x FROM doctors WHERE id=?',id)||(e&&!get("SELECT 1 x FROM users WHERE id=? AND role='exec'",e)))fail(400,'তথ্য সঠিক নয়');
  run('UPDATE doctors SET name=?,specialty=?,address=?,hours=?,exec_id=? WHERE id=?',str(b.name),str(b.specialty),str(b.address),str(b.hours),e,id);
  run('UPDATE users SET name=? WHERE doctor_id=?',str(b.name),id);
 },
 profile(u,b){
  const name=str(b.name,80)||u.name,ph=phone(b.phone),em=str(b.email,100).toLowerCase();
  if((ph&&!/^01\d{9}$/.test(ph))||(em&&!EMAIL.test(em)))fail(400,'ফোন বা ইমেইল সঠিক নয়');
  if(get('SELECT 1 x FROM users WHERE id!=? AND (email=? OR phone=?)',u.id,em||null,ph||null))fail(409,'ইমেইল বা ফোন অন্য অ্যাকাউন্টে আছে');
  run("UPDATE users SET name=?,phone=NULLIF(?,''),email=NULLIF(?,'') WHERE id=?",name,ph,em,u.id);
  if(u.role==='doctor')run('UPDATE doctors SET name=?,specialty=?,address=? WHERE id=?',name,str(b.specialty),str(b.workplace),u.doctor_id);
 },
 passwd(u,b){
  const n=str(b.new,100);if(hash(str(b.old,100),u.salt)!==u.pass)fail(400,'বর্তমান পাসওয়ার্ড ভুল');
  if(n.length<8)fail(400,'নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের দিন');
  const s=crypto.randomBytes(8).toString('hex');run('UPDATE users SET pass=?,salt=?,reset_req=0 WHERE id=?',hash(n,s),s,u.id);
 },
 review(u,b){admin(u);if(!['approved','rejected'].includes(b.status))fail(400,'ভুল অবস্থা');run("UPDATE expenses SET status=? WHERE id=? AND status='pending'",b.status,Number(b.id))},
 referral(u,b){
  admin(u);const e=get("SELECT id FROM users WHERE id=? AND role='exec'",Number(b.exec_id)),t=Number(b.tests),c=Number(b.commission);
  if(!e||!Number.isInteger(t)||t<1||!(c>=0)||!/^\d{4}-\d\d-\d\d$/.test(b.day))fail(400,'তথ্য সঠিক নয়');
  const v=[e.id,Number(b.doctor_id)||null,b.day,t,c];
  if(Number(b.id))run('UPDATE referrals SET exec_id=?,doctor_id=?,day=?,tests=?,commission=? WHERE id=?',...v,Number(b.id));
  else run('INSERT INTO referrals(exec_id,doctor_id,day,tests,commission) VALUES(?,?,?,?,?)',...v);
 },
 unrefer(u,b){admin(u);run('DELETE FROM referrals WHERE id=?',Number(b.id))},
 edituser(u,b){
  admin(u);const x=get('SELECT * FROM users WHERE id=?',Number(b.id))||fail(404,'পাওয়া যায়নি'),pw=str(b.password,100),on=x.id===u.id||b.active==='1'?1:0;
  if(pw&&pw.length<8)fail(400,'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের দিন');
  run('UPDATE users SET name=?,target=?,area=?,active=? WHERE id=?',str(b.name)||x.name,Math.max(0,Number(b.target)||0),str(b.area),on,x.id);
  if(pw)run('UPDATE users SET reset_req=0 WHERE id=?',x.id);
  if(pw){const s=crypto.randomBytes(8).toString('hex');run('UPDATE users SET pass=?,salt=? WHERE id=?',hash(pw,s),s,x.id)}
  if(pw||!on)run('DELETE FROM sessions WHERE user_id=?',x.id);
 },
 report(u,b,q){
  admin(u);const d=str(q.get('date'),10),p=q.get('period')==='month'?d.slice(0,7):d;
  if(!/^\d{4}-\d\d(-\d\d)?$/.test(p))fail(400,'তারিখ দিন');
  const n=p.length;
  return {period:p,
   summary:all(`SELECT u.name,u.target,
    (SELECT COUNT(*) FROM visits WHERE exec_id=u.id AND substr(day,1,${n})=?1) visits,
    (SELECT COUNT(*) FROM visits WHERE exec_id=u.id AND is_new=1 AND substr(day,1,${n})=?1) fresh,
    (SELECT COUNT(*) FROM visits WHERE exec_id=u.id AND out_at IS NOT NULL AND substr(day,1,${n})=?1) done,
    (SELECT COALESCE(SUM(tests),0) FROM referrals WHERE exec_id=u.id AND substr(day,1,${n})=?1) tests,
    (SELECT COALESCE(SUM(commission),0) FROM referrals WHERE exec_id=u.id AND substr(day,1,${n})=?1) commission,
    (SELECT COALESCE(SUM(amount),0) FROM expenses WHERE exec_id=u.id AND status='approved' AND substr(day,1,${n})=?1) expense
    FROM users u WHERE u.role='exec'`,p),
   visits:all(`SELECT v.day,u.name exec,d.name place,v.in_at,v.out_at,v.notes FROM visits v JOIN users u ON u.id=v.exec_id JOIN doctors d ON d.id=v.doctor_id WHERE substr(v.day,1,${n})=? ORDER BY v.in_at`,p)};
 }
};

http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://x');
 const send=(c,o)=>{res.writeHead(c,{'Content-Type':'application/json'});res.end(JSON.stringify(o))};
 if(!url.pathname.startsWith('/api/')){
  const f=path.join(PUB,url.pathname==='/'?'index.html':url.pathname);
  if(!f.startsWith(PUB+path.sep))return send(403,{});
  return fs.readFile(f,(e,data)=>{if(e)return send(404,{});res.writeHead(200,{'Content-Type':(MIME[path.extname(f)]||'application/octet-stream')+'; charset=utf-8'});res.end(data)});
 }
 if(url.pathname==='/api/brand')return send(200,{...Object.fromEntries(all('SELECT k,v FROM settings').map(r=>[r.k,r.v])),setup:!get("SELECT 1 x FROM users WHERE role='admin'")});
 try{
  let raw='';for await(const c of req){raw+=c;if(raw.length>3e6)fail(413,'ছবিটি অনেক বড়')}
  const b=raw?JSON.parse(raw):{},name=url.pathname.slice(5);
  if(Object.hasOwn(PUBR,name)&&req.method==='POST')return send(200,PUBR[name](b)||{ok:true});
  const u=get('SELECT users.* FROM sessions JOIN users ON users.id=user_id WHERE token=? AND exp>? AND active=1 AND status=\'approved\'',(req.headers.authorization||'').slice(7),Date.now())||fail(401,'আবার লগইন করুন');
  if(name==='backup'){
   admin(u);const f=path.join(require('node:os').tmpdir(),'bk'+Date.now()+'.db');run(`VACUUM INTO '${f}'`);
   res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename=backup.db'});
   return fs.createReadStream(f).on('close',()=>fs.unlink(f,()=>{})).pipe(res);
  }
  if(!Object.hasOwn(routes,name)||(!['state','report'].includes(name)&&req.method!=='POST'))fail(404,'পাওয়া যায়নি');
  send(200,routes[name](u,b,url.searchParams)||{ok:true});
 }catch(e){send(e.code>=400?e.code:500,{error:e.code>=400?e.message:'সার্ভার ত্রুটি'})}
}).listen(process.env.PORT||3000,()=>console.log('http://localhost:'+(process.env.PORT||3000)));
