(() => {
 class ChildAccountLinks extends HTMLElement {
  w(ar,en){return (this.language??S.lang)==='ar'?ar:en}
  get api(){return this.client??sb}
  connectedCallback(){
   this.innerHTML=`<section class="card">
    <h2>${this.w('ربط حساب طفل','Link a child account')}</h2>
    <p>${this.w('بعد ما يؤكّد حساب الطفل إيميله، اختاري ملفه الموجود وأدخلي نفس الإيميل.','After the child account confirms its email, choose the existing file and enter that email.')}</p>
    <form>
     <label>${this.w('ملف الطفل','Child file')} <select name="child" required></select></label>
     <label>${this.w('إيميل الحساب المؤكّد','Confirmed account email')} <input type="email" name="email" dir="ltr" required autocomplete="off"></label>
     <label><input type="checkbox" name="verified" required> ${this.w('تحقّقت من هوية ولي الأمر ومن أن الحساب مخصّص لهذا الطفل.','I verified the guardian’s identity and that this account is for this child.')}</label>
     <label><input type="checkbox" name="consent"> ${this.w('سجّلي موافقة ولي الأمر الموثّقة على حفظ البلاغات.','Record documented guardian consent to store reports.')}</label>
     <button class="pri" type="submit" disabled>${this.w('ربط الحساب','Link account')}</button>
     <button type="button" data-refresh>${this.w('تحديث الملفات','Refresh files')}</button>
    </form><p role="status"></p></section>`;
   this.form=this.querySelector('form');
   this.submitButton=this.querySelector('[type=submit]');
   this.status=this.querySelector('[role=status]');
   this.querySelector('[data-refresh]').onclick=()=>this.refresh();
   this.form.onsubmit=event=>{event.preventDefault();this.link()};
   this.refresh();
  }
  allowed(){return this.isConnected&&(this.authorized?.()??(S.user&&S.prof?.role==='admin'&&S.aal==='aal2'))}
  async refresh(message=''){
   if(!this.allowed()||this.busy)return;
   this.busy=true;this.submitButton.disabled=true;
   try{
    const {data,error}=await this.api.rpc('uns_admin_child_files');
    if(error)throw error;
    if(!this.allowed())return;
    const options=data.filter(item=>!item.linked);
    this.form.elements.child.replaceChildren(...options.map(item=>new Option(item.nickname,item.child_id)));
    this.submitButton.disabled=!options.length;
    this.status.textContent=message||(!options.length?this.w('لا توجد ملفات غير مربوطة. يضيف الكادر ملف الطفل من حسابه أولًا.','No unlinked files. The care team creates the child file first.'):'');
   }catch{this.status.textContent=this.w('تعذّر تحميل الملفات.','Could not load files.')}
   finally{this.busy=false}
  }
  async link(){
   if(!this.allowed()||this.busy||!this.form.reportValidity())return;
   this.busy=true;this.submitButton.disabled=true;
   let saved=false;
   try{
    const input=this.form.elements;
    const {error}=await this.api.rpc('uns_admin_link_child_account',{
     target_child:input.child.value,verified_email:input.email.value.trim(),
     verified_relationship:input.verified.checked,record_authorization:input.consent.checked
    });
    if(error)throw error;
    saved=true;
    this.form.reset();
   }catch(error){
    const unknown=error.message?.includes('confirmed_child_request_not_found');
    this.status.textContent=unknown?this.w('تأكّدي من الإيميل وأن الحساب طلب دخول طفل وأكّد بريده.','Check that this email requested a child account and confirmed its address.'):
     this.w('تعذّر الربط. حدّثي الملفات وحاولي مجددًا.','Could not link the account. Refresh the files and try again.');
   }finally{this.busy=false;this.submitButton.disabled=false}
   if(saved)await this.refresh(this.w('تم ربط الحساب بملف الطفل.','The account is linked to the child file.'));
  }
 }
 customElements.define('child-account-links',ChildAccountLinks);
})();
