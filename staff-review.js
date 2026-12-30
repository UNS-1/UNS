(() => {
 class StaffReview extends HTMLElement {
  tr(ar,en){return (this.language??S.lang)==='ar'?ar:en}
  get api(){return this.client??sb}
  connectedCallback(){
   this.innerHTML=`<section class="card">
    <h2>${this.tr('طلبات الكادر الصحي','Healthcare staff requests')} <span aria-live="polite"></span></h2>
    <button type="button">${this.tr('تحديث','Refresh')}</button>
    <p role="status"></p>
    <div data-staff-queue></div>
    <section class="card" data-approval hidden>
     <h3>${this.tr('كود الممرض','Healthcare team code')}</h3>
     <strong data-approved-name dir="auto"></strong>
     <p>${this.tr('شاركي الكود مع صاحب الحساب على انفراد.','Share the code privately with the account holder.')}</p>
     <code><bdi data-staff-code dir="ltr" tabindex="0"></bdi></code>
     <button type="button" data-copy-code>${this.tr('نسخ الكود','Copy code')}</button>
     <button type="button" data-hide-code>${this.tr('إخفاء','Hide')}</button>
     <p data-code-status role="status"></p>
    </section>
   </section>`;
   this.list=this.querySelector('[data-staff-queue]');
   this.approval=this.querySelector('[data-approval]');
   this.staffCode=this.querySelector('[data-staff-code]');
   this.copyStatus=this.querySelector('[data-code-status]');
   this.querySelector('[data-copy-code]').onclick=async()=>{
    this.copyStatus.textContent='';
    try{
     await navigator.clipboard.writeText(this.staffCode.textContent);
     this.copyStatus.textContent=this.tr('تم نسخ الكود.','Code copied.');
    }catch{
     this.copyStatus.textContent=this.tr('حددي الكود وانسخيه يدويًا.','Select the code to copy it manually.');
    }
   };
   this.querySelector('[data-hide-code]').onclick=()=>this.hideCode();
   this.status=this.querySelector('p');
   this.count=this.querySelector('span');
   this.querySelector('button').onclick=()=>this.refresh();
   this.refresh();
   this.timer=setInterval(()=>{if(!document.hidden)this.refresh()},60000);
  }
  disconnectedCallback(){clearInterval(this.timer);this.hideCode(false)}
  hideCode(restoreFocus=true){
   this.approval.hidden=true;
   this.staffCode.textContent='';
   this.copyStatus.textContent='';
   if(restoreFocus)this.querySelector('button').focus();
  }
  showCode(row,code){
   this.querySelector('[data-approved-name]').textContent=row.full_name;
   this.staffCode.textContent=code;
   this.copyStatus.textContent='';
   this.approval.hidden=false;
   this.staffCode.focus();
  }
  async refresh(message=''){
   if(this.loading||this.busy||!this.isConnected)return;
   this.loading=true;
   try{
    const {data,error}=await this.api.rpc('staff_queue');
    if(error)throw error;
    if(!this.isConnected)return;
    this.count.textContent='('+data.length+')';
    this.status.textContent=message|| (data.length?this.tr('تحقّقي من هوية كل متقدّم وصفته المهنية قبل الموافقة.','Verify each applicant’s identity and role before approval.'):this.tr('ما في طلبات بانتظار الموافقة.','No pending requests.'));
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
     yes.textContent=this.tr('موافقة','Approve');no.textContent=this.tr('رفض','Decline');
     yes.onclick=()=>this.decide(row,true);no.onclick=()=>this.decide(row,false);
     this.list.append(card);
    }
   }catch{
    this.previous=null;this.list.replaceChildren();this.count.textContent='';
    this.status.textContent=this.tr('تعذّر تحميل الطلبات. حدّثي القائمة أو سجّلي الدخول مجددًا.','Could not load requests. Refresh or sign in again.');
   }finally{this.loading=false}
  }
  async decide(row,approve){
   if(this.busy||this.loading||!confirm((approve?this.tr('هل تحقّقتِ من الهوية وتريدين منح صلاحية الكادر لهذا الحساب؟','Verified identity and ready to grant staff access?'):this.tr('رفض طلب هذا الحساب؟','Decline this request?'))+'\n'+row.address))return;
   this.busy=true;
   this.querySelectorAll('button').forEach(b=>b.disabled=true);
   let msg;
   try{
    const {data,error}=await this.api.rpc('uns_review_staff_with_code',{target:row.applicant,expected_email:row.address,approve});
    if(error)throw error;
    if(!this.isConnected)return;
    if(approve)this.showCode(row,data);
    msg=approve?this.tr('تم التفعيل. يمكن للمتقدّم تسجيل الدخول مجددًا.','Approved. The applicant can sign in again.'):this.tr('تم رفض الطلب.','Request declined.');
   }catch{msg=this.tr('تعذّر تأكيد القرار. راجعي القائمة المحدّثة.','Decision unconfirmed. Check the refreshed list.')}
   finally{
    this.busy=false;this.previous=null;
    this.querySelectorAll('button').forEach(b=>b.disabled=false);
    await this.refresh(msg);
   }
  }
 }
 customElements.define('staff-review',StaffReview);
})();
