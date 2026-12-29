// Presentation only. No scoring, authentication, network or storage ownership.
(() => {
  'use strict';
  if (window.MRLeeMotion) return;
  const duration = Object.freeze({hover:200, press:150, menu:300, tab:350, modal:400,
    page:500, theme:600, flashcard:1000, correct:1000, incorrect:1000,
    celebration:1000, achievement:1000, reward:1000, result:1000});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const light = navigator.connection?.saveData || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2;
  const root = document.documentElement;
  if (light) root.dataset.motionLite = '1';
  const deck = '.leeFace, #revealFlash';
  const locks = new WeakMap();
  const managed = new Set();
  function animate(node, frames, ms) {
    if (!node?.animate || reduce.matches || document.hidden) return;
    const animation = node.animate(frames, {duration:ms,easing:'cubic-bezier(.22,.75,.3,1)'});
    managed.add(animation);
    animation.onfinish = animation.oncancel = () => managed.delete(animation);
    return animation;
  }
  function arrive(node, ms=duration.tab) {
    return animate(node,[{opacity:.44,translate:'0 6px'},{opacity:1,translate:'0 0'}],ms);
  }
  const badges = new Map([[3,'🔥'],[5,'⚡'],[10,'🌟'],[15,'💎'],[20,'👑']]);
  let streak=0, active, timeout, queue=[];
  const timed = () => !!document.querySelector('#v11Clock, #v10-room #v10-submit-exam:enabled, #exam-view:not(.hidden) #timer, #attempt:not([hidden]) #clock');
  function clear() {
    clearTimeout(timeout);
    active?.remove();
    active=null;
  }
  function reset() {
    clear();queue=[];
    for(const a of managed) a.cancel();
    managed.clear();
  }
  addEventListener('pagehide',reset);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
  reduce.addEventListener('change',reset);
  function show(kind, label, note='', onShow) {
    if(document.hidden || !document.body) return;
    if(active) {
      // Never let slow feedback obscure a newer answer.
      if(kind==='correct'||kind==='incorrect') {
        if(active.dataset.kind==='correct'||active.dataset.kind==='incorrect')clear();
        else return;
      } else {
        if(queue.length<4)queue.push([kind,label,note,onShow]);
        return;
      }
    }
    const box=document.createElement('div');
    active=box;
    box.className='ml-response';
    box.dataset.kind=kind;
    box.setAttribute('role','status');
    box.setAttribute('aria-atomic','true');
    const wrong=kind==='incorrect';
    const icon=document.createElement('div');
    icon.className='ml-symbol';
    icon.setAttribute('aria-hidden','true');
    if(wrong||kind==='correct'){
      icon.innerHTML='<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="'+(wrong?'M16 16L48 48 M48 16L16 48':'M12 33L26 47L53 18')+'"/></svg>';
    }else icon.textContent=kind==='reward'?'★':kind==='level'?'👑':'🏆';
    const title=document.createElement('strong');
    title.textContent=label;
    box.append(icon,title);
    if(note){const caption=document.createElement('span');caption.textContent=note;box.append(caption)}
    if(!wrong && !reduce.matches && !light) {
      for(let i=0;i<12;i++){
        const piece=document.createElement('i');
        piece.style.setProperty('--angle',i*30+'deg');
        box.append(piece);
      }
    }
    document.body.append(box);
    if(box.showPopover && !document.querySelector('dialog[open]')){
      box.popover='manual';
      try{box.showPopover()}catch{box.removeAttribute('popover')}
    }
    if(onShow)onShow(box);
    timeout=setTimeout(()=>{clear();if(queue.length)show(...queue.shift())},duration[kind]||duration.celebration);
  }
  function answer(ok) {
    if(timed() || typeof ok!=='boolean')return;
    streak=ok?streak+1:0;
    const medal=badges.get(streak);
    show(ok?'correct':'incorrect',ok?'Chính xác!':'Thử lại nhé!',medal?medal+' '+streak+' câu liên tiếp':ok?'정답입니다!':'다시 해 봐요!');
  }
  function complete(correct,total) {
    streak=0;
    if(Number.isInteger(total)&&total>0&&Number.isInteger(correct)&&correct>=0&&correct<=total)
      show('result',correct===total?'Hoàn hảo!':'Đã hoàn thành',correct+' / '+total+' câu đúng');
    else show('result','Đã hoàn thành');
  }
  function reward(points, title) {
    if(Number.isFinite(points)&&points>0)show('reward','+'+points+' điểm',title);
  }
  function flip(el){if(el?.matches(deck)&&!el.disabled)el.click()}
  function clock(node,seconds) {
    if(!node)return;
    const state=seconds<=0?'done':seconds<60?'urgent':seconds<300?'low':seconds<900?'warn':'normal';
    if(node.dataset.remaining!==state)node.dataset.remaining=state;
  }
  function record(btn,recorder){
    if(!btn||!recorder)return;
    const start=performance.now();
    btn.classList.add('ml-recording');
    const tick=()=>{btn.dataset.elapsed=Math.floor((performance.now()-start)/1000)+'s'};
    tick();
    const timer=setInterval(tick,1000);
    function stop(){
      clearInterval(timer);
      btn.classList.remove('ml-recording');
      delete btn.dataset.elapsed;
      window.removeEventListener('pagehide',stop);
    }
    recorder.addEventListener('stop',stop,{once:true});
    addEventListener('pagehide',stop,{once:true});
  }
  window.MRLeeMotion=Object.freeze({duration,answer,correct:()=>answer(true),incorrect:()=>answer(false),
    celebrate:()=>show('celebration','Chúc mừng!'),complete,levelUp:()=>show('level','Lên cấp!'),
    reward,flip,clock,record,arrive,resetStreak:()=>{streak=0}});
  const finished=new WeakSet();
  addEventListener('mrlee:practice-finished',({detail:d})=>{
    if(!d||typeof d!=='object'||finished.has(d)||!Number.isInteger(d.total)||d.total<1)return;
    finished.add(d);complete(d.score,d.total);
  });
  addEventListener('mrlee:review',({detail:d})=>{if(d?.answered===11)complete(d.score,11)});
  // Only the face is locked. Navigation and audio controls remain usable.
  document.addEventListener('click',e=>{
    const face=e.target.closest?.(deck);
    if(!face || face.disabled || reduce.matches || !face.querySelector('.studyTurn'))return;
    if(locks.get(face)>performance.now()){e.preventDefault();e.stopImmediatePropagation();return}
    locks.set(face,performance.now()+duration.flashcard);
  },true);
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.repeat||!e.target.matches?.(deck))return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();flip(e.target)}
  });
  let touch;
  document.addEventListener('pointerdown',e=>{
    const face=e.target.closest?.(deck);
    touch=e.isPrimary&&face&&e.pointerType==='touch'?{face,id:e.pointerId,x:e.clientX,y:e.clientY}:null;
  },true);
  document.addEventListener('pointercancel',()=>{touch=null});
  document.addEventListener('pointerup',e=>{
    const p=touch;touch=null;
    if(!p||p.id!==e.pointerId||Math.abs(p.x-e.clientX)<55||Math.abs(p.y-e.clientY)>32)return;
    // A swipe may also produce a native click, including in reduced motion.
    const suppress=ev=>{if(ev.isTrusted&&p.face.contains(ev.target)){ev.stopImmediatePropagation();ev.preventDefault()}};
    flip(p.face);
    document.addEventListener('click',suppress,true);
    setTimeout(()=>document.removeEventListener('click',suppress,true),350);
  },true);
  for(const name of ['playing','pause','ended','error','waiting','emptied']){
    document.addEventListener(name,e=>{
      if(e.target instanceof HTMLAudioElement)e.target.classList.toggle('ml-playing',name==='playing');
    },true);
  }
  document.addEventListener('click',e=>{
    if(reduce.matches||light||!e.detail||document.hidden||timed())return;
    const btn=e.target.closest?.('button:enabled, a[href], summary');
    if(!btn||btn.closest('.leeDeck,#flashCards,[data-mrlee-v3-scope="game"],.arena-room-section'))return;
    const r=btn.getBoundingClientRect();
    const wave=document.createElement('span');
    wave.className='ml-ripple';
    wave.style.left=e.clientX+'px';wave.style.top=e.clientY+'px';
    wave.style.width=Math.min(52,r.height)+'px';
    document.body.append(wave);
    const a=animate(wave,[{scale:.12,opacity:.44},{scale:1,opacity:0}],300);
    if(a)a.finished.then(()=>wave.remove(),()=>wave.remove());else wave.remove();
  },true);
  if(root.dataset.mrleeV3Scope!=='game'){
    new MutationObserver(()=>arrive(document.querySelector('main'),duration.theme))
      .observe(root,{attributes:true,attributeFilter:['data-mrlee-theme']});
  }
})();
