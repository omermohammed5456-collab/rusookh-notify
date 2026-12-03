const admin=require('firebase-admin');
admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
const db=admin.firestore(),FV=admin.firestore.FieldValue;
const SITE=(process.env.SITE_URL||'').replace(/\/$/,'')||'https://example.com';
const TEST=process.argv.includes('--test');
const TR={h:1208,1:604,2:302,3:202,4:151};
const p2=x=>String(x).padStart(2,'0');
const now=new Date((process.env.NOW?Date.parse(process.env.NOW):Date.now())+2*3600e3); // توقيت السودان UTC+2
const iso=t=>t.getUTCFullYear()+'-'+p2(t.getUTCMonth()+1)+'-'+p2(t.getUTCDate());
const today=iso(now),mins=now.getUTCHours()*60+now.getUTCMinutes();
const add=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return iso(new Date(Date.UTC(y,m-1,d+n)))};
const diff=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const SL=[{k:'a',from:720,to:960},{k:'b',from:1200,to:1320},{k:'c',from:1380,to:1435}];
const NOON=['نصف يومك مضى وورد اليوم في انتظارك. خطوة صغيرة الآن تشد همتك، بسم الله.','اجعل لحفظك نصيباً من يومك. ابدأ الآن ولو بالقليل، فالقليل الدائم خير.','همّتك أكبر من التأجيل. افتح رسوخ وأتمم مهام اليوم بإذن الله.'];
const MSG={a:()=>['منتصف اليوم 🌿',NOON[diff('2026-01-01',today)%3]],b:()=>['باقي ٤ ساعات على نهاية يومك ⏳','لم تُتمّ مهام اليوم بعد. ابدأ الآن قبل أن يُحسب عليك تفريط.'],c:()=>['تحذير: باقي ساعة واحدة ⚠️','عند ١٢ منتصف الليل بتوقيت السودان يُحسب عليك تفريط. أتمم مهامك الآن.']};
function pending(S){ // true لو اليوم غير مكتمل ويحتاج تذكير
  if(!S||!S.st||!TR[S.t]||today<S.st)return false;
  const z=new Set();(S.ex||[]).forEach(x=>{for(let i=0;i<=diff(x.a,x.b);i++)z.add(add(x.a,i))});
  if(z.has(today))return false;
  let c=0;for(let i=0;i<diff(S.st,today);i++){const k=add(S.st,i);if(!z.has(k)&&S.dn&&S.dn[k])c++}
  if((S.off||0)+c+1>TR[S.t]+12)return false;
  return !(S.dn&&S.dn[today])}
async function send(tokens,title,body,tag){
  const r=await admin.messaging().sendEachForMulticast({tokens,notification:{title,body},webpush:{fcmOptions:{link:SITE+'/'},notification:{icon:SITE+'/icon-192.png',tag,dir:'rtl',lang:'ar'}}});
  const bad=[];r.responses.forEach((x,i)=>{if(!x.success){console.log('فشل',x.error&&x.error.code);if(/not-registered|invalid-registration|invalid-argument/.test(x.error&&x.error.code||''))bad.push(tokens[i])}});
  return bad}
(async()=>{
  if(TEST){const s=await db.collection('push').get();for(const d of s.docs){try{const t=(Array.isArray(d.data().t)?d.data().t:[]).slice(-10);if(t.length)await send(t,'رسوخ 🌿','هذا إشعار تجريبي. الإشعارات تعمل بنجاح.','rsk-test')}catch(e){console.error('تخطي',d.id,e&&e.code||e&&e.message)}}console.log('تم إرسال التجربة');return}
  const slot=SL.find(x=>mins>=x.from&&mins<x.to);if(!slot){console.log('خارج نوافذ الإرسال',today,mins);return}
  const snap=await db.collection('push').get();let n=0;
  for(const d of snap.docs){
    try{
      const P=d.data(),raw=Array.isArray(P.t)?P.t:[],tokens=raw.slice(-10);if(!tokens.length)continue; // نبقي أحدث ١٠ رموز فقط
      const sent=P.sent&&P.sent.d===today?P.sent:{d:today};if(sent[slot.k])continue;
      const u=await db.collection('users').doc(d.id).get();if(!u.exists)continue;
      let S;try{S=JSON.parse(u.data().s)}catch(e){continue}
      if(!pending(S))continue;
      const[t,b]=MSG[slot.k](),bad=await send(tokens,t,b,'rsk-'+slot.k);n++;
      const upd={sent:{...sent,[slot.k]:true}};
      if(bad.length||raw.length>tokens.length)upd.t=tokens.filter(x=>!bad.includes(x));
      await d.ref.set(upd,{merge:true})
    }catch(e){console.error('تخطي مستخدم بسبب خطأ',d.id,e&&e.code||e&&e.message)} // خطأ مستخدم واحد لا يوقف الباقين
  }
  console.log('أُرسل إلى',n,'مستخدم، الفترة',slot.k)})().catch(e=>{console.error(e);process.exit(1)});
