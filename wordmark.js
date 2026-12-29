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
   const initials=english?'<b>U</b><b>N</b><b>S</b>':`<svg viewBox="0 0 136 66" class="script" aria-hidden="true" focusable="false">
    <g stroke="currentColor" stroke-width="8.4" stroke-linecap="round" stroke-linejoin="round" fill="none">
     <path d="M112 26V44M90 32Q91 44 82 44H69Q59 44 59 34V29M59 34Q59 44 51 44Q43 44 43 35V32M43 35Q43 44 34 44Q26 44 26 35V34M26 36C27 49 25 59 15 59C5 59 3 49 7 41" transform="translate(8 0) scale(.96 1)"/>
    </g>
    <path d="M124 17Q122 14 119 16Q115 19 121 21L126 19" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none" transform="translate(-4 0)"/>
    <path transform="translate(-4 0)" d="M117 11C125 10 127 8 125 5C122 1 118 7 123 9" fill="none" stroke="currentColor" stroke-width="2.9" stroke-linecap="round"/>
    <path transform="translate(-5 -1)" fill="#cc8a38" d="M87 15Q88 20 93 21Q95 22 93 23Q88 24 87 29Q86 31 85 29Q84 24 79 23Q77 22 79 21Q84 20 85 15Q86 13 87 15Z"/>
   </svg>`;   this.shadowRoot.innerHTML=`<style>
   :host{display:inline-block;vertical-align:middle;white-space:nowrap;text-align:center;letter-spacing:normal;text-indent:0}
   .mark{display:grid;grid-template-columns:repeat(3,1fr);width:108px;align-items:end;
     font-family:Tajawal,Arial,sans-serif;line-height:1;gap:4px 0;padding:2px 0}
   b{font-size:37px;line-height:39px;height:39px;font-weight:700}
   .mark:not(.latin){width:126px;gap:3px 0;grid-template-columns:32px 44px 44px;justify-content:center}
   .script{display:block;width:108px;height:auto;grid-column:1/-1;justify-self:center;overflow:visible}
   .mark:not(.latin) small{font-size:14px;line-height:17px;font-weight:700;color:inherit}
   .mark:not(.latin) small+small:before{width:3.5px;height:3.5px;border-radius:1px;transform:rotate(45deg);top:32%}
   small{position:relative;font-weight:700;font-size:13px;line-height:16px}
   small+small:before{content:'';position:absolute;inset-inline-start:-1px;top:40%;height:3px;width:3px;background:#c9924b;border-radius:50%}
   .latin{width:auto;grid-template-columns:91px 51px 62px;font-family:Nunito,Tajawal,Arial,sans-serif;gap:2px 0}
   .latin b{font-size:32px;line-height:35px;height:35px;font-weight:900}
   .latin small{font-size:12px}
   @media(max-width:700px){
    .mark:not(.latin){width:108px;grid-template-columns:29px 38px 38px;gap:2px 0}.mark:not(.latin) small{font-size:13px;line-height:16px}.script{width:92px}b{font-size:32px;line-height:34px;height:34px}
    .mark.latin{width:auto;grid-template-columns:83px 44px 53px}
    .latin b{font-size:27px;height:30px;line-height:30px}
    .latin small{font-size:11px}
   }
   </style><span class="mark ${english?'latin':''}" dir="${english?'ltr':'rtl'}" aria-hidden="true">${initials}${words.map(word=>'<small>'+word+'</small>').join('')}</span>`;
  }
 }
 customElements.define('uns-wordmark',UnsWordmark);
})();
