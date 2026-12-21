const unsDuoBooklets = (() => {
 const word=(a,b)=>document.documentElement.lang==='en'?b:a;
 const movement=[
  ['k','الملك','King','مربّع واحد بأي اتجاه. ما بيقدر ينتقل لمربّع مهدَّد.','One square in any direction, as long as it is safe.','king'],
  ['q','الوزير','Queen','أفقيًا أو عموديًا أو مائلًا، لأي مسافة والطريق فاضي.','Any number of clear squares in a straight or diagonal line.','queen'],
  ['r','القلعة','Rook','أفقيًا أو عموديًا، لأي مسافة والطريق فاضي.','Any number of clear squares horizontally or vertically.','rook'],
  ['b','الفيل','Bishop','مائلًا، لأي مسافة والطريق فاضي.','Any number of clear squares diagonally.','bishop'],
  ['n','الحصان','Knight','مربّعَين باتجاه، وبعدهم مربّع بالجنب. بقدر يقفز فوق القطع.','Two squares one way and one to the side. It can jump over pieces.','knight'],
  ['p','البيدق','Pawn','مربّع لقدّام، أو مربّعَين بأول نقلة إذا الطريق فاضي. بياخد قطعة بمربّع مائل لقدّام.','One square forward, or two on its first move if both are empty. Captures one square diagonally forward.','pawn']
 ];
 const list=(steps)=>`<ol class="duo-book-steps">${steps.map(([a,b])=>`<li>${word(a,b)}</li>`).join('')}</ol>`;
 function example(label,isMarked,isFive,type='p') {
  return `<figure class="duo-example">
   <div class="duo-example-grid" data-five="${isFive}" role="img" aria-label="${label}" dir="ltr">
    ${Array.from({length:25},(_,index)=>{
     const x=index%5-2,y=Math.floor(index/5)-2;
     const center=!isFive&&x===0&&y===0;
     return `<span aria-hidden="true" data-mark="${isMarked(x,y)}" data-center="${center}">${center?unsDuo.piece(type,'w'):''}</span>`;
    }).join('')}
   </div><figcaption>${label}</figcaption>
  </figure>`;
 }
 function chessPieces() {
  const limits={
   king:(x,y)=>Math.max(Math.abs(x),Math.abs(y))===1,
   queen:(x,y)=>x===0||y===0||Math.abs(x)===Math.abs(y),
   rook:(x,y)=>x===0||y===0,
   bishop:(x,y)=>Math.abs(x)===Math.abs(y),
   knight:(x,y)=>Math.abs(x*y)===2,
   pawn:(x,y)=>x===0&&y===-1
  };
  return `<div class="duo-book-pieces">${movement.map(([type,a,b,ar,en,id])=>`<article>
   ${example(word(a,b),(x,y)=>(x!==0||y!==0)&&limits[id](x,y),false,type)}
   <p>${word(ar,en)}</p></article>`).join('')}</div>`;
 }
 const chessPages=[
  [()=>word('أول نقلة','First move'),()=>list([
   ['اللاعب الأبيض ببدأ، وبعدين كل لاعب إله نقلة بالدور.','White goes first. Then each player takes one turn.'],
   ['اختار قطعة من لونك. النقاط على الرقعة بتبين المربعات اللي ممكن تروح إلها.','Select a piece of your color. Dots show the squares it can move to.'],
   ['إذا المربع فيه قطعة للخصم ومسموح تتحرك إله، قطعتك بتاخد مكانها.','If a legal square holds an opponent’s piece, your piece takes its place.']
  ])],
  [()=>word('حركة القطع','How pieces move'),chessPieces],
  [()=>word('الكش ونهاية الجولة','Check and the end of a game'),()=>list([
   ['الكش يعني إن الملك مهدَّد، وبتشوف مربّعه ملوّن. أنقذه بتحريكه، أو بصدّ التهديد، أو بأخذ القطعة المهاجِمة إذا النقلة قانونية.','Check means the king is under attack. Its square lights up. Move the king, block the attack, or capture the attacker if the move is legal.'],
   ['الكش مات يعني إن الملك مهدَّد وما في نقلة بتنقذه. اللاعب الثاني بيفوز.','Checkmate means no legal move can save the king from attack. The other player wins.'],
   ['إذا ما في أي نقلة قانونية والملك مش مهدَّد، النتيجة تعادل. ممكن كمان تنتهي الجولة بالتعادل بالتكرار أو بقواعد التعادل الثانية.','If the king is safe but its player has no legal moves, it is a stalemate and the game is drawn. Other draw rules, including repetition, also apply.']
  ])],
  [()=>word('ساعة الشطرنج','The chess clock'),()=>list([
   ['اختاروا مدة الجولة لكل لاعب. بتقدروا تبدأوا الساعة قبل أول نقلة، أو تبدأ تلقائيًا مع أول نقلة.','Choose each player’s time. Start the clock before the first move, or let it start automatically with the first move.'],
   ['وقت اللاعب اللي عليه الدور هو اللي بنقص. بالخيارات اللي فيها ثواني إضافية، بتنضاف بعد كل نقلة مكتملة.','Only the active player’s time counts down. If you picked an increment, it is added after each completed move.'],
   ['إذا خلص وقت لاعب قبل ما يكمل نقلته، بتوقف الجولة وبتظهر النتيجة فوق اللوح.','If a player runs out of time before completing a move, the game stops and the result appears above the board.']
  ])],
  [()=>word('حركات خاصة','Special moves'),()=>list([
   ['التبييت. الملك بيتحرّك مربّعَين باتجاه القلعة، والقلعة بتعدّيه. لازم ما يكونوا تحركوا قبل، والطريق يكون فاضي. الملك ما بقدر يبدأ بالكش أو يمرّ بمربّع مهدَّد أو ينتهي فيه.','Castling moves the king two squares toward the rook, then places the rook just past it. Neither may have moved, the path must be clear, and the king cannot start in, cross, or end in check.'],
   ['الترقية. لما البيدق يوصل لآخر صف، اختار وزير أو قلعة أو فيل أو حصان.','Promotion. When a pawn reaches the last rank, choose a queen, rook, bishop, or knight.'],
   ['الأخذ بالمرور. إذا بيدق الخصم تقدّم مربّعين ووقف جنب بيدقك، ممكن تاخده كأنه تحرّك مربّع واحد. الفرصة بتكون بالنقلة التالية مباشرة.','En passant. If an opposing pawn moves two squares and lands beside yours, you may capture it as if it had moved one square. This is only available on the very next move.']
  ])]
 ];
 const fivePages=[
  [()=>word('كيف نبدأ؟','How to start'),()=>list([
   ['اختاروا مين يبدأ من فوق اللوحة، الأحمر أو الأصفر. كل لاعب إله قطعة واحدة بكل دور.','Choose who starts above the board, red or yellow. Each player drops one piece per turn.'],
   ['اضغط على أي عمود فيه مكان. قطعتك بتنزل لأوطى خانة فاضية فيه.','Tap any column with space. The piece falls to its lowest empty space.'],
   ['إذا العمود مليان، اختار عمود ثاني. بعدها الدور بينتقل للاعب الثاني.','If a column is full, choose another. Then the turn passes to the other player.']
  ])],
  [()=>word('كيف نحسب الفوز؟','What counts as a win?'),()=>`<p>${word('أول لاعب يوصل خمس قطع أو أكثر من لونه بخط متواصل بيفوز. الخط المائل بنحسب بالاتجاهين.','The first player to connect five or more of their color in a continuous line wins. Diagonals count in both directions.')}</p>
   <div class="duo-five-examples">
    ${example(word('أفقي','Across'),(x,y)=>y===0,true)}
    ${example(word('عمودي','Down'),(x,y)=>x===0,true)}
    ${example(word('مائل','Diagonal'),(x,y)=>x===y,true)}
    ${example(word('مائل بالعكس','Other diagonal'),(x,y)=>x===-y,true)}
   </div>`],
  [()=>word('آخر الجولة','End of the round'),()=>list([
   ['لما حدا يفوز، بتضوّي القطع اللي عملت الخط، وبيظهر اسم اللون الفائز فوق اللوحة.','When someone wins, the matching pieces light up and the winning color appears above the board.'],
   ['إذا امتلأت اللوحة وما حدا جمع خمس قطع على خط، النتيجة تعادل.','If the board fills and nobody connects five, it is a draw.'],
   ['بتقدروا تتراجعوا عن آخر حركة أو تبدأوا جولة جديدة وتختاروا مين يبدأ.','You can undo the last move or start a new round and choose who goes first.']
  ])]
 ];
 const pagesFor=dialog=>dialog.dataset.book==='chess'?chessPages:fivePages;
 function showPage(dialog,index) {
  const pages=pagesFor(dialog);
  if(!pages[index])return;
  dialog.dataset.page=String(index);
  dialog.querySelector('.duo-book-main').innerHTML=`<h3 id="duo-book-page" tabindex="-1">${pages[index][0]()}</h3>${pages[index][1]()}`;
  const number=value=>value.toLocaleString(word('ar-JO','en'));
  dialog.querySelector('.duo-book-counter').textContent=word(
   `صفحة ${number(index+1)} من ${number(pages.length)}`,
   `Page ${number(index+1)} of ${number(pages.length)}`
  );
  dialog.querySelector('[data-book-action="previous"]').disabled=index===0;
  const next=dialog.querySelector('[data-book-action="next"]');
  next.textContent=index===pages.length-1?word('رجوع للّعب','Back to the game'):word('التالي','Next');
  dialog.querySelector('#duo-book-page').focus();
 }
 function render(isChess) {
  return `<dialog class="duo-book" data-book="${isChess?'chess':'five-line'}" aria-labelledby="duo-book-title">
   <div class="duo-book-header"><h2 id="duo-book-title">${isChess?word('كتيّب الشطرنج','Chess booklet'):word('كتيّب خمسة على خط','Five in a Row booklet')}</h2>
    <button type="button" data-book-action="close" aria-label="${word('إغلاق الكتيّب','Close booklet')}">×</button></div>
   <div class="duo-book-main"></div>
   <div class="duo-book-footer">
    <button type="button" data-book-action="previous">${word('السابق','Previous')}</button>
    <span class="duo-book-counter" aria-live="polite"></span>
    <button type="button" data-book-action="next"></button>
   </div>
  </dialog>`;
 }
 document.addEventListener('click',event=>{
  const control=event.target.closest('[data-book-action]');
  if(!control)return;
  const dialog=control.closest('.duo')?.querySelector('.duo-book');
  if(!dialog)return;
  const action=control.dataset.bookAction;
  if(action==='open') {
   dialog.showModal();
   showPage(dialog,0);
  } else if(action==='close') dialog.close();
  else if(action==='previous') showPage(dialog,Number(dialog.dataset.page)-1);
  else if(action==='next') {
   const next=Number(dialog.dataset.page)+1;
   if(next===pagesFor(dialog).length)dialog.close();
   else showPage(dialog,next);
  }
 });
 return {render};
})();
