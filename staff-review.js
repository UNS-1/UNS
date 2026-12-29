(() => {
 const tr=(ar,en)=>S.lang==='ar'?ar:en;
 class StaffReview extends HTMLElement {
  connectedCallback(){
   this.innerHTML='<section class="card"><h2>'+tr('طلبات الكادر الصحي','Healthcare staff requests')+' <span aria-live="polite"></span></h2><button type="button">'+tr('تحديث','Refresh')+'</button><p role="status"></p><div></div></section>';
   this.list=this.querySelector('div');
   this.status=this.querySelector('p');
   this.count=this.querySelector('span');
   this.querySelector('button').onclick=()=>this.refresh();
   this.refresh();
   this.timer=setInterval(()=>{if(!document.hidden)this.refresh()},60000);
  }
  disconnectedCallback(){clearInterval(this.timer)}
  async refresh(message=''){
   if(this.loading||this.busy||!this.isConnected)return;
   this.loading=true;
   try{
    const {data,error}=await sb.rpc('staff_queue');
    if(error)throw error;
    if(!this.isConnected)return;
    this.count.textContent='('+data.length+')';
    this.status.textContent=message|| (data.length?tr('تحقّقي من هوية كل متقدّم وصفته المهنية قبل الموافقة.','Verify each applicant’s identity and role before approval.'):tr('ما في طلبات بانتظار الموافقة.','No pending requests.'));
    if(this.previous===JSON.stringify(data))return;
    this.previous=JSON.stringify(data);
    this.list.replaceChildren();
    for(const row of data){
     const card=document.createElement('article');
     card.style.cssText='border-top:1px solid #aaa6;padding-block:1em;overflow-wrap:anywhere';
     card.innerHTML='<strong dir="auto"></strong><p dir="ltr"></p><button type="button" class="pri"></button> <button type="button"></button>';
     card.querySelector('strong').textContent=row.full_name;
     card.querySelector('p').textContent=row.address;
     const [yes,no]=card.querySelectorAll('button');
     yes.textContent=tr('موافقة','Approve');no.textContent=tr('رفض','Decline');
     yes.onclick=()=>this.decide(row,true);no.onclick=()=>this.decide(row,false);
     this.list.append(card);
    }
   }catch{
    this.previous=null;this.list.replaceChildren();this.count.textContent='';
    this.status.textContent=tr('تعذّر تحميل الطلبات. حدّثي القائمة أو سجّلي الدخول مجددًا.','Could not load requests. Refresh or sign in again.');
   }finally{this.loading=false}
  }
  async decide(row,approve){
   if(this.busy||!confirm((approve?tr('هل تحقّقتِ من الهوية وتريدين منح صلاحية الكادر لهذا الحساب؟','Verified identity and ready to grant staff access?'):tr('رفض طلب هذا الحساب؟','Decline this request?'))+'\n'+row.address))return;
   this.busy=true;
   this.querySelectorAll('button').forEach(b=>b.disabled=true);
   let msg;
   try{
    const {error}=await sb.rpc('review_staff',{target:row.applicant,expected_email:row.address,approve});
    if(error)throw error;
    msg=approve?tr('تم التفعيل. يمكن للمتقدّم تسجيل الدخول مجددًا.','Approved. The applicant can sign in again.'):tr('تم رفض الطلب.','Request declined.');
   }catch{msg=tr('تعذّر تأكيد القرار. راجعي القائمة المحدّثة.','Decision unconfirmed. Check the refreshed list.')}
   finally{
    this.busy=false;this.previous=null;
    this.querySelectorAll('button').forEach(b=>b.disabled=false);
    await this.refresh(msg);
   }
  }
 }
 customElements.define('staff-review',StaffReview);
})();
