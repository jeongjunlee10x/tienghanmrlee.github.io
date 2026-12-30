(() => {
  if (window.LeeListen) return;
  const safe = path => /^(?:MRLEE_AUDIO|MRLEE_PRO_AUDIO)\/[\w/-]+\.mp3$/.test(path);
  const normalize = s => String(s).normalize('NFC').trim().replace(/\s+/g,' ').replace(/\s*=\s*/g,'=').replace(/=$/,'').replace(/(\d) (월|일)/g,'$1$2');
  const player = new Audio();
  let audioLabel;
  for(const type of ['playing','pause','waiting','ended','error'])player.addEventListener(type,()=>audioLabel?.classList.toggle('ml-speaking',type==='playing'));
  let catalog, version=0, active, sequence, timer;
  const setCatalog = rows => {
    const map=new Map();
    const params=new URLSearchParams(location.search);
    const folder='01_HOC_TIENG_HAN/CAP_'+params.get('cap')+'/BAI_'+String(params.get('bai')).padStart(2,'0')+'/';
    for (const row of rows) {
      const path='MRLEE_AUDIO/'+row.file;
      const key=normalize(row.text);
      if(safe(path) && (!map.has(key) || row.file.startsWith(folder)))map.set(key,path);
    }
    catalog=Promise.resolve(map);
    return map;
  };
  function lookup(){
    return catalog ||= fetch('MRLEE_AUDIO/catalog.json',{redirect:'error'})
      .then(r=>{if(!r.ok)throw Error();return r.json()}).then(setCatalog)
      .catch(err=>{catalog=null;throw err});
  }
  async function matchButtons(container){
    const controls=container.querySelectorAll('[data-read-example],[data-local-label]');
    if(!controls.length)return;
    try{
      const files=await lookup();
      for(const b of controls){
        const label=b.dataset.readExample||b.dataset.localLabel;
        if(!files.has(normalize(label)))b.remove();
      }
    }catch{/* A click can retry after a temporary network error. */}
  }
  function cancel(){
    version++;
    clearTimeout(timer);timer=null;
    if(sequence)sequence.status.textContent='Đã dừng.';
    sequence=null;
    active?.pause();
    audioLabel?.classList.remove('ml-speaking');audioLabel=null;
    active=null;
  }
  async function say(text,status,rate=.85){
    cancel();
    const token=version;
    const note=msg=>{if(status)status.textContent=msg;else if(msg)alert(msg)};
    try{
      const files=await lookup();
      if(token!==version)return;
      const path=files.get(normalize(text));
      if(!path){note('Chưa có MP3 khớp với nội dung này trong thư viện.');return}
      player.onended=()=>{if(token===version && status)note('Đã nghe xong.')};
      audioLabel=status;player.src=path;
      player.defaultPlaybackRate=player.playbackRate=rate;
      active=player;
      await player.play();
      if(token===version && status)note('Đang phát MP3 · '+rate+'×');
    }catch{if(token===version)note('Chưa phát được MP3. Hãy nhấn nghe lại.')}
  }
  function mount(host,selector){
    const tracks=Array.from(host.querySelectorAll(selector)).filter(a=>safe(a.getAttribute('src')));
    if(!tracks.length)return;
    const bar=document.createElement('section');
    bar.className='lee-listen';
    bar.dataset.noAudioPlus='';
    bar.innerHTML=`<div><strong>Nghe liên tục</strong><span role="status"></span></div>
      <label>Tốc độ <select name="tempo"><option value=".7">0,7×</option><option value=".85" selected>0,85×</option><option value="1">1×</option><option value="1.15">1,15×</option><option value="1.25">1,25×</option></select></label>
      <label>Mỗi câu <select name="times"><option>1</option><option>2</option><option>3</option></select> lần</label>
      <label>Khoảng nghỉ <select name="gap"><option value="0">0 giây</option><option value="1" selected>1 giây</option><option value="3">3 giây</option><option value="5">5 giây</option></select></label>
      <button type="button" data-start>▶ Nghe tất cả</button><button type="button" data-stop>Dừng</button>`;
    const get=s=>bar.querySelector(s);
    const status=get('[role=status]');
    status.textContent=tracks.length+' đoạn MP3';
    const tempo=get('[name=tempo]');
    function rate(){for(const a of tracks)a.defaultPlaybackRate=a.playbackRate=Number(tempo.value)}
    rate();tempo.onchange=rate;
    function play(i,round,all){
      cancel();
      const audio=tracks[i];
      const state=sequence={audio,status,i,round,all};
      active=audio;
      audio.currentTime=0;
      rate();
      status.textContent='Đoạn '+(i+1)+'/'+tracks.length+' · Lần '+round;
      audio.play().catch(()=>{if(sequence===state){cancel();status.textContent='Không phát được đoạn '+(i+1)+'. Nhấn nghe lại.'}});
    }
    tracks.forEach((audio,i)=>{
      audio.addEventListener('play',()=>{
        if(sequence?.audio===audio && !timer)return;
        if(active!==audio)cancel();else {clearTimeout(timer);timer=null}
        active=audio;
        sequence={audio,status,i,round:1,all:false};
        status.textContent='Đoạn '+(i+1)+'/'+tracks.length;
      });
      audio.addEventListener('ended',()=>{
        const state=sequence;
        if(state?.audio!==audio)return;
        const repeat=state.round<Number(get('[name=times]').value);
        if(!repeat && (!state.all || i+1===tracks.length)){
          sequence=null;active=null;status.textContent='Đã nghe xong.';return;
        }
        status.textContent='Nghỉ để nhắc lại…';
        timer=setTimeout(()=>{if(sequence===state)play(repeat?i:i+1,repeat?state.round+1:1,state.all)},1000*Number(get('[name=gap]').value));
      });
      audio.addEventListener('error',()=>{if(active===audio){cancel();status.textContent='Lỗi MP3 đoạn '+(i+1)}});
    });
    get('[data-start]').onclick=()=>play(0,1,true);
    get('[data-stop]').onclick=()=>{cancel();status.textContent='Đã dừng.'};
    host.prepend(bar);
  }
  window.LeeListen={say,cancel,mount,setCatalog,safe,matchButtons};
  window.addEventListener('pagehide',cancel);
  document.addEventListener('play',e=>{
    if(e.target instanceof HTMLAudioElement && e.target!==active && !e.target.paused){cancel();active=e.target}
  },true);
  if(typeof ResizeObserver!=='undefined'){
    const box=document.getElementById('lessonVocab');
    if(box){
      const resize=new ResizeObserver(entries=>entries.forEach(({target})=>target.style.setProperty('--face-height',target.offsetHeight+'px')));
      function observe(){resize.disconnect();const face=box.querySelector('.studyFront');if(face)resize.observe(face)}
      new MutationObserver(observe).observe(box,{childList:true});observe();
    }
  }
})();
