const unsDuo = (() => {
 const columns = 9;
 const rows = 7;
 const goal = 5;
 const files = 'abcdefgh';
 const ar = () => typeof ST === 'undefined' ? document.documentElement.lang !== 'en' : ST.lang === 'ar';
 const word = (arabic, english) => ar() ? arabic : english;
 const number = value => value.toLocaleString(ar()?'ar-JO':'en');
 const pieceNames = {k:['الملك','King'],q:['الوزير','Queen'],r:['القلعة','Rook'],b:['الفيل','Bishop'],n:['الحصان','Knight'],p:['البيدق','Pawn']};
 const chess = new UnsChess();
 let chessFrom = '', chessFocus = 'e2', promotion = null, dropFocus=4;
 let mode = 'chess';
 let firstDisc = 1;
 let wideView = false;
 let moves = [];
 let five = freshFive();
 function freshFive() {
  return {board:Array.from({length:rows},()=>Array(columns).fill(0)),turn:firstDisc,line:[],last:null};
 }
 function winLine(board, row, col) {
  const player=board[row][col];
  for (const [dy,dx] of [[0,1],[1,0],[1,1],[1,-1]]) {
   const line=[[row,col]];
   for (const sign of [-1,1]) {
    for (let i=1;board[row+i*dy*sign]?.[col+i*dx*sign]===player;i++)
     line.push([row+i*dy*sign,col+i*dx*sign]);
   }
   if (line.length>=goal) return line;
  }
  return [];
 }
 function canDrop(state,col) {
  return Number.isInteger(col)&&col>=0&&col<columns&&!state.board[0][col]&&!state.line.length;
 }
 function applyDrop(state,col) {
  if (!canDrop(state,col)) return false;
  const row=state.board.findLastIndex(cells=>!cells[col]);
  state.board[row][col]=state.turn;
  state.last=[row,col];
  state.line=winLine(state.board,row,col);
  if (!state.line.length) state.turn=3-state.turn;
  return true;
 }
 function rebuild(movesToApply) {
  five=freshFive();
  moves=[];
  for (const column of movesToApply) {
   if (!applyDrop(five,column)) break;
   moves.push(column);
  }
 }
 function resetRound(type) {
  if(type==='chess'){
   chess.reset();
   chessFrom='';
   promotion=null;
   chessFocus='e2';
  } else {
   firstDisc=1;
   rebuild([]);
   dropFocus=4;
  }
 }
 function start(type) {
  mode=type;
  wideView=false;
  resetRound(type);
 }

 const asset=path=>typeof unsDuoInlineAssets!=='undefined' ? unsDuoInlineAssets[path] : path;
 const chessTitle=()=>word('شطرنج أُنس','UNS Chess');
 const fiveTitle=()=>word('خمسة على خط','Five in a Row');
 const colorName=color=>color==='w'?word('الأبيض','White'):word('الأسود','Black');
 const discName=value=>value===1?word('الأحمر','Red'):word('الأصفر','Yellow');
 const button=(label,action,value='',attr='')=>
  `<button type="button" data-duo="${action}" data-value="${value}" ${attr}>${label}</button>`;
 function chessStatus() {
  if(chess.isCheckmate()) return word('كش مات · فاز ','Checkmate · Winner: ')+colorName(chess.turn()==='w'?'b':'w');
  if(chess.isStalemate()) return word('تعادل · لا توجد نقلة قانونية','Draw · Stalemate');
  if(chess.isDraw()) return word('انتهت الجولة بالتعادل','The game is a draw');
  if(chess.inCheck()) return word('كش! ملك ','Check! The ')+colorName(chess.turn())+word(' مهدَّد',' king is under attack');
  return word('دور ','Turn: ')+colorName(chess.turn());
 }
 function fiveStatus() {
  if (five.line.length) return word('فاز ','Winner: ')+discName(five.turn);
  if (moves.length===rows*columns) return word('تعادل · اللوحة ممتلئة','Draw · The board is full');
  return word('دور ','Turn: ')+discName(five.turn);
 }
 function piece(type,color) {
  return `<img class="duo-piece" data-piece="${type}" data-color="${color}" src="${asset('duo-art/pieces/'+color+type+'.webp')}" width="160" height="160" alt="" draggable="false">`;
 }
 function disc(value) {
  return `<span class="duo-disc" data-disc="${value}" aria-hidden="true"><b></b></span>`;
 }
 function chessBoard(inCheck) {
  const candidates=chessFrom?chess.moves({square:chessFrom,verbose:true}):[];
  const last=chess.history({verbose:true}).at(-1);
  return `<div class="duo-board-frame">
   <div class="duo-chessboard" dir="ltr" aria-label="${word('رقعة الشطرنج','Chessboard')}">
    ${chess.board().flatMap((rank,y)=>rank.map((current,x)=>{
     const square=files[x]+(8-y);
     const legal=candidates.some(move=>move.to===square);
     const danger=inCheck&&current?.type==='k'&&current.color===chess.turn();
     const label=current ? square+' · '+word(...pieceNames[current.type])+' · '+colorName(current.color) : square;
     return `<button type="button" data-duo="square" data-value="${square}" tabindex="${square===chessFocus?0:-1}"
      data-tone="${(x+y)%2}" data-last="${last?.from===square||last?.to===square}" data-legal="${legal}" data-danger="${danger}"
      aria-label="${label+(danger?word(' · الملك مهدَّد',' · King under attack'):'')+(legal?word(' · نقلة متاحة',' · Legal move'):'')}" aria-pressed="${chessFrom===square}">
      ${x===0?`<i class="duo-rank" aria-hidden="true">${8-y}</i>`:''}
      ${y===7?`<i class="duo-file" aria-hidden="true">${files[x]}</i>`:''}
      ${current?piece(current.type,current.color):''}
      ${legal?'<span class="duo-target" aria-hidden="true"></span>':''}
     </button>`;
    })).join('')}
   </div>
  </div>`;
 }
 function fiveBoard() {
  return `<div class="duo-board-frame duo-five-frame">
   <div class="duo-five" dir="ltr" aria-label="${word('لوحة خمسة على خط','Five in a Row board')}">
    ${Array.from({length:columns},(_,x)=>{
     const stack=five.board.map(row=>row[x]);
     const label=word('عمود ','Column ')+number(x+1)+' · '+(stack.some(Boolean)?
      stack.filter(Boolean).reverse().map(discName).join(', '):word('فارغ','Empty'));
     return `<button type="button" class="duo-column" data-duo="drop" data-value="${x}" tabindex="${x===dropFocus?0:-1}"
      aria-label="${label}" aria-disabled="${!canDrop(five,x)}">
      <span class="duo-drop-number" aria-hidden="true">${number(x+1)}</span>
      ${stack.map((value,y)=>`<span class="duo-pocket" aria-hidden="true" data-last="${five.last?.[0]===y&&five.last?.[1]===x}" data-win="${five.line.some(([row,col])=>row===y&&col===x)}">
       ${value?disc(value):''}
      </span>`).join('')}
     </button>`;
    }).join('')}
   </div>
  </div>`;
 }
 function chooser() {
  return `<div class="duo-promotion" aria-label="${word('ترقية البيدق','Pawn promotion')}">
   <h2>${word('إلى أي قطعة بيرتقي البيدق؟','What should the pawn become?')}</h2>
   <div>${['q','r','b','n'].map(type=>button(piece(type,chess.turn())+word(...pieceNames[type]),'promote',type)).join('')}</div>
   ${button(word('إلغاء','Cancel'),'cancel-promotion')}
  </div>`;
 }
 function nav() {
  return `<nav class="duo-nav" aria-label="${word('التنقّل في اللعبة','Game navigation')}">
   ${typeof siteBack==='function'?siteBack("go('happy')"):`<a href="#games">${word('رجوع للألعاب','Back to games')}</a>`}
   <div class="duo-nav-actions">
    ${typeof ST==='undefined'?button(word('English','العربية'),'language'):''}
    ${button(wideView?word('إنهاء وضع الشاشة الواسعة','Exit wide view'):word('شاشة واسعة','Wide view'),'wide','','aria-pressed="'+wideView+'"')}
   </div>
  </nav>`;
 }
 function players(isChess,turn,winner,done) {
  const tones=isChess?['w','b']:[1,2];
  return `<div class="duo-players" role="group" aria-label="${word('اللاعبان','Players')}">
   ${tones.map(tone=>{
    const active=!done&&turn===tone;
    const win=winner===tone;
    const label=isChess?colorName(tone):discName(tone);
    const status=win?word('فاز','Winner'):active?word('دوره الآن','Up next'):'';
    return `<div class="duo-player" data-active="${active}" data-winner="${win}" data-victory-tone="${win?victoryTone(tone):''}">
     ${isChess?piece('k',tone):disc(tone)}
     <div class="duo-player-name"><strong>${label}</strong>${status?`<small>${status}</small>`:''}</div>
     ${!isChess&&!moves.length?button(word('يبدأ','Starts'),'starter',tone,
      `aria-label="${word('اختاروا أن يبدأ ','Choose to start with ')+label}" aria-pressed="${firstDisc===tone}"`):''}
    </div>`;
   }).join('')}
  </div>`;
 }
 function roundWinner() {
  if(mode==='chess')return chess.isCheckmate()?(chess.turn()==='w'?'b':'w'):null;
  return five.line.length?five.turn:null;
 }
 function victoryTone(winner) {
  if(winner==='w')return 'white';
  if(winner==='b')return 'black';
  return winner===1?'red':'yellow';
 }
 function playFireworks(banner) {
  if(!banner||document.body.classList.contains('rm')||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const fireworks=document.createElement('span');
  fireworks.className='duo-fireworks';
  fireworks.setAttribute('aria-hidden','true');
  for(let burst=0;burst<3;burst++){
   const sparkGroup=document.createElement('span');
   sparkGroup.className='duo-burst';
   for(let index=0;index<12;index++){
    const spark=document.createElement('i');
    spark.style.setProperty('--spark-angle',`${index*30+burst*14}deg`);
    spark.style.setProperty('--spark-travel',index%2===0?'2.3rem':'1.65rem');
    sparkGroup.append(spark);
   }
   fireworks.append(sparkGroup);
  }
  banner.append(fireworks);
  window.setTimeout(()=>fireworks.remove(),2000);
 }
 function render(type=mode) {
  mode=type;
  const isChess=mode==='chess';
  const name=isChess?chessTitle():fiveTitle();
  const status=isChess?chessStatus():fiveStatus();
  const turn=isChess?chess.turn():five.turn;
  const done=isChess?chess.isGameOver():five.line.length>0||moves.length===rows*columns;
  const mate=isChess&&chess.isCheckmate();
  const check=isChess&&chess.inCheck();
  const winner=roundWinner();
  const state=mate?'mate':winner?'win':done?'draw':check?'check':'turn';
  const art=isChess?'duo-art/chess.webp':'duo-art/five-line.webp';
  const winnerLabel=winner?(isChess?colorName(winner):discName(winner)):'';
  const winArt=winner?(isChess?piece('k',winner):disc(winner)):'';
  const statusBody=winner
   ? `<span class="duo-victory-piece">${winArt}</span><span><strong>${word('الفائز: اللاعب ','Winner: ')+winnerLabel}</strong><small>${isChess?word('كش مات','Checkmate'):word('خمس قطع متتالية على خط','Five pieces in a row')}</small></span><span class="duo-victory-star" aria-hidden="true">✦</span>`
   : status;
  return `<section class="duo" data-game="${mode}" data-wide="${wideView}" aria-labelledby="duo-title">
   ${nav()}
   <div class="duo-panel">
    <div class="duo-intro">
     <img class="duo-illustration" src="${asset(art)}" width="160" height="160" alt="">
     <div class="duo-intro-copy">
      <h1 id="duo-title">${name}</h1>
      <p>${isChess?word('اختاروا قطعة من لون دوركم. المربعات المضيئة بتفرجيكم وين ممكن تتحرّك.','Choose a piece of the current color. Highlighted squares show its legal moves.'):
       word('اضغطوا على عمود لإسقاط القطعة. أول لاعب يوصل لخمس قطع متتالية على خط أفقي أو عمودي أو مائل بيفوز.','Tap a column to drop a piece. Connect five horizontally, vertically, or diagonally to win.')}</p>
     </div>
    </div>
    <div class="duo-actions">
     <button type="button" class="duo-book-trigger" data-book-action="open" aria-haspopup="dialog"><span aria-hidden="true">📖</span> ${isChess?word('كتيّب الشطرنج','Chess booklet'):word('كتيّب خمسة على خط','Five in a Row booklet')}</button>
     ${button(word('جولة جديدة','New game'),'reset','','class="duo-primary"')}
     ${button(word('تراجع عن آخر حركة','Undo last move'),'undo','',(isChess?!chess.history().length:!moves.length)?'disabled':'')}
    </div>
   </div>
   <div class="duo-table">
    ${players(isChess,turn,winner,done)}
    <p class="duo-status" data-state="${state}" data-victory-tone="${winner?victoryTone(winner):''}" role="status" aria-live="polite" tabindex="-1">${statusBody}</p>
    <div class="duo-play">${isChess?chessBoard(check):fiveBoard()}${isChess&&promotion?chooser():''}</div>
   </div>
   ${unsDuoBooklets.render(isChess)}
  </section>`;
 }
 function playChess(to,type) {
  chess.move({from:chessFrom,to,promotion:type});
  chessFrom='';
  chessFocus=to;
  promotion=null;
 }
 function chooseSquare(square) {
  if(promotion||chess.isGameOver())return;
  chessFocus=square;
  if(chessFrom===square) { chessFrom=''; return; }
  const choices=chessFrom?chess.moves({square:chessFrom,verbose:true}).filter(move=>move.to===square):[];
  if(choices.some(choice=>choice.promotion)) promotion=square;
  else if(choices.length) playChess(square);
  else chessFrom=chess.get(square)?.color===chess.turn()?square:'';
 }
 function draw() {
  if (typeof R==='function') R();
  else document.querySelector('#standalone-duo').innerHTML=render();
 }
 const handlers={
  language:()=>{
   if(typeof ST==='undefined') {
    document.documentElement.lang=word('en','ar');
    document.documentElement.dir=ar()?'rtl':'ltr';
   }
  },
  wide:()=>{wideView=!wideView;},
  starter:value=>{
   if(mode==='five-line'&&!moves.length&&[1,2].includes(+value)){
    firstDisc=+value;
    rebuild([]);
   }
  },
  square:chooseSquare,
  promote:type=>{if(promotion&&['q','r','b','n'].includes(type))playChess(promotion,type);},
  'cancel-promotion':()=>{promotion=null;},
  drop:value=>{dropFocus=+value;if(applyDrop(five,dropFocus))moves.push(dropFocus);},
  undo:()=>{
   if(mode==='chess'){
    const undone=chess.undo();
    if(undone)chessFocus=undone.from;
    chessFrom='';promotion=null;
   } else rebuild(moves.slice(0,-1));
  },
  reset:()=>{
   const played=mode==='chess'?chess.history().length:moves.length;
   const done=mode==='chess'?chess.isGameOver():five.line.length||moves.length===rows*columns;
   if(played&&!done&&!window.confirm(word('نبدأ جولة جديدة مكان الحالية؟','Replace the current game with a new one?')))return;
   resetRound(mode);
  }
 };
 document.addEventListener('click',event=>{
  const control=event.target.closest('.duo [data-duo]');
  if(!control||control.getAttribute('aria-disabled')==='true')return;
  const action=control.dataset.duo;
  if(!Object.hasOwn(handlers,action))return;
  const priorWinner=roundWinner();
  handlers[action](control.dataset.value);
  draw();
  const newWinner=!priorWinner&&!!roundWinner();
  if(newWinner)playFireworks(document.querySelector('.duo-status'));
  if(action==='wide')window.scrollTo(0,0);
  const changedStatus=action==='square'&&mode==='chess'&&chess.inCheck()&&!chessFrom;
  const focus=action==='starter'?`[data-duo="starter"][data-value="${firstDisc}"]`:
   changedStatus||newWinner?'.duo-status':promotion&&mode==='chess'?'[data-duo="promote"]':
   action==='square'||action==='promote'||action==='cancel-promotion'?`[data-duo="square"][data-value="${chessFocus}"]`:
   action==='drop'?`[data-duo="drop"][data-value="${dropFocus}"]`:
   action==='reset'||action==='undo'?'.duo-status':`[data-duo="${action}"]`;
  document.querySelector('.duo '+focus)?.focus({preventScroll:true});
 });
 document.addEventListener('keydown',event=>{
  const control=event.target.closest('.duo [data-duo]');
  if(document.querySelector('.duo-book[open]'))return;
  if(event.key==='Escape'&&wideView&&document.querySelector('.duo')&&!promotion){
   document.querySelector('.duo [data-duo="wide"]')?.click();
   return;
  }
  if(!control)return;
  if(event.key==='Escape'&&promotion&&mode==='chess'){
   document.querySelector('.duo [data-duo="cancel-promotion"]')?.click();
   return;
  }
  const offset={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[event.key];
  if(!offset)return;
  const type=control.dataset.duo;
  if(type!=='square'&&type!=='drop')return;
  event.preventDefault();
  const [x,y]=offset;
  const value=control.dataset.value;
  const next=type==='square'?files[files.indexOf(value[0])+x]+(+value[1]+y):String(+value+x);
  const element=document.querySelector(`.duo [data-duo="${type}"][data-value="${next}"]`);
  if(!element)return;
  if(type==='square')chessFocus=next;
  else dropFocus=+next;
  control.tabIndex=-1;element.tabIndex=0;element.focus();
 });
 return {render,start,piece};
})();
