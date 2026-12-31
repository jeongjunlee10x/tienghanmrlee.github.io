// A board may be mounted directly, in a same-origin room, or in Game Zone.
(()=>{
 const html=document.documentElement;
 const by=id=>document.getElementById(id);
 const boards=['arenaTable','arenaChess','arenaLudo','arenaXiangqi','arenaEstate','arenaTienLen','arenaPvPBoard','mzArena','gmMatch','roomPlay'].map(by).filter(Boolean);
 const mystery=by('gmRole')&&by('overlay');
 const embedded=window.parent!==window&&html.classList.contains('arena-embedded');
 let current=null,savedTitle='',title=null;
 function updateTurn(){
  if(!current?.dataset.mrTurn)return;
  if(!title){
   if(embedded){
    try{title=parent.document.getElementById('roomPlayHeading')}catch{}
   }
   if(!title)title=current.querySelector('.arena-table-heading h2');
   if(!title)return;
   savedTitle=title.textContent;
   title.setAttribute('role','status');
  }
  const [kind,who]=JSON.parse(current.dataset.mrTurn);
  const text=kind==='me'?'● Lượt của bạn':kind==='other'?'Lượt · '+who:who;
  if(title.textContent!==text)title.textContent=text;
  title.dataset.mrSide=kind;
 }
 function sync(){
  const board=boards.find(node=>!node.hidden)||(mystery?.dataset.match?mystery:null);
  if(current===board){updateTurn();return}
  if(title){
   title.textContent=savedTitle;delete title.dataset.mrSide;title=null;
  }
  current=board;
  if(board)html.dataset.mrPlaying=board.id;
  else delete html.dataset.mrPlaying;
  document.dispatchEvent(new CustomEvent('mrlee:game-mode',{detail:{active:!!board,board:board?.id}}));
  if(board){
   if(embedded)window.scrollTo({top:0,behavior:"instant"});
   for(const dialog of document.querySelectorAll('dialog.arena-daily-dialog[open],dialog#arenaDailyDialog[open]'))dialog.close();
   updateTurn();
  }
 }
 const observer=new MutationObserver(sync);
 for(const node of [...boards,mystery].filter(Boolean))observer.observe(node,{attributes:true,attributeFilter:['hidden','data-mr-turn','data-match']});
 sync();
})();
