const {DatabaseSync}=require('node:sqlite'),crypto=require('node:crypto');
const db=new DatabaseSync(process.env.DB||'data.db');
const day=(d=Date.now())=>new Date(d+216e5).toISOString().slice(0,10); // Asia/Dhaka
const hash=(p,s)=>crypto.scryptSync(p,s,32).toString('hex');
const run=(q,...a)=>db.prepare(q).run(...a), all=(q,...a)=>db.prepare(q).all(...a), get=(q,...a)=>db.prepare(q).get(...a);
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,username TEXT UNIQUE,pass TEXT,salt TEXT,name TEXT,role TEXT,target INT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id INT,exp INT);
CREATE TABLE IF NOT EXISTS doctors(id INTEGER PRIMARY KEY,name TEXT,kind TEXT,specialty TEXT,address TEXT,hours TEXT,exec_id INT);
CREATE TABLE IF NOT EXISTS visits(id INTEGER PRIMARY KEY,exec_id INT,doctor_id INT,day TEXT,in_at INT,in_lat REAL,in_lng REAL,in_acc REAL,in_photo TEXT,out_at INT,out_lat REAL,out_lng REAL,notes TEXT,card TEXT,is_new INT);
CREATE TABLE IF NOT EXISTS pings(exec_id INT,day TEXT,at INT,lat REAL,lng REAL);
CREATE TABLE IF NOT EXISTS expenses(id INTEGER PRIMARY KEY,exec_id INT,day TEXT,type TEXT,category TEXT,amount REAL,notes TEXT,receipt TEXT,status TEXT DEFAULT 'pending');
CREATE TABLE IF NOT EXISTS referrals(id INTEGER PRIMARY KEY,exec_id INT,doctor_id INT,day TEXT,tests INT,commission REAL);`);
const AP=process.env.ADMIN_PASSWORD;
if(!get('SELECT 1 x FROM users')&&AP){
  if(AP.length<8)throw Error('ADMIN_PASSWORD needs 8+ characters');
  const s=crypto.randomBytes(8).toString('hex');
  run("INSERT INTO users(username,pass,salt,name,role,target) VALUES('admin',?,?,'ব্যবস্থাপক','admin',0)",hash(AP,s),s);
}
if(!get('SELECT 1 x FROM users')&&process.env.DEMO){
  for(const [u,p,n,r,t] of [['admin','admin123','ব্যবস্থাপক','admin',0],['rahim','1234','রহিম উদ্দিন','exec',120],['karim','1234','করিম হোসেন','exec',100],['salma','1234','সালমা আক্তার','exec',110]]){
    const s=crypto.randomBytes(8).toString('hex');
    run('INSERT INTO users(username,pass,salt,name,role,target) VALUES(?,?,?,?,?,?)',u,hash(p,s),s,n,r,t);
  }
  [['ডা. আনিসুর রহমান','ডাক্তার','মেডিসিন','ধানমন্ডি ২৭, ঢাকা','বিকাল ৫টা–৯টা',2,23.7561,90.3742],
   ['ডা. ফারহানা ইসলাম','ডাক্তার','গাইনি','মিরপুর ১০, ঢাকা','সন্ধ্যা ৬টা–১০টা',3,23.8069,90.3687],
   ['ডা. মাহবুব আলম','ডাক্তার','হৃদরোগ','উত্তরা সেক্টর ৭, ঢাকা','বিকাল ৪টা–৮টা',4,23.8728,90.3984],
   ['সেবা ফার্মেসি','ফার্মেসি','—','মোহাম্মদপুর, ঢাকা','সকাল ৯টা–রাত ১১টা',2,23.7658,90.3589],
   ['নিরাময় ক্লিনিক','ক্লিনিক','জেনারেল','ফার্মগেট, ঢাকা','২৪ ঘণ্টা',3,23.7579,90.3900]].forEach((d,i)=>{
    const id=i+1,e=d[5],now=Date.now();
    run('INSERT INTO doctors VALUES(?,?,?,?,?,?,?)',id,...d.slice(0,6));
    run('INSERT INTO visits(exec_id,doctor_id,day,in_at,in_lat,in_lng,in_acc,out_at,out_lat,out_lng,notes,is_new) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',e,id,day(),now-(6-i)*36e5,d[6],d[7],15,now-(6-i)*36e5+18e5,d[6],d[7],'নতুন টেস্ট প্যাকেজ নিয়ে আলোচনা হয়েছে',i%2);
    run('INSERT INTO referrals(exec_id,doctor_id,day,tests,commission) VALUES(?,?,?,?,?)',e,id,day(),12+i*7,(12+i*7)*50);
    run('INSERT INTO expenses(exec_id,day,type,category,amount,notes) VALUES(?,?,?,?,?,?)',e,day(),i%2?'DA':'TA',i%2?'আপ্যায়ন':'রিকশা/বাস',150+i*40,'মাঠ পরিদর্শন');
  });
}
db.exec('CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY,v TEXT)');
if(!all('PRAGMA table_info(users)').some(c=>c.name==='doctor_id')){
  db.exec('ALTER TABLE users ADD COLUMN doctor_id INT');
  const s=crypto.randomBytes(8).toString('hex'),d=get('SELECT name FROM doctors WHERE id=1');
  if(d&&!AP)run("INSERT OR IGNORE INTO users(username,pass,salt,name,role,target,doctor_id) VALUES('doctor',?,?,?,'doctor',0,1)",hash('1234',s),s,d.name);
}
if(!all('PRAGMA table_info(users)').some(c=>c.name==='active'))db.exec('ALTER TABLE users ADD COLUMN active INT DEFAULT 1');
for(const [c,t] of [['phone','TEXT'],['email','TEXT'],['area','TEXT'],['bmdc','TEXT'],['status',"TEXT DEFAULT 'approved'"],['reset_req','INT DEFAULT 0']])
  if(!all('PRAGMA table_info(users)').some(x=>x.name===c))db.exec(`ALTER TABLE users ADD COLUMN ${c} ${t}`);
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS ux_email ON users(email)');db.exec('CREATE UNIQUE INDEX IF NOT EXISTS ux_phone ON users(phone)');

// One-time administrative password recovery.
// Set ADMIN_RESET_PASSWORD in the hosting environment, deploy once, then REMOVE
// that environment variable immediately. Existing application data is untouched.
const RESET_ADMIN_PASSWORD=process.env.ADMIN_RESET_PASSWORD;
if(RESET_ADMIN_PASSWORD){
  if(RESET_ADMIN_PASSWORD.length<8)throw Error('ADMIN_RESET_PASSWORD needs 8+ characters');
  const s=crypto.randomBytes(16).toString('hex');
  const existing=get("SELECT id FROM users WHERE role='admin' ORDER BY id LIMIT 1");
  if(existing){
    run("UPDATE users SET pass=?,salt=?,active=1,status='approved',reset_req=0 WHERE id=?",
      hash(RESET_ADMIN_PASSWORD,s),s,existing.id);
  }else{
    if(get("SELECT 1 x FROM users WHERE username='admin'"))
      throw Error("Cannot create admin: username 'admin' is already assigned to another account");
    run("INSERT INTO users(username,pass,salt,name,role,target,active,status) VALUES('admin',?,?,'ব্যবস্থাপক','admin',0,1,'approved')",
      hash(RESET_ADMIN_PASSWORD,s),s);
  }
}
module.exports={run,all,get,day,hash};
