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
  const hero=document.querySelector('#mrleeNewHome .mr27-hero-media');
  if(hero && !light && !reduce.matches){
    const shine=document.createElement('span');
    shine.className='ml-shine';shine.setAttribute('aria-hidden','true');
    hero.append(shine);
    setTimeout(()=>shine.remove(),1200);
  }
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
  // Animate only the incoming content. Redirects and auth checks stay native.
  function transition(update, target) {
    if (!document.startViewTransition || reduce.matches || light || document.hidden) {
      update();arrive(target);return;
    }
    const change=document.startViewTransition(update);
    change.ready.catch(()=>arrive(target));
  }
  const badges = new Map([[3,'🔥'],[5,'⚡'],[10,'🌟'],[15,'💎'],[20,'👑']]);
  let streak=0, active, timeout, queue=[];
  const timed = () => !!document.querySelector('#v8-timer, #v11Clock, #v10-room #v10-submit-exam:enabled, #exam-view:not(.hidden) #timer, #attempt:not([hidden]) #clock');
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
  reduce.addEventListener('change',()=>{if(reduce.matches)for(const a of managed)a.cancel()});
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
  // Animate a visual copy only. Other modules always read the final value.
  const counters=new WeakMap();
  function count(node,value,format=String) {
    counters.get(node)?.();
    if(!node || !Number.isFinite(value)||value<=0||reduce.matches||light||document.hidden)return;
    const start=performance.now();
    let frame,previous;
    function stop(){
      cancelAnimationFrame(frame);
      counters.delete(node);
      delete node.dataset.mlCount;
      document.removeEventListener('visibilitychange',stop);
    }
    function draw(now){
      const t=Math.min(1,Math.max(0,(now-start)/duration.result));
      if(t>=1||!node.isConnected||reduce.matches||document.hidden)return stop();
      const text=format(value*(1-(1-t)**3));
      if(previous!==text)node.dataset.mlCount=previous=text;
      frame=requestAnimationFrame(draw);
    }
    counters.set(node,stop);
    document.addEventListener('visibilitychange',stop,{once:true});
    draw(start);
  }
  function score(node,row){
    const value=row.teacher?.at(-1)?.score??row.result?.score;
    if(!node||!Number.isFinite(value)||node.firstChild?.nodeType!==Node.TEXT_NODE)return;
    const line=node.textContent.split('\n')[1];
    const token=String(value)+'/';
    if(!line?.includes(token))return;
    const text=node.firstChild;
    const offset=text.data.indexOf(line)+line.indexOf(token);
    const digits=text.splitText(offset);
    digits.splitText(String(value).length);
    const mark=document.createElement('strong');
    digits.replaceWith(mark);mark.append(digits);
    count(mark,value,n=>String(Math.round(n*10)/10));
  }
  for(const node of document.querySelectorAll('.kpi strong[id^=kpi]')){
    let last=node.textContent;
    new MutationObserver(()=>{
      const value=node.textContent.trim();
      if(last===value)return;
      last=value;
      const percent=value.endsWith('%');
      const n=Number(value.replace(/\./g,'').replace(',','.').replace('%',''));
      count(node,n,v=>percent?v.toFixed(1).replace('.',',')+'%':Math.round(v).toLocaleString('vi-VN'));
    }).observe(node,{childList:true,characterData:true,subtree:true});
  }
  function record(btn,recorder){
    if(!btn||!recorder||typeof recorder.addEventListener!=='function')return;
    const start=performance.now();
    btn.classList.add('ml-recording');
    const tick=()=>{btn.dataset.elapsed=Math.floor((performance.now()-start)/1000)+'s'};
    tick();
    const timer=setInterval(tick,1000);
    // Read only the existing recorder stream. Never ask for microphone access here.
    let context,frame;
    if(!light&&!reduce.matches&&recorder.stream?.getAudioTracks().length&&window.AudioContext){
      try{
        context=new AudioContext();
        const analyser=context.createAnalyser();
        analyser.fftSize=256;
        context.createMediaStreamSource(recorder.stream).connect(analyser);
        const buffer=new Uint8Array(analyser.fftSize);
        let last=0;
        const meter=now=>{
          if(!document.hidden&&!reduce.matches&&now-last>=50){
            last=now;analyser.getByteTimeDomainData(buffer);
            let max=0;
            for(const n of buffer)max=Math.max(max,Math.abs(n-128));
            btn.style.setProperty('--ml-volume',Math.min(1,max/70).toFixed(2));
          }
          frame=requestAnimationFrame(meter);
        };
        frame=requestAnimationFrame(meter);
      }catch{ /* The recording timer also works without Web Audio. */ }
    }
    function stop(){
      clearInterval(timer);
      cancelAnimationFrame(frame);
      if(context&&context.state!=='closed')context.close().catch(()=>{});
      btn.style.removeProperty('--ml-volume');
      btn.classList.remove('ml-recording');
      delete btn.dataset.elapsed;
      window.removeEventListener('pagehide',stop);
    }
    recorder.addEventListener('stop',stop,{once:true});
    addEventListener('pagehide',stop,{once:true});
  }
  window.MRLeeMotion=Object.freeze({duration,answer,correct:()=>answer(true),incorrect:()=>answer(false),
    celebrate:()=>show('celebration','Chúc mừng!'),complete,levelUp:()=>show('level','Lên cấp!'),
    reward,flip,clock,record,arrive,score,transition,resetStreak:()=>{streak=0}});
  // Keep navigation and quiz feedback out of unfinished timed exams.
  const finished=new WeakSet();
  addEventListener('mrlee:practice-finished',({detail:d})=>{
    if(!d||typeof d!=='object'||finished.has(d)||!Number.isInteger(d.total)||d.total<1)return;
    finished.add(d);complete(d.score,d.total);
  });
  addEventListener('mrlee:review',({detail:d})=>{if(d?.answered===11)complete(d.score,11)});
  // The lesson redraws its button synchronously. Keep the outgoing face on the
  // reverse of the new card for one turn, without duplicating IDs or handlers.
  const pageTurns=new WeakMap();
  document.addEventListener('click',e=>{
    if(reduce.matches||document.hidden||!Element.prototype.animate)return;
    const control=e.target.closest?.('#lessonVocab [data-act="next"],#lessonVocab [data-act="prev"],#flashNext,#flashPrev,#flashShuffle,#next,#prev,#again');
    if(!control||control.disabled)return;
    const selector=control.closest('#lessonVocab')?'#lessonVocab .leeFace':
      control.id.startsWith('flash')?'#revealFlash':'#face.leeFace';
    const old=document.querySelector(selector);
    if(!old)return;
    pageTurns.get(old)?.();
    const side=old.querySelector('.studySide[aria-hidden="false"]');
    if(!side)return;
    const copy=side.cloneNode(true);
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    copy.setAttribute('aria-hidden','true');
    copy.inert=true;
    const before=old.textContent;
    requestAnimationFrame(()=>{
      const face=document.querySelector(selector);
      if(!face||face.disabled||face.getAttribute('aria-pressed')!=='false'||
         (face===old&&before===face.textContent))return;
      const turn=face.querySelector('.studyTurn'),back=turn?.querySelector('.studyBack');
      if(!back)return;
      turn.style.setProperty('transition','none','important');
      back.style.visibility='hidden';
      copy.style.cssText='position:absolute;inset:0;transform:rotateY(180deg) translateZ(.5px)!important;pointer-events:none';
      turn.append(copy);
      const angle=control.matches('#prev,#flashPrev,[data-act="prev"]')?-180:180;
      const animation=turn.animate([{transform:'rotateY('+angle+'deg)'},{transform:'rotateY(0deg)'}],
        {duration:duration.flashcard,easing:'cubic-bezier(.42,0,.58,1)'});
      function clean(){
        if(pageTurns.get(face)!==clean)return;
        pageTurns.delete(face);
        animation.cancel();
        copy.remove();
        back.style.removeProperty('visibility');
        turn.style.removeProperty('transition');
      }
      pageTurns.set(face,clean);
      animation.finished.then(clean,clean);
    });
  },true);
  // Only the face is locked. Navigation and audio controls remain usable.
  document.addEventListener('click',e=>{
    const face=e.target.closest?.(deck);
    if(!face || face.disabled || reduce.matches || !face.querySelector('.studyTurn'))return;
    pageTurns.get(face)?.();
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
  // Analyse a copy only. Never route playback through Web Audio or change the source.
  const meters=new Map();
  function meter(audio){
    if(light||reduce.matches||document.hidden||!audio.controls||!audio.captureStream||
       !window.AudioContext||!audio.offsetWidth||meters.has(audio))return;
    let stream,ctx,frame,canvas;
    function stop(){
      meters.delete(audio);
      cancelAnimationFrame(frame);
      canvas?.remove();
      stream?.getTracks().forEach(t=>t.stop());
      ctx?.close().catch(()=>{});
    }
    try{
      stream=audio.captureStream();
      if(!stream.getAudioTracks().length)return stop();
      ctx=new AudioContext();
      const analyser=ctx.createAnalyser();
      analyser.fftSize=512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const samples=new Uint8Array(analyser.fftSize);
      canvas=document.createElement('canvas');
      canvas.className='ml-wave';
      canvas.setAttribute('aria-hidden','true');
      canvas.width=256;canvas.height=24;
      const pen=canvas.getContext('2d');
      if(!pen)return stop();
      document.body.append(canvas);
      meters.set(audio,stop);
      let last=-100;
      function draw(now){
        if(audio.paused||!audio.isConnected||reduce.matches||document.hidden||ctx.state!=='running')return stop();
        frame=requestAnimationFrame(draw);
        if(now-last<50)return;
        last=now;
        const rect=audio.getBoundingClientRect();
        canvas.hidden=!rect.width||!rect.height||rect.bottom<0||rect.top>innerHeight;
        if(canvas.hidden)return;
        canvas.style.width=Math.min(rect.width,256)+'px';
        canvas.style.transform='translate3d('+rect.left+'px,'+Math.max(0,rect.top-12)+'px,0)';
        analyser.getByteTimeDomainData(samples);
        pen.clearRect(0,0,256,24);
        pen.fillStyle='#139c88';
        for(let i=0;i<64;i++){
          let peak=0;
          for(let j=i*8;j<i*8+8;j++)peak=Math.max(peak,Math.abs(samples[j]-128));
          const h=Math.min(12,1+peak*.22);
          pen.fillRect(i*4,12-h,3,h*2);
        }
      }
      ctx.resume().then(()=>{if(meters.get(audio)===stop)draw(performance.now())},stop);
    }catch{stop()}
  }
  function stopMeters(){for(const stop of meters.values())stop()}
  window.addEventListener('pagehide',stopMeters);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stopMeters();
    else document.querySelectorAll('audio[controls]').forEach(a=>{if(!a.paused)meter(a)});
  });
  for(const name of ['playing','pause','ended','error','waiting','emptied']){
    document.addEventListener(name,e=>{
      if(!(e.target instanceof HTMLAudioElement))return;
      e.target.classList.toggle('ml-playing',name==='playing');
      if(name==='playing')meter(e.target);
      else meters.get(e.target)?.();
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
    const main=document.querySelector('main');
    if(main && !hero && !document.getElementById('mrlee-auth-hide') && !light) {
      animate(main,[{opacity:.5},{opacity:1}],duration.page);
    }
    new MutationObserver(()=>arrive(document.querySelector('main'),duration.theme))
      .observe(root,{attributes:true,attributeFilter:['data-mrlee-theme']});
  }
})();
