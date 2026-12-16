// Snapshot the labels shown at submission. The original IDs still drive filters and sharing.
function reportChoiceTexts(prefix,choices){
 return choices.map(key=>t(prefix+key));
}
function healthReportAnswers(){
 return {
  places:reportChoiceTexts('a_',ST.a),
  pain:typeof ST.pain==='number'?`${ST.pain}/10`:ST.pain==='na'?t('fpsn'):'',
  kind:ST.q?t('q_'+ST.q):'',
  symptoms:reportChoiceTexts('s_',ST.s),
  support:reportChoiceTexts('h_',ST.h)
 };
}
function feelingReportAnswers(share){
 const answers={feelings:reportChoiceTexts('f_',ST.f),sharing:reportChoiceTexts('mm_', [...share].map(key=>({n:'nurse',c:'care'})[key]).filter(Boolean))};
 if(share.includes('n')){
  answers.reasons=reportChoiceTexts('mm_c_',ST.mc);
  answers.support=reportChoiceTexts('mm_w_',ST.w);
  answers.people=ST.mwho.map(id=>D.fam.find(person=>person.id===id)).filter(Boolean)
   .map(person=>person.name||t('pr_'+person.rel));
 }
 return answers;
}
