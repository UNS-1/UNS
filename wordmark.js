// One bilingual mark for site navigation, the mail shadow root and film previews.
(() => {
 if (customElements.get('uns-wordmark')) return;
 class UnsWordmark extends HTMLElement {
  static get observedAttributes() { return ['lang']; }
  constructor(){
   super();
   this.attachShadow({mode:'open'});
  }
  connectedCallback(){this.paint()}
  attributeChangedCallback(){if (this.isConnected) this.paint()}
  paint(){
   const english=this.lang==='en';
   this.setAttribute('role','img');
   this.setAttribute('aria-label',english?'UNS · Understanding, Needs, Support':'أُنس · أنت، نحن، سويًا');
   const words=english?['Understanding','Needs','Support']:['أنت','نحن','سويًا'];
   const initials=english?'<b>U</b><b>N</b><b>S</b>':`<b class="script">أُنس</b>`;   this.shadowRoot.innerHTML=`<style>
   :host{display:inline-block;vertical-align:middle;white-space:nowrap;text-align:center;letter-spacing:normal;text-indent:0}
   .mark{display:grid;grid-template-columns:repeat(3,1fr);width:108px;align-items:end;
     font-family:Tajawal,Arial,sans-serif;line-height:1;gap:4px 0;padding:2px 0}
   b{font-size:37px;line-height:39px;height:39px;font-weight:700}
   .mark:not(.latin){width:126px;gap:0;grid-template-columns:38px 40px 42px;justify-content:center}
   .script{display:block;font:700 47px/1.16 Tajawal,Arial,sans-serif;height:auto;padding-top:9px;position:relative;grid-column:1/-1;justify-self:center;overflow:visible}
   .script:before{content:"✦";position:absolute;right:-.99em;top:32%;font:17px/1 Arial;color:#af7335}
   .mark:not(.latin) small{font-size:14px;line-height:17px;font-weight:700;color:inherit}
   .mark:not(.latin) small+small:before{width:3.5px;height:3.5px;border-radius:1px;transform:rotate(45deg);top:32%}
   small{position:relative;font-weight:700;font-size:13px;line-height:16px}
   small+small:before{content:'';position:absolute;inset-inline-start:-1px;top:40%;height:3px;width:3px;background:#c9924b;border-radius:50%}
   .latin{width:auto;grid-template-columns:91px 51px 62px;font-family:Nunito,Tajawal,Arial,sans-serif;gap:2px 0}
   .latin b{font-size:32px;line-height:35px;height:35px;font-weight:900}
   .latin small{font-size:12px}
   @media(max-width:700px){
    .mark:not(.latin){width:108px;grid-template-columns:32px 35px 38px;gap:0}.mark:not(.latin) small{font-size:13px;line-height:16px}.script{font-size:39px}b{font-size:32px;line-height:34px;height:34px}
    .mark.latin{width:auto;grid-template-columns:83px 44px 53px}
    .latin b{font-size:27px;height:30px;line-height:30px}
    .latin small{font-size:11px}
   }
   </style><span class="mark ${english?'latin':''}" dir="${english?'ltr':'rtl'}" aria-hidden="true">${initials}${words.map(word=>'<small>'+word+'</small>').join('')}</span>`;
  }
 }
 customElements.define('uns-wordmark',UnsWordmark);
})();
