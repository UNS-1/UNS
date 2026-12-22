function teamLock(db,refresh,isActive){
 const id=k=>document.getElementById(k),panel=id('keypad'),box=document.querySelector('main'),form=document.querySelector('form');
 const slot='uns.mail.trusted.v2',random=n=>crypto.getRandomValues(new Uint8Array(n)),enc=new TextEncoder();
 let digits='',confirm='',key,salt,mode='',working=false;
 const enabled=()=>!!localStorage.getItem(slot);
 const forget=()=>{if(deviceSecret)rpc('forget',{secret:deviceSecret}).catch(()=>{});deviceSecret='';wrapKey=null;key=null;localStorage.removeItem(slot);localStorage.removeItem(slot+'.errors')};
 async function derive(code,s){
 const base=await crypto.subtle.importKey('raw',enc.encode(code),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:s,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 }
 let deviceSecret='',wrapKey,request=null;
 const rpc=async(op,params={})=>{const {data,error}=await db.rpc('uns_device_gate',{op,...params});if(error||!data)throw Error();return data};
 const fromHex=s=>Uint8Array.from(s.match(/../g),c=>parseInt(c,16));
 const importWrap=s=>crypto.subtle.importKey('raw',fromHex(s),'AES-GCM',false,['encrypt','decrypt']);
 async function seal(session){
 if(!key||!wrapKey||!session?.refresh_token)return;
 const current=key,iv=random(12),nonce=random(12);
 const token=await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce},wrapKey,enc.encode(session.refresh_token));
 const payload=JSON.stringify({secret:deviceSecret,token:[...new Uint8Array(token)],nonce:[...nonce]});
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},current,enc.encode(payload));
 if(key===current)localStorage.setItem(slot,JSON.stringify({iv:[...iv],salt:[...salt],data:[...new Uint8Array(data)]}))
 }
 async function approvals(){
 if(!isActive()||box.hidden||document.hidden)return;
 try{
 const list=(await rpc('list')).requests;
 if(!list||!isActive())return;
 const area=id('requests');area.replaceChildren();
 for(const req of list){
 const card=document.createElement('article');
 const note=document.createElement('b');
 note.textContent='طلب دخول · '+req.device+' · '+new Date(req.at).toLocaleTimeString('ar-JO')+' · '+req.id.slice(0,6);
 card.append(note);
 for(const op of ['approve','deny']){
 const btn=document.createElement('button');btn.textContent=op==='approve'?'سماح':'رفض';
 btn.onclick=async()=>{try{
 card.querySelectorAll('button').forEach(el=>el.disabled=true);
 const res=await rpc(op,{rid:req.id});id('accessState').textContent=res.state==='done'?(op==='approve'?'سمحت بدخول الجهاز':'رفضت الطلب'):'انتهت صلاحية الطلب';await approvals()
 }catch{id('accessState').textContent='تعذّر تسجيل القرار. حاول مجددًا.'}};
 card.append(btn)}
 area.append(card)}
 }catch{id('accessState').textContent='تعذّر تحديث طلبات الدخول.'}
 }
 setInterval(approvals,6000);window.addEventListener('focus',approvals);
 id('cancelRequest').onclick=async()=>{const pending=request;request=null;if(pending)await rpc('cancel',pending).catch(()=>{});location.reload()};
 async function permission(secret){
 const ua=navigator.userAgent;
 const platform=/iPhone/.test(ua)?'iPhone':/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?'iPad':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/Mac/.test(ua)?'macOS':'Linux';
 const browser_name=/Edg/.test(ua)?'Edge':/Firefox|FxiOS/.test(ua)?'Firefox':/Chrome|CriOS/.test(ua)?'Chrome':'Safari';
 const started=await rpc('begin',{secret,platform,browser_name});
 if(started.state!=='pending'){id('lockError').textContent='انتظر ٣٠ ثانية أو ادخل بالحساب لتجديد تفعيل الجهاز.';return}
 request={secret,ticket_value:started.ticket};
 id('keys').hidden=id('lockBack').hidden=true;id('cancelRequest').hidden=false;
 id('lockNote').textContent='بانتظار موافقة الفريق · '+started.id.slice(0,6)+' · افتح الصندوق بالحساب على جهاز آخر خلال خمس دقائق.';
 try{
 const limit=Date.now()+300000;
 while(request&&Date.now()<limit){
 await new Promise(done=>setTimeout(done,3000));
 if(!request)return;
 const r=await rpc('check',request);
 if(r.state==='approved'&&request)return r.wrapping;
 if(r.state!=='pending'){id('lockError').textContent=r.state==='denied'?'رفض الفريق طلب الدخول.':'انتهت صلاحية الطلب.';return}
 }
 id('lockError').textContent='انتهت مهلة الطلب.'
 }finally{request=null;id('lockNote').textContent='أدخل رمز الفريق من ٧ أرقام';id('keys').hidden=id('lockBack').hidden=false;id('cancelRequest').hidden=true}
 }
 function dots(){id('dots').textContent='●'.repeat(digits.length)+'○'.repeat(7-digits.length);id('dots').setAttribute('aria-label',digits.length+' / 7')}
 function show(step){
 mode=step;digits='';confirm='';dots();
 id('lockTitle').textContent=step==='setup'?'اختر رمزًا لهذا الجهاز':'صندوق بريد أُنس';
 id('lockNote').textContent=step==='setup'?'أدخل ٧ أرقام. كل فتح بالرمز يحتاج موافقة من جهاز آخر مسجّل بالحساب.':'أدخل رمز الفريق من ٧ أرقام';
 id('lockBack').textContent=step==='setup'?'إلغاء':'الدخول بالحساب';
 form.hidden=box.hidden=id('out').hidden=true;panel.hidden=false;id('lockError').textContent='';
 }
 function opened(){panel.hidden=true;id('out').hidden=box.hidden=false;id('trust').hidden=enabled();id('lock').hidden=!enabled();digits=confirm='';dots();approvals();restart()}
 async function input(k){
 if(working||panel.hidden)return;
 if(k==='back'){digits=digits.slice(0,-1);dots();return}
 if(!/^[0-9]$/.test(k))return;
 id('lockError').textContent='';digits+=k;dots();if(digits.length!==7)return;
 const code=digits;digits='';working=true;
 try{
 if(mode==='setup'){
 if(!confirm){confirm=code;id('lockNote').textContent='أعد إدخال الرمز للتأكيد';return}
 if(confirm!==code){show('setup');id('lockError').textContent='الرمزان مختلفان. اختر الرمز من جديد.';return}
 salt=random(16);key=await derive(code,salt);
 const {data}=await db.auth.getSession();
 if(!data.session||!isActive())throw Error();
 deviceSecret=Array.from(random(32),n=>n.toString(16).padStart(2,'0')).join('');
 const enrolled=await rpc('enroll',{secret:deviceSecret});
 if(!enrolled.wrapping)throw Error();
 wrapKey=await importWrap(enrolled.wrapping);await seal(data.session);opened()
 }else{
 const saved=JSON.parse(localStorage.getItem(slot));salt=new Uint8Array(saved.salt);
 const candidate=await derive(code,salt);
 let token;
 try{token=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(saved.iv)},candidate,new Uint8Array(saved.data))}
 catch{
 const n=Number(localStorage.getItem(slot+'.errors'))+1;
 if(n>=5){forget();location.reload();return}
 localStorage.setItem(slot+'.errors',n);id('lockError').textContent='الرمز غير صحيح. بقي '+(5-n)+' محاولات.';return}
 localStorage.removeItem(slot+'.errors');
 const payload=JSON.parse(new TextDecoder().decode(token));
 deviceSecret=payload.secret;const permissionKey=await permission(deviceSecret);
 if(!permissionKey)return;
 wrapKey=await importWrap(permissionKey);
 token=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(payload.nonce)},wrapKey,new Uint8Array(payload.token));
 const {data,error}=await db.auth.refreshSession({refresh_token:new TextDecoder().decode(token)});
 if(error||!data.session){if(error?.status===400){forget();location.reload();return}throw Error()}
 key=candidate;await seal(data.session);await refresh();
 if(!isActive()){panel.hidden=true;form.hidden=false;return}
 opened()
 }
 }catch{key=null;id('lockError').textContent='تعذّر فتح الجلسة. تحقّق من الاتصال أو استخدم الحساب.'}
 finally{working=false;dots()}
 }
 for(const k of '123456789_0b'){
 const el=document.createElement(k==='_'?'span':'button');el.textContent=k==='b'?'⌫':k==='_'?'':k;
 if(k==='b')el.setAttribute('aria-label','مسح رقم');
 el.onclick=()=>input(k==='b'?'back':k);id('keys').append(el)}
 document.addEventListener('keydown',e=>{
 if(panel.hidden||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632));
 if(k==='Backspace'||/^[0-9]$/.test(k)){e.preventDefault();input(k==='Backspace'?'back':k)}
 });
 id('trust').onclick=()=>show('setup');
 id('lock').onclick=()=>{box.hidden=true;location.reload()};
 id('lockBack').onclick=()=>{if(working)return;if(mode==='setup')opened();else{panel.hidden=true;form.hidden=false}};
 db.auth.onAuthStateChange((event,s)=>{if(event==='TOKEN_REFRESHED'&&key)seal(s).catch(()=>{forget();location.reload()})});
 let idle;
 function restart(){clearTimeout(idle);if(key&&isActive())idle=setTimeout(()=>id('lock').click(),300000)}
 for(const event of ['pointerup','keydown','focus'])window.addEventListener(event,restart);
 return {enabled,show,forget,opened:()=>{opened();restart()}};
}
