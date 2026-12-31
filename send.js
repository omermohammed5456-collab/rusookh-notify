const admin=require('firebase-admin');
admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
const db=admin.firestore(),FV=admin.firestore.FieldValue;
const SITE=(process.env.SITE_URL||'').replace(/\/$/,'')||'https://example.com';
const TEST=process.argv.includes('--test');
setTimeout(()=>{console.error('انتهت مهلة التشغيل (٨ دقائق)');process.exit(1)},8*60e3).unref();
const TR={h:1208,1:604,2:302,3:202,4:151};
const p2=x=>String(x).padStart(2,'0');
let NOWMS,now,today,mins;
const iso=t=>t.getUTCFullYear()+'-'+p2(t.getUTCMonth()+1)+'-'+p2(t.getUTCDate());
function setClock(ms){NOWMS=ms;now=new Date(ms+2*3600e3);today=iso(now);mins=now.getUTCHours()*60+now.getUTCMinutes()} // توقيت السودان UTC+2
const mm=(o,d)=>{const r={d};if(o&&o.d===d)for(const k in o)if(k!=='d'&&typeof o[k]==='number')r[k]=o[k];return r}; // لا نثق إلا بعلامات رقمية (وقت الإرسال)، فلا تؤثر بقايا الأمس
const REAL_NOW=process.env.NOW?Date.parse(process.env.NOW):Date.now();setClock(REAL_NOW);
const add=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return iso(new Date(Date.UTC(y,m-1,d+n)))};
const diff=(a,b)=>{const v=Math.round((Date.parse(b)-Date.parse(a))/864e5);return Number.isFinite(v)?Math.max(-4000,Math.min(4000,v)):NaN};
const SL=[{k:'a',from:737,to:960},{k:'b',from:1217,to:1320},{k:'c',from:1397,to:1435}]; // تبدأ ١٢:١٧ و٨:١٧ و١١:١٧
const NOON=['نصف يومك مضى وورد اليوم في انتظارك. خطوة صغيرة الآن تشد همتك، بسم الله.','اجعل لحفظك نصيباً من يومك. ابدأ الآن ولو بالقليل، فالقليل الدائم خير.','همّتك أكبر من التأجيل. افتح رسوخ وأتمم مهام اليوم بإذن الله.'];
const AD=x=>String(x).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const DW=c=>c===1?'يوم':c===2?'يومان':c<=10?AD(c)+' أيام':AD(c)+' يوماً';
function rem(S){const r=S&&S.rm;if(!r||r.d!==today||!Array.isArray(r.l)||!r.l.length)return '';const l=r.l.slice(0,3).join('، ')+(r.l.length>3?' و'+AD(r.l.length-3)+' أخرى':'');return ' المتبقي: '+l+'.'}
const MSG={a:S=>['منتصف اليوم 🌿',NOON[diff('2026-01-01',today)%3]+rem(S)],b:S=>['باقي ٤ ساعات على نهاية يومك ⏳','لم تُتمّ مهام اليوم بعد.'+(rem(S)||' ابدأ الآن قبل أن يُحسب عليك تفريط.')],c:S=>['تحذير: باقي ساعة واحدة ⚠️','عند ١٢ منتصف الليل بتوقيت السودان يُحسب عليك تفريط.'+(rem(S)||' أتمم مهامك الآن.')]};
const SOFT={a:S=>['مراجعتك في انتظارك 🌿','ولو بالقليل، راجع محفوظك اليوم ليبقى راسخاً.'+rem(S)],b:S=>['قبل أن ينتهي يومك 🌿','إن تيسّر لك، راجع محفوظك اليوم.'+rem(S)]}; // لا تذكير «c» في هذه الأيام
const PH=[['خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ','رواه البخاري'],['أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ','متفق عليه'],['اقْرَؤُوا الْقُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ الْقِيَامَةِ شَفِيعًا لِأَصْحَابِهِ','رواه مسلم'],['يُقَالُ لِصَاحِبِ الْقُرْآنِ: اقْرَأْ وَارْتَقِ وَرَتِّلْ كَمَا كُنْتَ تُرَتِّلُ فِي الدُّنْيَا، فَإِنَّ مَنْزِلَتَكَ عِنْدَ آخِرِ آيَةٍ تَقْرَؤُهَا','رواه أبو داود والترمذي'],['وَلَقَدْ يَسَّرْنَا الْقُرْآنَ لِلذِّكْرِ فَهَلْ مِن مُّدَّكِرٍ','سورة القمر ١٧'],['إِنَّ مَعَ الْعُسْرِ يُسْرًا','سورة الشرح ٦'],['فَاسْتَقِمْ كَمَا أُمِرْتَ','سورة هود ١١٢'],['صفحة اليوم خطوة قريبة من ختمتك، فلا تؤجّلها.',''],['لا تقارن سرعتك بغيرك، يكفيك أن تستمر.',''],['تكرارك اليوم هو رسوخ حفظك غداً.',''],['كل مرة تراجع فيها تُثبّت ما حفظت.',''],['أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ','سورة الرعد ٢٨'],['إنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى','متفق عليه، الأربعون النووية ١'],['إنَّ الْحَلَالَ بَيِّنٌ، وَإِنَّ الْحَرَامَ بَيِّنٌ، وَبَيْنَهُمَا أُمُورٌ مُشْتَبِهَاتٌ','متفق عليه، الأربعون النووية ٦'],['فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ','سورة البقرة ١٥٢'],['عجبا لأمر المؤمن إن أمره كله له خير، وليس ذلك لأحد إلا للمؤمن','رواه مسلم، رياض الصالحين ٢٧'],['الدِّينُ النَّصِيحَةُ','رواه مسلم، الأربعون النووية ٧'],['مَا نَهَيْتُكُمْ عَنْهُ فَاجْتَنِبُوهُ، وَمَا أَمَرْتُكُمْ بِهِ فَأْتُوا مِنْهُ مَا اسْتَطَعْتُمْ','متفق عليه، الأربعون النووية ٩'],['إِنَّا نَحْنُ نَزَّلْنَا الذِّكْرَ وَإِنَّا لَهُ لَحَٰفِظُونَ','سورة الحجر ٩'],['إنَّ اللَّهَ طَيِّبٌ لَا يَقْبَلُ إلَّا طَيِّبًا','رواه مسلم، الأربعون النووية ١٠'],['دَعْ مَا يُرِيبُكَ إلَى مَا لَا يُرِيبُكَ','رواه الترمذي والنسائي، الأربعون النووية ١١'],['وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا','سورة المزمل ٤'],['مِنْ حُسْنِ إسْلَامِ الْمَرْءِ تَرْكُهُ مَا لَا يَعْنِيهِ','رواه الترمذي وابن ماجه، الأربعون النووية ١٢'],['لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ','متفق عليه، الأربعون النووية ١٣'],['إنما الصبر عند الصدمة الأولى','متفق عليه، رياض الصالحين ٣١'],['وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا','سورة الطلاق ٢'],['مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ','متفق عليه، الأربعون النووية ١٥'],['لَا تَغْضَبْ','رواه البخاري، الأربعون النووية ١٦'],['وَلَا تَهِنُوا وَلَا تَحْزَنُوا وَأَنتُمُ الْأَعْلَوْنَ إِن كُنتُم مُّؤْمِنِينَ','سورة آل عمران ١٣٩'],['إنَّ اللَّهَ كَتَبَ الْإِحْسَانَ عَلَى كُلِّ شَيْءٍ','رواه مسلم، الأربعون النووية ١٧'],['اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ، وَأَتْبِعْ السَّيِّئَةَ الْحَسَنَةَ تَمْحُهَا','رواه الترمذي، الأربعون النووية ١٨'],['وَإِذْ تَأَذَّنَ رَبُّكُمْ لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ','سورة إبراهيم ٧'],['احْفَظْ اللَّهَ يَحْفَظْكَ، احْفَظْ اللَّهَ تَجِدْهُ تُجَاهَكَ','رواه الترمذي، الأربعون النووية ١٩'],['ليس الشديد بالصرعة، إنما الشديد الذي يملك نفسه عند الغضب','متفق عليه، رياض الصالحين ٤٥'],['إذَا لَمْ تَسْتَحِ فَاصْنَعْ مَا شِئْتَ','رواه البخاري، الأربعون النووية ٢٠'],['لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا','سورة الزمر ٥٣'],['آمَنْتُ بِاللَّهِ ثُمَّ اسْتَقِمْ','رواه مسلم، الأربعون النووية ٢١'],['الطَّهُورُ شَطْرُ الْإِيمَانِ','رواه مسلم، الأربعون النووية ٢٣'],['وَقُل رَّبِّ زِدْنِي عِلْمًا','سورة طه ١١٤'],['الْبِرُّ حُسْنُ الْخُلُقِ، وَالْإِثْمُ مَا حَاكَ فِي صَدْرِكَ','رواه مسلم، الأربعون النووية ٢٧'],['كُنْ فِي الدُّنْيَا كَأَنَّكَ غَرِيبٌ أَوْ عَابِرُ سَبِيلٍ','رواه البخاري، الأربعون النووية ٤٠'],['وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ','سورة غافر ٦٠'],['يَا ابْنَ آدَمَ! إِنَّكَ مَا دَعَوْتَنِي وَرَجَوْتَنِي غَفَرْتُ لَكَ','حديث قدسي رواه الترمذي، الأربعون النووية ٤٢'],['لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ','سورة البقرة ٢٨٦']];
const MILE=[7,14,30,50,100,200,365];
function streak(S){let c=0,k=today;if(!(S.dn&&S.dn[k]))k=add(k,-1);while(S.dn&&S.dn[k]){c++;k=add(k,-1);if(c>1000)break}return c}
function quiet(m,nt){if(!nt||!nt.z)return false;const a=+nt.zs>=0?+nt.zs:1380,b=+nt.ze>=0?+nt.ze:300;return a>b?(m>=a||m<b):(m>=a&&m<b)}

/* ===== أوقات الصلاة: نفس خوارزمية التطبيق (index.html) حرفياً ===== */
const IBMT={eg:['الهيئة المصرية',19.5,17.5],mwl:['رابطة العالم الإسلامي',18,17],mk:['أم القرى',18.5,'90'],kr:['كراتشي',18,18]};
function ibPT(y,m,d,la,lo,tz,mt,as){const R=Math.PI/180,sn=x=>Math.sin(x*R),cs=x=>Math.cos(x*R),tn=x=>Math.tan(x*R),fx=(a,b)=>a-b*Math.floor(a/b),asn=x=>Math.asin(x)/R,acs=x=>Math.acos(x)/R,at2=(a,b)=>Math.atan2(a,b)/R;let Y=y,M=m;if(M<=2){Y-=1;M+=12}const A=Math.floor(Y/100),B=2-A+Math.floor(A/4),jd=Math.floor(365.25*(Y+4716))+Math.floor(30.6001*(M+1))+d+B-1524.5-lo/360;
const sp=t=>{const D=jd+t-2451545,g=fx(357.529+.98560028*D,360),q=fx(280.459+.98564736*D,360),L=fx(q+1.915*sn(g)+.02*sn(2*g),360),e=23.439-3.6e-7*D,RA=fx(at2(cs(e)*sn(L),cs(L))/15,24);return{dc:asn(sn(e)*sn(L)),eq:q/15-RA}},md=t=>fx(12-sp(t).eq,24),sa=(g,t,c)=>{const dc=sp(t).dc,k=(-sn(g)-sn(la)*sn(dc))/(cs(la)*cs(dc));return md(t)+(c?-1:1)*acs(k)/15},as_=(f,t)=>{const dc=sp(t).dc;return sa(-Math.atan(1/(f+tn(Math.abs(la-dc))))/R,t)};
const o=tz-lo/15,mg=sa(.833,18/24)+o,r={f:sa(mt[1],5/24,1)+o,z:md(12/24)+o,a:as_(as,13/24)+o,m:mg,i:typeof mt[2]==='number'?sa(mt[2],18/24)+o:mg+(+mt[2])/60};for(const k in r)r[k]=isFinite(r[k])?Math.round(fx(r[k],24)*60)%1440:NaN;return r}
function ibTz(tz,y,m,d){const dt=new Date(Date.UTC(y,m-1,d,12)),p={};new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}).formatToParts(dt).forEach(x=>p[x.type]=+x.value);return(Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-dt.getTime())/36e5}
const PN={f:'الفجر',z:'الظهر',a:'العصر',m:'المغرب',i:'العشاء'},PW=30; // PW: أقصى تأخير مقبول بالدقائق بعد دخول الوقت
function localNow(tz){const p={};new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}).formatToParts(new Date(NOWMS)).forEach(x=>p[x.type]=+x.value);return{y:p.year,m:p.month,d:p.day,min:p.hour*60+p.minute}}
function prayerDue(S){ // الصلوات التي دخل وقتها قبل أقل من PW دقيقة بتوقيت المستخدم
  const p=S&&S.ib&&S.ib.pr,N=(S&&S.nt)||{};if(N.p===0||!p||!+p.on||!isFinite(p.la)||!isFinite(p.lo)||!p.tz)return null;
  try{const L=localNow(p.tz),ad=p.ad||{},h=S.ib.h||{},r=ibPT(L.y,L.m,L.d,p.la,p.lo,ibTz(p.tz,L.y,L.m,L.d),IBMT[p.m]||IBMT.eg,p.a||1),due=[];
    const all={};for(const k in PN){let t=r[k];if(!isFinite(t))continue;t=((t+(+ad[k]||0))%1440+1440)%1440;all[k]=t;if(L.min>=t&&L.min-t<PW&&!(h[k]>0)&&!quiet(mins,N))due.push(k)}
    return{date:L.y+'-'+p2(L.m)+'-'+p2(L.d),due,city:p.c,all}}catch(e){return null}}
function pending(S){ // 0 لا تذكير · 1 ورد اليوم غير مكتمل · 2 مراجعة وربط فقط (عذر أو قبل البداية): تذكير لطيف بلا «تفريط»
  if(!S||S.np||!S.st||!TR[S.t])return 0;
  const z=new Set();(Array.isArray(S.ex)?S.ex.slice(0,200):[]).forEach(x=>{for(let i=0;i<=diff(x.a,x.b);i++)z.add(add(x.a,i))});
  const soft=today<S.st||z.has(today);
  let c=0;for(let i=0;i<diff(S.st,today);i++){const k=add(S.st,i);if(!z.has(k)&&S.dn&&S.dn[k])c++}
  const p=(S.off||0)+c;
  if(!S.rv){if(soft||p+1>TR[S.t]+12)return 0} // لم يفتح النسخة الجديدة بعد: السلوك القديم
  else if(soft&&p<1)return 0; // لا محفوظ فلا مراجعة (وبعد الختم تستمر، فلا حاجة لعدد المقاطع العكسية)
  const r=S.rm;if(r&&r.d===today&&Array.isArray(r.l)&&!r.l.length)return 0;
  if(!soft&&S.dn&&S.dn[today])return 0;
  return soft?2:1}
function ptOf(S){const p=S&&S.ib&&S.ib.pr;if(!p||!isFinite(p.la)||!isFinite(p.lo)||!p.tz)return null;
  try{const L=localNow(p.tz),ad=p.ad||{},r=ibPT(L.y,L.m,L.d,p.la,p.lo,ibTz(p.tz,L.y,L.m,L.d),IBMT[p.m]||IBMT.eg,p.a||1),o={};
    for(const k in PN){const t=r[k];if(!isFinite(t))continue;o[k]=((t+(+ad[k]||0))%1440+1440)%1440}return{L,t:o}}catch(e){return null}}
function hijri(ds){try{const g={};new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',timeZone:'UTC'}).formatToParts(new Date(ds+'T12:00:00Z')).forEach(x=>g[x.type]=parseInt(x.value));return isFinite(g.day)&&isFinite(g.month)?{d:g.day,m:g.month}:null}catch(e){return null}}
function occasion(){ // مناسبة الغد (تُرسل مساء اليوم السابق)
  const dow=now.getUTCDay(),h=hijri(add(today,1));
  if(h){if(h.m===12&&h.d===9)return['bd','غداً يوم عرفة 🤲','يُستحب صيامه لغير الحاج، وهو يكفّر ذنوب سنتين بإذن الله.'];
    if(h.m===1&&h.d===9)return['bd','غداً تاسوعاء','يُستحب صيامه مع عاشوراء.'];
    if(h.m===1&&h.d===10)return['bd','غداً عاشوراء 🌙','صيامه يكفّر سنة ماضية بإذن الله.'];
    if([13,14,15].includes(h.d)&&h.m!==12)return['bd','الأيام البيض 🌕','غداً من الأيام البيض، يُستحب صيامها (١٣ و١٤ و١٥ من الشهر الهجري).']}
  if(dow===0)return['bd','غداً الاثنين 🌙','يُستحب صيام الاثنين والخميس.'];
  if(dow===3)return['bd','غداً الخميس 🌙','يُستحب صيام الاثنين والخميس.'];
  return null}
/* خيارات كل نوع إشعار: القسم الذي يُفتح عند الضغط، والإلحاح (high يوصل أسرع على أندرويد حتى في وضع توفير الطاقة)، وبقاء إشعار الصلاة حتى يُغلق */
function optFor(tag){
  if(/^rsk-p-/.test(tag))return{go:'ib',hi:1,ri:1};
  if(/^rsk-a-/.test(tag))return{go:'az',hi:1};
  if(tag==='rsk-w')return{go:'mk',hi:1};
  if(tag==='rsk-o-w')return{go:'ib'};
  return{}}
let LASTOK=0;
async function send(tokens,title,body,tag){
  const o=optFor(tag||''),url=SITE+'/'+(o.go?'?go='+o.go:'');
  const wn={icon:SITE+'/icon-192.png',badge:SITE+'/icon-192.png',tag,dir:'rtl',lang:'ar',vibrate:o.hi?[200,100,200]:[120]};if(o.ri)wn.requireInteraction=true;if(tag)wn.renotify=true; /* الوسم ثابت يومياً، فبلا renotify يحلّ إشعار اليوم محل أمس بصمت */
  const r=await admin.messaging().sendEachForMulticast({tokens,notification:{title,body},data:{url,tag:String(tag||'')},webpush:{headers:{Urgency:o.hi?'high':'normal',TTL:String(o.hi?1800:21600)},fcmOptions:{link:url},notification:wn}});
  const bad=[];LASTOK=r.successCount;r.responses.forEach((x,i)=>{if(!x.success){const c=x.error&&x.error.code||'',mg=String(x.error&&x.error.message||'').slice(0,140);console.log('فشل',c,mg);
    /* نحذف الرمز فقط إن كان الرمز نفسه تالفاً، لا إن رُفضت الحمولة (وإلا ضاعت رموز الجميع) */
    if(/not-registered|invalid-registration/.test(c)||(/invalid-argument/.test(c)&&/registration token/i.test(mg)))bad.push(tokens[i])}});
  return bad}

let n=0,np=0,nm=0,nw=0,na=0,no=0,nx=0;
/* المنطق الكامل لمستخدم واحد في اللحظة الحالية (setClock). io.send و io.save يُستبدلان عند التخطيط بنسخ لا ترسل ولا تكتب */
async function runUser(P,S,io){
  const raw=Array.isArray(P.t)?P.t:[],tokens=raw.slice(-10);if(!tokens.length)return 0;
  const slot=SL.find(x=>mins>=x.from&&mins<x.to);let fired=0;
  const sent=mm(P.sent,today);
  const NT=S.nt||{},qz=quiet(mins,NT),needSlot=slot&&!sent[slot.k]&&NT.h!==0&&!(qz&&slot.k!=='c');
      let live=tokens;const upd={};
      const go=async(t,b,tag)=>{fired++;const bad=await io.send(live,t,b,tag);live=live.filter(x=>!bad.includes(x))};
      const pk=needSlot?pending(S):0,mf=pk===2?SOFT[slot.k]:pk?MSG[slot.k]:null;
      if(mf){const[t,b]=mf(S);await go(t,b,'rsk-'+slot.k);n++;upd.sent={...sent,[slot.k]:NOWMS}}
      /* تشجيع عند بلوغ أيام متتالية (بعد إتمام اليوم) */
      if(NT.h!==0&&!qz&&live.length&&mins>=600&&S.dn&&S.dn[today]){const c=streak(S);if(MILE.includes(c)&&!(P.ms&&P.ms.d===today&&P.ms.c===c)){const U_=c<=10?AD(c)+' أيام متتالية':AD(c)+' يوماً متتالياً';await go('ما شاء الله، '+U_+' 🌟','أتممت مهامك '+U_+'. بارك الله في همّتك، واصل.','rsk-ms');upd.ms={d:today,c};nm++}}
      /* ورد قراءة القرآن */
      const W=S.mk&&S.mk.wd;
      if(NT.q!==0&&W&&W.on&&!(W.dn&&W.dn[today])&&live.length&&!qz){const qh=Number.isFinite(+NT.qh)?+NT.qh:1260,ws=mm(P.ws,today);
        if(mins>=qh&&mins-qh<PW&&!ws.q){const rg=W.rg&&W.rg[today]||[W.pos||1,Math.min(604,(W.pos||1)+(W.g||5)-1)],rd=(W.lg&&W.lg[today]||[]).length,tot=rg[1]-rg[0]+1;
          await go('ورد القرآن 📖','ورد اليوم: '+(tot>1?'من صفحة '+AD(rg[0])+' إلى '+AD(rg[1]):'صفحة '+AD(rg[0]))+(rd?'، وقرأت '+AD(rd)+' منها':'')+'. افتح المصحف وأتمّه بإذن الله.','rsk-w');upd.ws={...ws,q:NOWMS};nw++}}
      /* عبارة اليوم + ملخص الأسبوع + تذكير الغياب */
      if(live.length&&!qz){const xs=mm(P.xs,today);let ch=false;const win=t=>mins>=t&&mins-t<PW;
        const fx=async(k,ti,bo)=>{if(xs[k]||!live.length)return;await go(ti,bo,'rsk-x-'+k);xs[k]=NOWMS;ch=true;nx++};
        if(NT.qd&&S.st){const t=Number.isFinite(+NT.qdh)?+NT.qdh:420;if(win(t)){const q=PH[Math.max(0,diff(S.st,today))%PH.length];await fx('q','عبارة اليوم 🌿',q[0]+(q[1]?' — '+q[1]:''))}}
        if(NT.wk!==0&&S.st&&now.getUTCDay()===5&&win(1080)){let c=0;for(let i=0;i<7;i++)if(S.dn&&S.dn[add(today,-i)])c++;const W=S.mk&&S.mk.wd,wc=W&&W.on?Object.keys(W.dn||{}).filter(k=>k>add(today,-7)&&k<=today).length:0,sk=streak(S);
          if(c>0)await fx('wk','ملخص أسبوعك 📊','أتممت '+AD(c)+' من ٧ أيام'+(sk>1?'، وسلسلتك '+DW(sk):'')+(W&&W.on&&wc?'، وورد القرآن '+DW(wc):'')+'. جزاك الله خيراً، وأسبوعاً مباركاً.')}
        if(NT.ab!==0&&S.u&&win(1020)){const ds=Math.floor((NOWMS-S.u)/864e5),ab=P.ab&&P.ab.u===S.u?P.ab:{u:S.u,n:0},lv=ds>=7?7:ds>=3?3:0;
          if(lv&&(ab.n||0)<lv){await go('اشتقنا لك 🌿','غبت '+AD(ds)+' أيام عن رسوخ. ارجع ولو بخطوة صغيرة، فالقليل الدائم خير.','rsk-ab');upd.ab={u:S.u,n:lv};nx++}}
        if(ch)upd.xs=xs}
      /* أذكار الصباح والمساء والنوم */
      if(NT.a!==0&&!qz&&live.length){const as=mm(P.as,today),pt=ptOf(S),Lm=pt?pt.L.min:mins,dnl=((S.az||{}).dn||{})[today]||[],M=S.azm||{};let ch=false;
        const AT=[['am',pt&&pt.t.f!=null?(pt.t.f+20)%1440:360,'أذكار الصباح 🌅','ابدأ يومك بذكر الله، فهو حصنك لهذا اليوم.'],['pm',pt&&pt.t.m!=null?(pt.t.m-40+1440)%1440:1020,'أذكار المساء 🌇','اختم نهارك بالذكر قبل غروب الشمس.'],['sl',1320,'أذكار النوم 🌙','لا تنم قبل أذكار النوم، حفظك الله.']];
        for(const[k,t,ti,bo]of AT){if(as[k]||!live.length)continue;if(Lm>=t&&Lm-t<PW&&!(M[k]&&dnl.includes(M[k]))){await go(ti,bo,'rsk-a-'+k);as[k]=NOWMS;ch=true;na++}}
        if(ch)upd.as=as}
      /* أوقات يُرجى فيها الدعاء: عصر الجمعة، عرفة، ليالي الوتر من العشر الأواخر (نفس شروط التطبيق ومفتاحه) */
      if((S.az||{}).jwr!==0&&!qz&&live.length){const du=mm(P.du,today),h=hijri(today),pt=ptOf(S),win=t=>mins>=t&&mins-t<PW;
        const asr=pt&&pt.t.a!=null&&pt.L.d===now.getUTCDate()?(pt.t.a+15)%1440-pt.L.min+mins:960;
        const af=h&&h.m===12&&h.d===9?'يوم عرفة':now.getUTCDay()===5?'عصر الجمعة':'',ng=h&&h.m===9&&h.d>=20&&h.d<=28&&h.d%2===0?'ليلة وتر من العشر الأواخر':'';
        for(const[k,w,t]of[['af',af,asr],['ng',ng,1260]]){if(!w||du[k]||!live.length||!win(t))continue;await go('وقت دعاء 🤲',w+': لا تنس جوامع الدعاء.','rsk-a-du');du[k]=NOWMS;upd.du=du;na++}}
      /* ملخص العبادات والمناسبات */
      if(live.length&&!qz&&(NT.wo!==0||NT.oc!==0)){const os=mm(P.os,today);let ch=false;
        const win=t=>mins>=t&&mins-t<PW,fire=async(k,ti,bo)=>{if(os[k]||!live.length)return;await go(ti,bo,'rsk-o-'+k);os[k]=NOWMS;ch=true;no++},ib=S.ibr,wh=Number.isFinite(+NT.wh)?+NT.wh:1290;
        if(NT.wo!==0&&ib&&ib.d===today&&ib.n>0&&win(wh))await fire('w','عباداتك اليوم 🤲','باقي عليك '+AD(ib.n)+' من '+AD(ib.t)+' عبادات'+(ib.l&&ib.l.length?': '+ib.l.join('، '):'')+'.');
        if(NT.oc!==0){if(now.getUTCDay()===5&&win(510))await fire('fr','جمعة مباركة 🕌','لا تنس سورة الكهف والإكثار من الصلاة على النبي ﷺ.');
          if(win(1140)){const o=occasion();if(o)await fire(o[0],o[1],o[2])}}
        if(ch)upd.os=os}
      const pd=prayerDue(S);
      if(pd&&live.length){const ps=mm(P.ps,pd.date);let ch=false;
        for(const k of pd.due){if(ps[k]||!live.length)continue;
          const at=pd.city&&pd.city!=='موقعي الحالي'?' في '+pd.city:'';
          const ord=['f','z','a','m','i'],nk=ord.find(x=>pd.all&&pd.all[x]>pd.all[k]),f12=t=>{const h=Math.floor(t/60),m=t%60;return AD((h%12||12)+':'+p2(m))+(h<12?' ص':' م')},nxt=nk?' الصلاة القادمة: '+PN[nk]+' '+f12(pd.all[nk])+'.':'';await go('حان وقت '+PN[k]+' 🕌','دخل الآن وقت صلاة '+PN[k]+at+'.'+nxt,'rsk-p-'+k);ps[k]=NOWMS;ch=true;np++}
        if(ch)upd.ps=ps}
      if(live.length<tokens.length||raw.length>tokens.length)upd.t=live;
      if(Object.keys(upd).length)await io.save(upd)
  return fired}

/* ===== الجدولة: لكل مستخدم قائمة دلائل (كل ٥ دقائق) يُرسل له فيها شيء، فلا نقرأ إلا من عنده إشعار ===== */
const BK=300000;
let SIM={},DIAG=false;
function whyPr(S){const p=S&&S.ib&&S.ib.pr,N=(S&&S.nt)||{},h=(S&&S.ib&&S.ib.h)||{};return {hasIb:!!(S&&S.ib),hasPr:!!p,on:p?p.on:null,la:p?typeof p.la+':'+isFinite(p.la):null,lo:p?typeof p.lo+':'+isFinite(p.lo):null,tz:p?typeof p.tz:null,m:p?p.m:null,ntp:N.p,nta:N.a,hid:Object.keys(h).filter(k=>h[k]>0).join(''),pt:!!ptOf(S),pd:!!prayerDue(S)}}
async function planFor(S){ // يحاكي المنطق نفسه من بداية اليوم (UTC) إلى نهاية الغد
  const saved=NOWMS,d0=Math.floor(saved/864e5)*864e5,b0=Math.floor(d0/BK),b1=Math.floor((d0+2*864e5)/BK)-1,P={t:['sim']},out=[],io={send:async()=>[],save:async u=>{Object.assign(P,u)}};
  const cn=[n,np,nm,nw,na,no,nx];
  try{for(let b=b0;b<=b1;b++){setClock((b+1)*BK);if(await runUser(P,S,io)>0)out.push(b)}}finally{SIM={n,np,nm,nw,na,no,nx};setClock(saved);[n,np,nm,nw,na,no,nx]=cn}
  return out}
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
async function rebuild(id,sJson,curNb){let S;if(typeof sJson!=='string'||sJson.length>400000){console.log('تخطي بيانات كبيرة ...'+String(id).slice(-4));return false}try{S=JSON.parse(sJson)}catch(e){return false}
  const t0=Date.now(),nb=await planFor(S);if(Date.now()-t0>3000){console.log('تخطي جدولة بطيئة ...'+String(id).slice(-4),Date.now()-t0,'ms');return false}if(DIAG)console.log('تشخيص ...'+id.slice(-4),'· دلاء:',nb.length,'· محاكاة:',JSON.stringify(SIM),'· بيانات:',JSON.stringify(whyPr(S)));if(!same(nb,curNb)){await db.collection('push').doc(id).set({nb},{merge:true});return true}return false}
async function main(){
  const metaRef=db.collection('meta').doc('cron'),mg=await metaRef.get(),M=mg.exists?mg.data():null;
  const utcDay=new Date(REAL_NOW).toISOString().slice(0,10),utcH=new Date(REAL_NOW).getUTCHours();
  const toB=Math.floor(REAL_NOW/BK)-1,fromB=M&&Number.isFinite(M.lastB)?Math.max(M.lastB+1,toB-5):toB+1;
  DIAG=!(M&&M.diag3);const full=DIAG||!M||!Number.isFinite(M.fullAt)||REAL_NOW-M.fullAt>=6*36e5,since=M&&Number.isFinite(M.lastMs)?M.lastMs-60000:0;
  let nReb=0,nWr=0,nFire=0,seen=new Set();
  /* ٢) الإرسال: من عنده إشعار في الدلاء المنقضية منذ آخر تشغيل */
  for(let b=fromB;b<=toB;b++){
    const q=await db.collection('push').where('nb','array-contains',b).get();
    for(const d of q.docs){if(seen.has(d.id))continue;seen.add(d.id);
      try{const P=d.data(),u=await db.collection('users').doc(d.id).get();if(!u.exists)continue;let S;try{const sj=u.data().s;if(typeof sj!=='string'||sj.length>400000)continue;S=JSON.parse(sj)}catch(e){continue}
        const f=await runUser(P,S,{send,save:async upd=>{await d.ref.update(upd)}});if(f>0)nFire++;
        else{const pd=prayerDue(S),pt=ptOf(S),mk=o=>o&&typeof o==='object'?Object.keys(o).filter(k=>o[k]===true).join(''):'';
          console.log('مجدول ولم يُرسل ...'+d.id.slice(-4),'· دلو',new Date((b+1)*BK).toISOString().slice(11,16)+'Z','· الآن',new Date(NOWMS).toISOString().slice(11,19)+'Z','· due:',pd?pd.due.join(''):'null','· منذ دخول الوقت (د):',pt?Object.keys(pt.t).map(k=>k+Math.round(pt.L.min-pt.t[k])).join(','):'null','· ps:',P.ps?P.ps.d+':'+mk(P.ps):'-','· رموز:',(P.t||[]).length)}}
      catch(e){console.error('تخطي مستخدم بسبب خطأ',d.id,e&&e.code||e&&e.message)}}}
  /* تحديث الجداول بعد الإرسال حتى لا يتأخر إشعار بسبب إعادة البناء */
  /* ١) تحديث الجداول: الكل مرة في اليوم (أو أول تشغيل)، وإلا من تغيّرت بياناتهم أو سجّلوا رمزاً جديداً منذ آخر تشغيل */
  try{
    if(full){const ps=await db.collection('push').get();for(const d of ps.docs){try{const P=d.data();if(!(Array.isArray(P.t)&&P.t.length))continue;const u=await db.collection('users').doc(d.id).get();if(!u.exists)continue;nReb++;if(await rebuild(d.id,u.data().s,P.nb))nWr++}catch(e){console.error('جدولة',d.id,e&&e.message)}}}
    else{const ch=new Map();
      const a=await db.collection('users').where('u','>',since).get();a.docs.forEach(d=>ch.set(d.id,d.data().s));
      const b=await db.collection('push').where('u','>',since).get();
      for(const d of b.docs){if(!ch.has(d.id)){const u=await db.collection('users').doc(d.id).get();if(u.exists)ch.set(d.id,u.data().s)}}
      for(const[id,sj]of ch){try{const pd=await db.collection('push').doc(id).get();if(!pd.exists)continue;const P=pd.data();if(!(Array.isArray(P.t)&&P.t.length))continue;nReb++;if(await rebuild(id,sj,P.nb))nWr++}catch(e){console.error('جدولة',id,e&&e.message)}}}
  }catch(e){console.error('فشل تحديث الجداول',e&&e.message)}
  await metaRef.set({lastB:toB,lastMs:REAL_NOW,fullDay:utcDay,fullAt:full?REAL_NOW:(M&&M.fullAt)||REAL_NOW,diag3:true},{merge:true});
  console.log('دلاء:',fromB,'→',toB,'· جداول حُدّثت:',nReb,'(كُتب',nWr+')','· مستخدمون أُرسل لهم:',nFire,'· الصلاة:',np,'· تذكير:',n,'· تشجيع:',nm,'· ورد:',nw,'· أذكار:',na,'· عبادات ومناسبات:',no,'· إضافات:',nx,full?'· (تحديث كامل)':'')}
(async()=>{
  if(TEST){const s=await db.collection('push').get();for(const d of s.docs){try{const t=(Array.isArray(d.data().t)?d.data().t:[]).slice(-10);if(t.length){await send(t,'رسوخ 🌿','هذا إشعار تجريبي. الإشعارات تعمل بنجاح.','rsk-test');console.log('مستخدم ...'+d.id.slice(-4),'· رموز:',t.length,'· نجح:',LASTOK)}else console.log('مستخدم ...'+d.id.slice(-4),'· بلا رموز')}catch(e){console.error('تخطي',d.id,e&&e.code||e&&e.message)}}console.log('مستخدمون في push:',s.size);console.log('تم إرسال التجربة');return}
  await main()})().catch(e=>{console.error(e);process.exit(1)})
