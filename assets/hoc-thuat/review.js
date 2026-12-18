(async()=>{
 const host=document.getElementById('review');
 const n=Number(new URLSearchParams(location.search).get('moc'));
 const mark=Number.isInteger(n)&&n>=1&&n<=5?n:1;
 const link=b=>'hoc-theo-bai.html?cap=1&amp;bai='+b;
 const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 document.querySelector('#study-path [data-stage="'+mark+'"]')?.setAttribute('aria-current','page');
 try{
  const res=await fetch('assets/hoc-thuat/reviews.json');
  if(!res.ok)throw Error();
  const unit=(await res.json())[mark-1];
  const order=['Nghe','Từ vựng','Ngữ pháp','Đọc hiểu'];
  const questions=order.flatMap(kind=>unit.questions.filter(row=>row[0]===kind));
  function draw(){
   let html='<section class="aca-panel"><h2>Mốc '+mark+' · '+safe(unit.title)+'</h2><strong lang="ko">'+safe(unit.ko)+'</strong><p>'+safe(unit.goal)+'</p><p>'+safe(unit.hint)+'</p><nav>';
   for(let b=mark*3-2;b<=mark*3;b++)html+='<a href="'+link(b)+'">Ôn bài '+b+' ↗</a>';
   html+='</nav><p>11 câu tự chấm · 2 câu dịch và 1 đoạn viết tự đối chiếu. Có thể bỏ qua câu nghe khi thiết bị không phát được âm thanh.</p></section><form id="practice"><div class="aca-grid">';
   questions.forEach(([kind,b,prompt,options,explain,audio],i)=>{
    if(i===9)html+='</div><section class="aca-panel"><h2>Đọc đoạn văn</h2><p lang="ko">'+safe(unit.read)+'</p></section><div class="aca-grid">';
    html+='<fieldset><legend>'+ (i+1)+' · '+kind+'</legend><p><b>'+safe(prompt)+'</b></p>';
    if(audio)html+='<audio controls preload="none" aria-label="Nghe câu '+(i+1)+'" src="'+encodeURI(audio)+'"></audio>';
    const choices=[0,1,2];
    for(let j=2;j>0;j--){const k=Math.floor(Math.random()*(j+1));[choices[j],choices[k]]=[choices[k],choices[j]]}
    for(const v of choices)html+='<label><input type="radio" name="q'+i+'" value="'+v+'">'+safe(options[v])+'</label>';
    html+='<div id="feedback'+i+'"></div></fieldset>';
   });
   html+='</div><section class="aca-panel"><div class="aca-actions"><button type="submit">Chấm phần trắc nghiệm</button><button type="button" id="redo">Làm lại trắc nghiệm</button></div><div id="result" tabindex="-1" role="status"></div></section></form>';
   html+='<section class="aca-panel"><h2>Dịch sang tiếng Hàn</h2>';
   for(const i of [0,2])html+='<label>'+safe(unit.translate[i])+'<textarea lang="ko" rows="2"></textarea></label><details><summary>Đối chiếu một cách dịch</summary><p lang="ko">'+safe(unit.translate[i+1])+'</p></details>';
   html+='<h2>Viết 5–7 câu</h2><p>'+safe(unit.writing)+'</p><textarea aria-label="Đoạn viết tiếng Hàn" lang="ko" rows="6"></textarea><p>Tự kiểm tra số câu, trợ từ, đuôi câu và cách nối ý. Dùng ít nhất hai cấu trúc trong mốc. Hãy sao chép bài viết trước khi rời trang để gửi giáo viên nhận xét.</p></section>';
   host.innerHTML='<section class="lee-listen"><div><strong>Nghe cả mốc '+mark+'</strong><span>3 câu · nghỉ 3 giây giữa các câu</span></div><audio controls preload="none" aria-label="Nghe cả mốc '+mark+'" src="MRLEE_PRO_AUDIO/review/sc1-'+mark+'.mp3"></audio></section>'+html;
   for(const a of host.querySelectorAll('audio'))a.defaultPlaybackRate=a.playbackRate=.85;

   const form=document.getElementById('practice'),result=document.getElementById('result');
   function clear(){
    result.replaceChildren();
    questions.forEach((_,i)=>document.getElementById('feedback'+i).replaceChildren());
   }
   form.addEventListener('change',clear);
   form.querySelector('#redo').onclick=()=>{form.reset();clear();form.querySelector('input').focus()};
   form.onsubmit=e=>{
    e.preventDefault();
    let score=0,answered=0;
    const fields=new FormData(form);
    questions.forEach(([kind,b,prompt,options,why],i)=>{
     const v=fields.get('q'+i),right=v==='0';
     if(v!==null)answered++;
     if(right)score++;
     document.getElementById('feedback'+i).innerHTML='<div class="feedback '+(right?'':'miss')+'"><b>'+(right?'Đúng':v===null?'Chưa trả lời':'Cần xem lại')+' · '+safe(options[0])+'</b><p>'+safe(why)+'</p>'+(b?'<a href="'+link(b)+'">Xem lại bài '+b+'</a>':'')+'</div>';
    });
    result.textContent=!answered?'Bạn chưa chọn đáp án nào. Hãy xem gợi ý dưới từng câu rồi thử lại.':'Đúng '+score+' / '+answered+' câu đã làm. Bỏ qua '+(questions.length-answered)+' câu. Xem giải thích dưới từng câu.';
    if(answered === questions.length){
     window.dispatchEvent(new CustomEvent('mrlee:review',{detail:{mark,score,answered}}));
     const mistakes = questions.filter((_,i)=>fields.get('q'+i)!=='0');
     const weak = [...new Set(mistakes.map(q=>q[0]))];
     const lessons = [...new Set(mistakes.map(q=>q[1]).filter(Boolean))].sort((a,b)=>a-b);
     const advice = document.createElement('p');
     advice.textContent = weak.length ? 'Ưu tiên ôn '+weak.join(', ').toLowerCase()+'.' : 'Bạn đã trả lời đúng toàn bộ phần trắc nghiệm.';
     result.append(advice);
     const actions = document.createElement('nav');
     const add = (href,text) => {
      const a=document.createElement('a'); a.href=href; a.textContent=text; actions.append(a);
     };
     lessons.forEach(b=>add('hoc-theo-bai.html?cap=1&bai='+b,'Ôn bài '+b));
     if(score>=9) add(mark===5?'hoc-theo-bai.html?cap=2':'hoc-theo-bai.html?cap=1&bai='+(mark*3+1),mark===5?'Khám phá Sơ cấp 2':'Học tiếp bài '+(mark*3+1));
     else add('#practice','Xem lại câu sai');
     result.append(actions);
    }else result.append(' Làm đủ 11 câu để cập nhật tiến độ.');
    result.focus();
   };
  }
  draw();
 }catch{host.innerHTML='<p class="aca-panel" role="alert">Không tải được bài ôn. Hãy tải lại trang hoặc mở danh sách 15 bài.</p>'}
})();
