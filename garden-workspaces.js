function gardenWorkspaceTab(state,key){
 if(state==='nt')ST.nt=Number(key);
 else ST[state]=key;
 R();
 document.getElementById('work-tab-'+key)?.focus({preventScroll:true});
}

function gardenSettingPanel(title,body){
 return `<section class="work-panel work-setting"><h2>${title}</h2>${body}</section>`;
}
function gardenSettingSwitch(on,fn,label){
 return `<button type="button" class="work-switch" role="switch" aria-checked="${on}" onclick="${fn}"><span>${label}</span><i aria-hidden="true"></i></button>`;
}
function gardenAreaLabels(){
 return ST.lang==='ar'?{home:'الرئيسية',settings:'إعداداتي',nurse:'منطقة الكادر الصحي',care:'منطقة الأهل'}:
  {home:'Home',settings:'Settings',nurse:'Healthcare team area',care:'Parents area'};
}

function gardenParentMessage(){
 const value=$('#cm').value.trim();
 if(!value)return;
 ST.gardenMessageSent=true;
 addMsg();
}
