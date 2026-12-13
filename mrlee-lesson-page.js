/* MR LEE FULL 1–6 V5 | nội dung theo bài, không truy xuất bài tương lai.
 * Câu luyện nói, câu hỏi, phương án nhiễu chỉ được lấy từ chính bài hoặc bài đã học.
 * Những câu có sẵn từ lộ trình nên được giáo viên duyệt ngôn ngữ khi xuất bản.
 */
import { LEVELS, ROADMAP_UNITS } from './mrlee-roadmap-bank.js';
import { LEVEL_TIPS } from './mrlee-vocab-bank.js';
import { PRO_LESSONS } from './mrlee-pro-lesson-data.js'; // MRLEE_PRO_WORKBOOK_V3_20261015
import { SC_LESSONS } from './mrlee-sc-lesson-data.js?v=mrlee6-v6';
import { ADVANCED_LESSONS } from './mrlee-advanced-lesson-data.js?v=mrlee6-v6';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=s=>String(s??'').normalize('NFKC').trim().replace(/[\s,.?!。！？，]+/g,'').toLowerCase();
const p=new URLSearchParams(location.search);
const cap=Math.max(1,Math.min(6,Math.trunc(Number(p.get('cap')))||1));
const bai=Math.trunc(Number(p.get('bai')))||0;
const levelInfo=LEVELS.find(x=>x.level===cap), levelName=levelInfo?.name||`Cấp ${cap}`;
const currentPool=ROADMAP_UNITS.filter(x=>x.level===cap);
const data=[...SC_LESSONS,...ADVANCED_LESSONS].map(x=>({...x,ordinal:(x.cap-1)*15+x.bai})).sort((a,b)=>a.ordinal-b.ordinal);
const findData=(a,b)=>data.find(x=>x.cap===a&&x.bai===b);
const findRoadmap=(a,b)=>ROADMAP_UNITS.find(x=>x.level===a&&x.number===b);
function speak(ko){if(!('speechSynthesis' in window)){alert('Trình duyệt chưa hỗ trợ giọng đọc.');return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(ko);u.lang='ko-KR';u.rate=.85;u.pitch=1;speechSynthesis.speak(u);}
function grammarExamples(g){
  const t=String(g.example||'');
  if(!t)return [];
  const ix=t.indexOf('→');
  if(ix<0)return [];
  const ko=t.slice(0,ix).trim();
  let vi=t.slice(ix+1).trim();
  const extraKorean=vi.search(/[가-힣]/); if(extraKorean>=0)vi=vi.slice(0,extraKorean).trim();
  if(!/[가-힣]/.test(ko)||!vi)return [];
  return [{ko,vi}];
}
const firstSc=[
  ['안녕하세요.','Xin chào.'],['저는 학생입니다.','Tôi là học sinh.'],['저는 대학생입니다.','Tôi là sinh viên đại học.'],
  ['저는 베트남 사람입니다.','Tôi là người Việt Nam.'],['제 이름은 민수입니다.','Tên tôi là Min-su.'],
  ['선생님입니까?','Bạn là giáo viên phải không?'],['학생입니까?','Bạn là học sinh phải không?'],
  ['저는 회사원입니다.','Tôi là nhân viên công ty.'],['이 사람은 의사입니다.','Người này là bác sĩ.'],
  ['저는 한국 사람입니까?','Tôi là người Hàn Quốc phải không?']
];
const firstAdvanced={
3:[
 ['기숙사 규칙을 꼭 지켜야 해요.','Phải tuân thủ nội quy ký túc xá.'],
 ['여기에서 담배를 피우면 안 돼요.','Không được hút thuốc ở đây.'],
 ['밤에는 조용히 해야 해요.','Ban đêm phải giữ yên lặng.'],
 ['공용 주방을 깨끗이 써야 해요.','Phải sử dụng bếp chung sạch sẽ.'],
 ['문을 열어 놓으면 안 돼요.','Không được để cửa mở.'],
 ['관리자에게 먼저 물어봐야 해요.','Phải hỏi người quản lý trước.']],
4:[
 ['고객이 기다리지 않도록 안내하겠습니다.','Tôi sẽ hướng dẫn để khách không phải chờ.'],
 ['문제가 발생할 경우 바로 보고하겠습니다.','Nếu phát sinh vấn đề tôi sẽ báo ngay.'],
 ['주문 내용을 다시 확인하도록 하겠습니다.','Tôi sẽ bảo đảm kiểm tra lại nội dung đặt hàng.'],
 ['고객이 요청할 경우 설명해 드리겠습니다.','Nếu khách yêu cầu tôi sẽ giải thích.'],
 ['불만이 반복되지 않도록 노력하겠습니다.','Tôi sẽ cố gắng để khiếu nại không lặp lại.'],
 ['추가 비용이 발생할 경우 미리 알리겠습니다.','Nếu có chi phí phát sinh tôi sẽ báo trước.']],
5:[
 ['교육 기회가 확대된다는 점에서 의미가 있습니다.','Điều này có ý nghĩa ở khía cạnh mở rộng cơ hội học tập.'],
 ['학습 격차를 무시할 수는 없습니다.','Không thể bỏ qua khoảng cách học tập.'],
 ['형평성도 검토하지 않을 수 없습니다.','Không thể không xem xét tính công bằng.'],
 ['접근성을 높인다는 점에서 긍정적입니다.','Tích cực ở khía cạnh nâng cao khả năng tiếp cận.'],
 ['교육 정책의 효과를 평가해야 합니다.','Cần đánh giá hiệu quả chính sách giáo dục.'],
 ['자료를 충분히 검토할 필요가 있습니다.','Cần xem xét kỹ dữ liệu.']],
6:[
 ['연구 결과에 입각하여 결론을 내렸습니다.','Chúng tôi đưa ra kết luận dựa trên kết quả nghiên cứu.'],
 ['이 연구는 가설을 검증하는 데 목적이 있습니다.','Nghiên cứu nhằm kiểm chứng giả thuyết.'],
 ['관찰 자료에 입각하여 설명하겠습니다.','Tôi sẽ giải thích dựa trên dữ liệu quan sát.'],
 ['한계를 명확히 밝히는 데 목적이 있습니다.','Mục tiêu là làm rõ giới hạn.'],
 ['이 연구는 사례를 분석하는 데 목적이 있습니다.','Nghiên cứu nhằm phân tích các trường hợp.'],
 ['분석 결과에 입각하여 평가하겠습니다.','Tôi sẽ đánh giá dựa trên kết quả phân tích.']]
};
function lessonSentences(d){
  const unit=PRO_LESSONS[`${d.cap}-${String(d.bai).padStart(2,'0')}`];
  return (unit?.listening||[]).map(x=>({...x,sourceOrdinal:d.ordinal,sourceLabel:'Câu nghe chuyên biệt của bài'}));
}
function lessonVocabulary(d){
  const seen=new Set();
  return (d.vocab||[]).map(([ko,vi])=>[String(ko||'').trim(),String(vi||'').trim()]).filter(([ko,vi])=>{
   if(!/^[\uAC00-\uD7A3][\uAC00-\uD7A3\s·()\-/!?.,0-9]*$/.test(ko)||!vi||seen.has(ko)||vi.length>130)return false;
   seen.add(ko);return true;
  });
}
// Chỉ lấy ngân hàng bài hiện tại và bài trước. Dùng nguồn cụ thể để kiểm toán.
function buildQuestions(d, run=0){
  const vocab=lessonVocabulary(d), questions=[];
  if(!vocab.length)return questions;
  const rotation=(run*11) % vocab.length;
  const picked=[];
  for(let i=0;i<vocab.length;i++)picked.push(vocab[((run*6+i)*13)%vocab.length]);
  // Bài kiểm tra 10 câu: 4 trắc nghiệm từ vựng, 2 gõ tiếng Hàn,
  // 2 hiểu câu mẫu, 2 ngữ pháp. Mỗi lần luyện xoay bộ từ qua 68 mục.
  for(let i=0;i<6;i++){
    const item=picked[i],writing=i===2||i===5;
    const correct=writing?item[0]:item[1];
    if(writing){questions.push({type:'write',label:'Viết từ/cụm từ tiếng Hàn',prompt:item[1],correct,help:`${item[0]} — ${item[1]}`,sourceOrdinal:d.ordinal});continue;}
    const variants=vocab.map(x=>x[1]).filter((v,j,a)=>a.indexOf(v)===j&&v!==correct);
    const distract=[];
    for(let n=0;n<variants.length&&distract.length<3;n++){
      const v=variants[(rotation+i*13+n*19)%variants.length];
      if(!distract.includes(v))distract.push(v);
    }
    const opts=[correct,...distract],shift=(i+run)%opts.length;
    questions.push({type:'choice',label:'Chọn nghĩa tiếng Việt chính xác',prompt:item[0],correct,options:[...opts.slice(shift),...opts.slice(0,shift)],help:`${item[0]} — ${item[1]}`,sourceOrdinal:d.ordinal});
  }
  const bank=(d.cap>=3?(d.samples||[]):d.grammar.flatMap(grammarExamples));
  const sentences=bank.filter((x,i,a)=>x?.ko&&x?.vi&&a.findIndex(t=>t.ko===x.ko)===i);
  for(let i=0;i<2;i++){
    const sample=sentences[(run+i)%sentences.length];if(!sample)break;
    const correct=sample.vi;
    const alternatives=sentences.filter(x=>x.vi!==correct).map(x=>x.vi);
    for(const [_,vi] of vocab){if(alternatives.length>=3)break;if(vi!==correct&&!alternatives.includes(vi))alternatives.push(vi);}
    const opts=[correct,...alternatives.slice(0,3)],shift=(run+i+1)%opts.length;
    questions.push({type:'choice',label:'Hiểu nghĩa câu mẫu trong bài',prompt:sample.ko,correct,options:[...opts.slice(shift),...opts.slice(0,shift)],help:`${sample.ko} — ${sample.vi}`,sourceOrdinal:d.ordinal});
  }
  const gram=(d.grammar||[]).filter(g=>g.stage!=='Ôn bài trước');
  const pastGrammar=data.filter(x=>x.ordinal<=d.ordinal).flatMap(x=>x.grammar.map(g=>g.formula));
  for(let i=0;i<2;i++){
    const g=gram[(run+i)%gram.length];if(!g)break;
    const correct=g.formula,variants=[...new Set(pastGrammar.filter(f=>f!==correct))];
    const distract=variants.slice(-3),opts=[correct,...distract],shift=(run+i+2)%opts.length;
    questions.push({type:'choice',label:'Nhận diện ngữ pháp đang học',prompt:g.meaning,correct,options:[...opts.slice(shift),...opts.slice(0,shift)],help:`${g.formula}: ${g.usage}`,sourceOrdinal:d.ordinal});
  }
  for(let n=0;questions.length<10;n++){
    const item=vocab[(rotation+n+19)%vocab.length];
    questions.push({type:'write',label:'Ôn từ vựng theo bài',prompt:item[1],correct:item[0],help:`${item[0]} — ${item[1]}`,sourceOrdinal:d.ordinal});
  }
  return questions.slice(0,10);
}
function listLessons(){
  $('lessonTitle').textContent=`${levelName} – Danh sách 15 bài`;
  $('lessonIntro').textContent='Chọn bài học; nội dung được khóa theo bài hiện tại và bài đã học trước đó.';
  $('lessonGrid').innerHTML=currentPool.map(u=>{
    const d=findData(cap,u.number),count=d?.vocab?.length||0;
    return `<a class="mr-new-card" href="hoc-theo-bai.html?cap=${cap}&bai=${u.number}"><strong>Bài ${u.number}: ${esc(u.title)}</strong><span lang="ko">${esc(u.ko)}</span><span>${esc(d?.grammar?.map(g=>g.formula).join(' · ')||u.grammar)}</span><em>${count} từ · 10 câu luyện nói · 15 bộ bài tập →</em></a>`;
  }).join('');
}
function lessonExampleMarkup(raw){
  const value=String(raw??'');
  const at=value.indexOf('→');
  if(at<0)return /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(value)
   ?`<span class="mr-sc-example-ko" lang="ko">${esc(value)}</span>`:esc(value);
  const korean=value.slice(0,at).trim(),vietnamese=value.slice(at+1).trim();
  return `<span class="mr-sc-example-ko" lang="ko">${esc(korean)}</span> <span class="mr-sc-example-vi" lang="vi">→ ${esc(vietnamese)}</span>`;
}
const extraExamples = {
 "N+입니까?": [
  [
   "의사입니까?",
   "Bạn là bác sĩ phải không?"
  ],
  [
   "약사입니까?",
   "Bạn là dược sĩ phải không?"
  ],
  [
   "회사원입니까?",
   "Bạn là nhân viên công ty phải không?"
  ],
  [
   "은행원입니까?",
   "Bạn là nhân viên ngân hàng phải không?"
  ],
  [
   "공무원입니까?",
   "Bạn là công chức phải không?"
  ]
 ],
 "N+입니다": [
  [
   "저는 의사입니다.",
   "Tôi là bác sĩ."
  ],
  [
   "저는 약사입니다.",
   "Tôi là dược sĩ."
  ],
  [
   "저는 회사원입니다.",
   "Tôi là nhân viên công ty."
  ],
  [
   "저는 은행원입니다.",
   "Tôi là nhân viên ngân hàng."
  ],
  [
   "저는 공무원입니다.",
   "Tôi là công chức."
  ]
 ],
 "N+은/는": [
  [
   "동생은 학생입니다.",
   "Em tôi là học sinh."
  ],
  [
   "저는 의사입니다.",
   "Tôi là bác sĩ."
  ],
  [
   "형은 회사원입니다.",
   "Anh tôi là nhân viên công ty."
  ],
  [
   "누나는 약사입니다.",
   "Chị tôi là dược sĩ."
  ],
  [
   "이분은 선생님입니다.",
   "Vị này là giáo viên."
  ]
 ],
 "S은/는 N입니다": [
  [
   "어머니는 약사입니다.",
   "Mẹ tôi là dược sĩ."
  ],
  [
   "아버지는 의사입니다.",
   "Bố tôi là bác sĩ."
  ],
  [
   "제 친구는 대학생입니다.",
   "Bạn tôi là sinh viên."
  ],
  [
   "저는 은행원입니다.",
   "Tôi là nhân viên ngân hàng."
  ],
  [
   "우리 형은 공무원입니다.",
   "Anh tôi là công chức."
  ]
 ],
 "N이/가 있습니다": [
  [
   "교실에 책이 있습니다.",
   "Trong lớp có sách."
  ],
  [
   "교실에 가방이 있습니다.",
   "Trong lớp có cặp."
  ],
  [
   "교실에 시계가 있습니다.",
   "Trong lớp có đồng hồ."
  ],
  [
   "교실에 의자가 있습니다.",
   "Trong lớp có ghế."
  ],
  [
   "교실에 컴퓨터가 있습니다.",
   "Trong lớp có máy tính."
  ]
 ],
 "N에 있습니다": [
  [
   "친구가 학교에 있습니다.",
   "Bạn tôi ở trường."
  ],
  [
   "친구가 집에 있습니다.",
   "Bạn tôi ở nhà."
  ],
  [
   "친구가 도서관에 있습니다.",
   "Bạn tôi ở thư viện."
  ],
  [
   "친구가 교실에 있습니다.",
   "Bạn tôi ở lớp học."
  ],
  [
   "친구가 식당에 있습니다.",
   "Bạn tôi ở nhà ăn."
  ]
 ],
 "N이/가 없습니다": [
  [
   "지금 물이 없습니다.",
   "Bây giờ không có nước."
  ],
  [
   "지금 시간이 없습니다.",
   "Bây giờ không có thời gian."
  ],
  [
   "지금 돈이 없습니다.",
   "Bây giờ không có tiền."
  ],
  [
   "지금 우산이 없습니다.",
   "Bây giờ không có ô."
  ],
  [
   "지금 자리가 없습니다.",
   "Bây giờ không có chỗ."
  ]
 ],
 "N이/가 아닙니다": [
  [
   "저는 학생이 아닙니다.",
   "Tôi không phải là học sinh."
  ],
  [
   "저는 의사가 아닙니다.",
   "Tôi không phải là bác sĩ."
  ],
  [
   "저는 약사가 아닙니다.",
   "Tôi không phải là dược sĩ."
  ],
  [
   "저는 회사원이 아닙니다.",
   "Tôi không phải là nhân viên công ty."
  ],
  [
   "저는 선생님이 아닙니다.",
   "Tôi không phải là giáo viên."
  ]
 ],
 "ㅂ/습니까?": [
  [
   "책을 읽습니까?",
   "Bạn có đọc sách không?"
  ],
  [
   "밥을 먹습니까?",
   "Bạn có ăn cơm không?"
  ],
  [
   "음악을 듣습니까?",
   "Bạn có nghe nhạc không?"
  ],
  [
   "문을 닫습니까?",
   "Bạn có đóng cửa không?"
  ],
  [
   "사진을 찍습니까?",
   "Bạn có chụp ảnh không?"
  ]
 ],
 "을/를": [
  [
   "물을 마셔요.",
   "Tôi uống nước."
  ],
  [
   "책을 읽어요.",
   "Tôi đọc sách."
  ],
  [
   "커피를 사요.",
   "Tôi mua cà phê."
  ],
  [
   "밥을 먹어요.",
   "Tôi ăn cơm."
  ],
  [
   "친구를 만나요.",
   "Tôi gặp bạn."
  ]
 ],
 "ㅂ/습니다": [
  [
   "학교에 갑니다.",
   "Tôi đến trường."
  ],
  [
   "집에서 쉽니다.",
   "Tôi nghỉ ở nhà."
  ],
  [
   "물을 마십니다.",
   "Tôi uống nước."
  ],
  [
   "친구를 만납니다.",
   "Tôi gặp bạn."
  ],
  [
   "책을 읽습니다.",
   "Tôi đọc sách."
  ]
 ],
 "N₍địa điểm₎에서 + N₍tân ngữ₎을/를 + V": [
  [
   "도서관에서 책을 읽습니다.",
   "Tôi đọc sách ở thư viện."
  ],
  [
   "식당에서 밥을 먹습니다.",
   "Tôi ăn cơm ở nhà ăn."
  ],
  [
   "집에서 텔레비전을 봅니다.",
   "Tôi xem tivi ở nhà."
  ],
  [
   "학교에서 한국어를 배웁니다.",
   "Tôi học tiếng Hàn ở trường."
  ],
  [
   "카페에서 차를 마십니다.",
   "Tôi uống trà ở quán cà phê."
  ]
 ],
 "N+와/과": [
  [
   "친구와 같이 갑니다.",
   "Tôi đi cùng bạn."
  ],
  [
   "형과 같이 갑니다.",
   "Tôi đi cùng anh trai."
  ],
  [
   "동생과 같이 갑니다.",
   "Tôi đi cùng em."
  ],
  [
   "누나와 같이 갑니다.",
   "Tôi đi cùng chị gái."
  ],
  [
   "언니와 같이 갑니다.",
   "Tôi đi cùng chị gái."
  ]
 ],
 "N+에 (vào lúc)": [
  [
   "월요일에 만나요.",
   "Hẹn gặp thứ hai nhé."
  ],
  [
   "세 시에 만나요.",
   "Hẹn gặp lúc ba giờ nhé."
  ],
  [
   "주말에 만나요.",
   "Hẹn gặp cuối tuần nhé."
  ],
  [
   "아침에 만나요.",
   "Hẹn gặp buổi sáng nhé."
  ],
  [
   "금요일에 만나요.",
   "Hẹn gặp thứ sáu nhé."
  ]
 ],
 "A/V + -아/어요": [
  [
   "집에 가요.",
   "Tôi về nhà."
  ],
  [
   "밥을 먹어요.",
   "Tôi ăn cơm."
  ],
  [
   "물을 마셔요.",
   "Tôi uống nước."
  ],
  [
   "노래를 불러요.",
   "Tôi hát."
  ],
  [
   "친구를 만나요.",
   "Tôi gặp bạn."
  ]
 ],
 "N + -이에요/예요": [
  [
   "이건 책이에요.",
   "Đây là sách."
  ],
  [
   "이건 의자예요.",
   "Đây là ghế."
  ],
  [
   "이건 시계예요.",
   "Đây là đồng hồ."
  ],
  [
   "이건 가방이에요.",
   "Đây là cặp."
  ],
  [
   "이건 사전이에요.",
   "Đây là từ điển."
  ]
 ],
 "N + 에 가다 [오다/다니다]": [
  [
   "아침에 학교에 가요.",
   "Tôi đến trường vào buổi sáng."
  ],
  [
   "회사에 가요.",
   "Tôi đến công ty."
  ],
  [
   "시장에 가요.",
   "Tôi đi chợ."
  ],
  [
   "도서관에 가요.",
   "Tôi đến thư viện."
  ],
  [
   "공원에 가요.",
   "Tôi đến công viên."
  ]
 ],
 "안 + A/V": [
  [
   "오늘은 안 가요.",
   "Hôm nay tôi không đi."
  ],
  [
   "오늘은 안 먹어요.",
   "Hôm nay tôi không ăn."
  ],
  [
   "오늘은 안 봐요.",
   "Hôm nay tôi không xem."
  ],
  [
   "오늘은 안 사요.",
   "Hôm nay tôi không mua."
  ],
  [
   "오늘은 안 마셔요.",
   "Hôm nay tôi không uống."
  ]
 ],
 "A/V + -았/었어요": [
  [
   "어제 친구를 만났어요.",
   "Hôm qua tôi đã gặp bạn."
  ],
  [
   "어제 책을 읽었어요.",
   "Hôm qua tôi đã đọc sách."
  ],
  [
   "어제 일찍 학교에 갔어요.",
   "Hôm qua tôi đã đến trường sớm."
  ],
  [
   "어제 영화를 봤어요.",
   "Hôm qua tôi đã xem phim."
  ],
  [
   "어제 집에서 쉬었어요.",
   "Hôm qua tôi đã nghỉ ở nhà."
  ]
 ],
 "N + 하고": [
  [
   "형하고 같이 먹어요.",
   "Tôi ăn cùng anh trai."
  ],
  [
   "언니하고 같이 먹어요.",
   "Tôi ăn cùng chị gái."
  ],
  [
   "친구하고 같이 먹어요.",
   "Tôi ăn cùng bạn."
  ],
  [
   "동생하고 같이 먹어요.",
   "Tôi ăn cùng em."
  ],
  [
   "누나하고 같이 먹어요.",
   "Tôi ăn cùng chị gái."
  ]
 ],
 "V + -ㅂ/읍시다": [
  [
   "같이 갑시다.",
   "Chúng ta cùng đi nhé."
  ],
  [
   "같이 먹읍시다.",
   "Chúng ta cùng ăn nhé."
  ],
  [
   "같이 읽읍시다.",
   "Chúng ta cùng đọc nhé."
  ],
  [
   "같이 시작합시다.",
   "Chúng ta cùng bắt đầu nhé."
  ],
  [
   "같이 쉽시다.",
   "Chúng ta cùng nghỉ nhé."
  ]
 ],
 "N + 은/는 (đối chiếu)": [
  [
   "저는 차를 마셔요.",
   "Tôi thì uống trà."
  ],
  [
   "동생은 물을 마셔요.",
   "Em tôi thì uống nước."
  ],
  [
   "형은 커피를 마셔요.",
   "Anh tôi thì uống cà phê."
  ],
  [
   "언니는 우유를 마셔요.",
   "Chị tôi thì uống sữa."
  ],
  [
   "친구는 주스를 마셔요.",
   "Bạn tôi thì uống nước ép."
  ]
 ],
 "‘ㅡ’ 불규칙 (Bất quy tắc ㅡ)": [
  [
   "글씨를 써요.",
   "Tôi viết chữ."
  ],
  [
   "저는 바빠요.",
   "Tôi bận."
  ],
  [
   "아이가 예뻐요.",
   "Em bé xinh."
  ],
  [
   "배가 고파요.",
   "Tôi đói."
  ],
  [
   "불을 꺼요.",
   "Tôi tắt đèn."
  ]
 ],
 "V + -고 싶다": [
  [
   "여행하고 싶어요.",
   "Tôi muốn đi du lịch."
  ],
  [
   "쉬고 싶어요.",
   "Tôi muốn nghỉ."
  ],
  [
   "공부하고 싶어요.",
   "Tôi muốn học."
  ],
  [
   "영화를 보고 싶어요.",
   "Tôi muốn xem phim."
  ],
  [
   "친구를 만나고 싶어요.",
   "Tôi muốn gặp bạn."
  ]
 ],
 "V + -겠-": [
  [
   "제가 여행하겠습니다.",
   "Tôi sẽ đi du lịch."
  ],
  [
   "제가 쉬겠습니다.",
   "Tôi sẽ nghỉ."
  ],
  [
   "제가 공부하겠습니다.",
   "Tôi sẽ học."
  ],
  [
   "제가 영화를 보겠습니다.",
   "Tôi sẽ xem phim."
  ],
  [
   "제가 친구를 만나겠습니다.",
   "Tôi sẽ gặp bạn."
  ]
 ],
 "V/A + -지 않다": [
  [
   "오늘은 여행하지 않아요.",
   "Hôm nay tôi không đi du lịch."
  ],
  [
   "오늘은 쉬지 않아요.",
   "Hôm nay tôi không nghỉ."
  ],
  [
   "오늘은 공부하지 않아요.",
   "Hôm nay tôi không học."
  ],
  [
   "오늘은 영화를 보지 않아요.",
   "Hôm nay tôi không xem phim."
  ],
  [
   "오늘은 친구를 만나지 않아요.",
   "Hôm nay tôi không gặp bạn."
  ]
 ],
 "V + -(으)세요": [
  [
   "여기에 앉으세요.",
   "Xin mời ngồi đây."
  ],
  [
   "읽으세요.",
   "Xin mời đọc."
  ],
  [
   "들어오세요.",
   "Xin mời vào."
  ],
  [
   "기다리세요.",
   "Xin mời chờ."
  ],
  [
   "과일을 드세요.",
   "Xin mời ăn trái cây."
  ]
 ],
 "N+(으)로": [
  [
   "회사에 버스로 가요.",
   "Tôi đến công ty bằng xe buýt."
  ],
  [
   "지하철로 가요.",
   "Tôi đi bằng tàu điện ngầm."
  ],
  [
   "택시로 가요.",
   "Tôi đi bằng taxi."
  ],
  [
   "자전거로 가요.",
   "Tôi đi bằng xe đạp."
  ],
  [
   "기차로 가요.",
   "Tôi đi bằng tàu hỏa."
  ]
 ],
 "V-(으)ㄹ래요?": [
  [
   "같이 갈래요?",
   "Bạn muốn đi cùng nhau không?"
  ],
  [
   "점심을 같이 먹을래요?",
   "Bạn muốn ăn trưa cùng nhau không?"
  ],
  [
   "같이 마실래요?",
   "Bạn muốn uống cùng nhau không?"
  ],
  [
   "같이 볼래요?",
   "Bạn muốn xem cùng nhau không?"
  ],
  [
   "같이 걸을래요?",
   "Bạn muốn đi bộ cùng nhau không?"
  ]
 ],
 "N+도": [
  [
   "우리 누나도 학생이에요.",
   "Chị tôi cũng là học sinh."
  ],
  [
   "형도 학생이에요.",
   "Anh trai tôi cũng là học sinh."
  ],
  [
   "동생도 학생이에요.",
   "Em tôi cũng là học sinh."
  ],
  [
   "친구도 학생이에요.",
   "Bạn tôi cũng là học sinh."
  ],
  [
   "언니도 학생이에요.",
   "Chị tôi cũng là học sinh."
  ]
 ],
 "N + 께서": [
  [
   "선생님께서 오셨어요.",
   "Thầy giáo đã đến."
  ],
  [
   "아버지께서 오셨어요.",
   "Bố đã đến."
  ],
  [
   "어머니께서 오셨어요.",
   "Mẹ đã đến."
  ],
  [
   "할머니께서 오셨어요.",
   "Bà đã đến."
  ],
  [
   "할아버지께서 오셨어요.",
   "Ông đã đến."
  ]
 ],
 "V/A + (으)시-": [
  [
   "선생님께서 지금 일하십니다.",
   "Thầy giáo đang làm việc."
  ],
  [
   "아버지께서 지금 일하십니다.",
   "Bố đang làm việc."
  ],
  [
   "어머니께서 지금 일하십니다.",
   "Mẹ đang làm việc."
  ],
  [
   "할머니께서 지금 일하십니다.",
   "Bà đang làm việc."
  ],
  [
   "할아버지께서 지금 일하십니다.",
   "Ông đang làm việc."
  ]
 ],
 "ㄹ bất quy tắc": [
  [
   "문을 엽니다.",
   "Tôi mở cửa."
  ],
  [
   "여기서 삽니다.",
   "Tôi sống ở đây."
  ],
  [
   "케이크를 만듭니다.",
   "Tôi làm bánh kem."
  ],
  [
   "친구를 압니다.",
   "Tôi biết bạn ấy."
  ],
  [
   "매일 놉니다.",
   "Tôi chơi mỗi ngày."
  ]
 ],
 "V/A + 고": [
  [
   "방이 넓고 깨끗해요.",
   "Phòng rộng và sạch."
  ],
  [
   "방이 작고 예뻐요.",
   "Phòng nhỏ và đẹp."
  ],
  [
   "방이 크고 밝아요.",
   "Phòng lớn và sáng."
  ],
  [
   "방이 조용하고 편해요.",
   "Phòng yên tĩnh và thoải mái."
  ],
  [
   "방이 따뜻하고 좋아요.",
   "Phòng ấm và dễ chịu."
  ]
 ],
 "N + 부터 ~ N + 까지": [
  [
   "한 시부터 세 시까지 일해요.",
   "Tôi làm việc từ một giờ đến ba giờ."
  ],
  [
   "월요일부터 금요일까지 일해요.",
   "Tôi làm việc từ thứ hai đến thứ sáu."
  ],
  [
   "아침부터 저녁까지 일해요.",
   "Tôi làm việc từ sáng đến tối."
  ],
  [
   "오늘부터 내일까지 일해요.",
   "Tôi làm việc từ hôm nay đến ngày mai."
  ],
  [
   "3월부터 6월까지 일해요.",
   "Tôi làm việc từ tháng 3 đến tháng 6."
  ]
 ],
 "V-(으)ㄹ 거예요": [
  [
   "내일 쉴 거예요.",
   "Ngày mai tôi sẽ nghỉ."
  ],
  [
   "내일 책을 읽을 거예요.",
   "Ngày mai tôi sẽ đọc sách."
  ],
  [
   "내일 공부할 거예요.",
   "Ngày mai tôi sẽ học."
  ],
  [
   "내일 친구를 만날 거예요.",
   "Ngày mai tôi sẽ gặp bạn."
  ],
  [
   "내일 운동할 거예요.",
   "Ngày mai tôi sẽ tập thể dục."
  ]
 ],
 "ㅂ bất quy tắc": [
  [
   "날씨가 추워요.",
   "Trời lạnh."
  ],
  [
   "오늘은 더워요.",
   "Hôm nay nóng."
  ],
  [
   "가방이 무거워요.",
   "Cặp nặng."
  ],
  [
   "문제가 어려워요.",
   "Bài khó."
  ],
  [
   "음식이 매워요.",
   "Thức ăn cay."
  ]
 ],
 "N + 에게 / 한테 / 께": [
  [
   "친구에게 편지를 보냈어요.",
   "Tôi đã gửi thư cho bạn."
  ],
  [
   "누나한테 편지를 보냈어요.",
   "Tôi đã gửi thư cho chị gái."
  ],
  [
   "선생님께 편지를 보냈어요.",
   "Tôi đã gửi thư cho thầy giáo."
  ],
  [
   "동생에게 편지를 보냈어요.",
   "Tôi đã gửi thư cho em."
  ],
  [
   "형한테 편지를 보냈어요.",
   "Tôi đã gửi thư cho anh trai."
  ]
 ],
 "A/V + -지만": [
  [
   "바쁘지만 가고 싶어요.",
   "Tuy bận nhưng tôi vẫn muốn đi."
  ],
  [
   "피곤하지만 가고 싶어요.",
   "Tuy mệt nhưng tôi vẫn muốn đi."
  ],
  [
   "춥지만 가고 싶어요.",
   "Tuy lạnh nhưng tôi vẫn muốn đi."
  ],
  [
   "멀지만 가고 싶어요.",
   "Tuy xa nhưng tôi vẫn muốn đi."
  ],
  [
   "비싸지만 가고 싶어요.",
   "Tuy đắt nhưng tôi vẫn muốn đi."
  ]
 ],
 "V-(으)려고 하다": [
  [
   "집에서 공부하려고 해요.",
   "Tôi định học ở nhà."
  ],
  [
   "집에서 운동하려고 해요.",
   "Tôi định tập thể dục ở nhà."
  ],
  [
   "집에서 쉬려고 해요.",
   "Tôi định nghỉ ở nhà."
  ],
  [
   "집에서 요리하려고 해요.",
   "Tôi định nấu ăn ở nhà."
  ],
  [
   "집에서 청소하려고 해요.",
   "Tôi định dọn dẹp ở nhà."
  ]
 ],
 "V/A + -아/어서": [
  [
   "피곤해서 집에 있었어요.",
   "Vì mệt nên tôi đã ở nhà."
  ],
  [
   "아파서 집에 있었어요.",
   "Vì bị ốm nên tôi đã ở nhà."
  ],
  [
   "비가 와서 집에 있었어요.",
   "Vì trời mưa nên tôi đã ở nhà."
  ],
  [
   "너무 추워서 집에 있었어요.",
   "Vì trời quá lạnh nên tôi đã ở nhà."
  ],
  [
   "눈이 와서 집에 있었어요.",
   "Vì tuyết rơi nên tôi đã ở nhà."
  ]
 ],
 "V-(으)ㄹ까요?": [
  [
   "같이 갈까요?",
   "Chúng ta cùng đi nhé?"
  ],
  [
   "같이 먹을까요?",
   "Chúng ta cùng ăn nhé?"
  ],
  [
   "같이 볼까요?",
   "Chúng ta cùng xem nhé?"
  ],
  [
   "같이 걸을까요?",
   "Chúng ta cùng đi bộ nhé?"
  ],
  [
   "같이 시작할까요?",
   "Chúng ta cùng bắt đầu nhé?"
  ]
 ],
 "못 + V": [
  [
   "오늘은 못 가요.",
   "Hôm nay tôi không thể đi."
  ],
  [
   "오늘은 못 먹어요.",
   "Hôm nay tôi không thể ăn."
  ],
  [
   "오늘은 못 봐요.",
   "Hôm nay tôi không thể xem."
  ],
  [
   "오늘은 못 자요.",
   "Hôm nay tôi không thể ngủ."
  ],
  [
   "오늘은 못 만나요.",
   "Hôm nay tôi không thể gặp mặt."
  ]
 ],
 "V-(으)ㄹ 수 있다/없다": [
  [
   "수영할 수 있어요.",
   "Tôi có thể bơi."
  ],
  [
   "운전할 수 있어요.",
   "Tôi có thể lái xe."
  ],
  [
   "요리할 수 있어요.",
   "Tôi có thể nấu ăn."
  ],
  [
   "노래할 수 있어요.",
   "Tôi có thể hát."
  ],
  [
   "춤출 수 있어요.",
   "Tôi có thể nhảy."
  ]
 ],
 "V-기/는 것": [
  [
   "저는 책 읽기를 좋아해요.",
   "Tôi thích đọc sách."
  ],
  [
   "저는 걷기를 좋아해요.",
   "Tôi thích đi bộ."
  ],
  [
   "저는 요리하기를 좋아해요.",
   "Tôi thích nấu ăn."
  ],
  [
   "저는 여행하기를 좋아해요.",
   "Tôi thích du lịch."
  ],
  [
   "저는 사진 찍기를 좋아해요.",
   "Tôi thích chụp ảnh."
  ]
 ],
 "Bất quy tắc ㄷ": [
  [
   "음악을 들어요.",
   "Tôi nghe nhạc."
  ],
  [
   "길을 걸어요.",
   "Tôi đi bộ trên đường."
  ],
  [
   "길을 물어요.",
   "Tôi hỏi đường."
  ],
  [
   "노래를 들었어요.",
   "Tôi đã nghe một bài hát."
  ],
  [
   "친구와 걸었어요.",
   "Tôi đã đi bộ cùng bạn."
  ]
 ],
 "N에서 N까지": [
  [
   "집에서 학교까지 걸어요.",
   "Tôi đi bộ từ nhà đến trường."
  ],
  [
   "학교에서 도서관까지 걸어요.",
   "Tôi đi bộ từ trường đến thư viện."
  ],
  [
   "역에서 회사까지 걸어요.",
   "Tôi đi bộ từ ga đến công ty."
  ],
  [
   "공원에서 집까지 걸어요.",
   "Tôi đi bộ từ công viên về nhà."
  ],
  [
   "여기에서 시장까지 걸어요.",
   "Tôi đi bộ từ đây đến chợ."
  ]
 ],
 "V-(으)러 가다": [
  [
   "밥을 먹으러 가요.",
   "Tôi đi ăn cơm."
  ],
  [
   "책을 사러 가요.",
   "Tôi đi mua sách."
  ],
  [
   "공원에 친구를 만나러 가요.",
   "Tôi đi đến công viên để gặp bạn."
  ],
  [
   "영화를 보러 가요.",
   "Tôi đi xem phim."
  ],
  [
   "운동하러 가요.",
   "Tôi đi tập thể dục."
  ]
 ],
 "N + 의": [
  [
   "친구의 가방이에요.",
   "Đó là cặp của bạn."
  ],
  [
   "동생의 가방이에요.",
   "Đó là cặp của em."
  ],
  [
   "언니의 가방이에요.",
   "Đó là cặp của chị gái."
  ],
  [
   "형의 가방이에요.",
   "Đó là cặp của anh trai."
  ],
  [
   "선생님의 가방이에요.",
   "Đó là cặp của thầy giáo."
  ]
 ],
 "V/A + -(으)ㄹ 때": [
  [
   "공부할 때 음악을 들어요.",
   "Tôi nghe nhạc khi học."
  ],
  [
   "운동할 때 음악을 들어요.",
   "Tôi nghe nhạc khi tập thể dục."
  ],
  [
   "걸을 때 음악을 들어요.",
   "Tôi nghe nhạc khi đi bộ."
  ],
  [
   "쉴 때 음악을 들어요.",
   "Tôi nghe nhạc khi nghỉ."
  ],
  [
   "요리할 때 음악을 들어요.",
   "Tôi nghe nhạc khi nấu ăn."
  ]
 ],
 "V + -아/어 주다": [
  [
   "교실 문을 열어 주세요.",
   "Làm ơn mở cửa lớp."
  ],
  [
   "사진을 찍어 주세요.",
   "Làm ơn chụp ảnh giúp tôi."
  ],
  [
   "이름을 써 주세요.",
   "Làm ơn viết tên."
  ],
  [
   "길을 알려 주세요.",
   "Làm ơn chỉ đường cho tôi."
  ],
  [
   "잠깐 기다려 주세요.",
   "Làm ơn chờ một chút."
  ]
 ],
 "N + 만": [
  [
   "물만 마셨어요.",
   "Tôi chỉ uống nước."
  ],
  [
   "차만 마셨어요.",
   "Tôi chỉ uống trà."
  ],
  [
   "커피만 마셨어요.",
   "Tôi chỉ uống cà phê."
  ],
  [
   "우유만 마셨어요.",
   "Tôi chỉ uống sữa."
  ],
  [
   "주스만 마셨어요.",
   "Tôi chỉ uống nước ép."
  ]
 ],
 "V/A + -(으)니까": [
  [
   "추우니까 택시를 탑시다.",
   "Vì trời lạnh nên mình đi taxi nhé."
  ],
  [
   "비가 오니까 택시를 탑시다.",
   "Vì trời mưa nên mình đi taxi nhé."
  ],
  [
   "늦었으니까 택시를 탑시다.",
   "Vì đã muộn nên mình đi taxi nhé."
  ],
  [
   "피곤하니까 택시를 탑시다.",
   "Vì mệt nên mình đi taxi nhé."
  ],
  [
   "바쁘니까 택시를 탑시다.",
   "Vì bận nên mình đi taxi nhé."
  ]
 ],
 "V-지 말다": [
  [
   "여기서 뛰지 마세요.",
   "Đừng chạy ở đây."
  ],
  [
   "여기서 떠들지 마세요.",
   "Đừng làm ồn ở đây."
  ],
  [
   "여기서 사진을 찍지 마세요.",
   "Đừng chụp ảnh ở đây."
  ],
  [
   "여기서 음식을 먹지 마세요.",
   "Đừng ăn ở đây."
  ],
  [
   "여기서 전화하지 마세요.",
   "Đừng gọi điện ở đây."
  ]
 ],
 "V-아/어도 되다": [
  [
   "여기서 앉아도 돼요?",
   "Tôi có thể ngồi ở đây không?"
  ],
  [
   "여기서 기다려도 돼요?",
   "Tôi có thể chờ ở đây không?"
  ],
  [
   "여기서 쉬어도 돼요?",
   "Tôi có thể nghỉ ở đây không?"
  ],
  [
   "여기서 사진을 찍어도 돼요?",
   "Tôi có thể chụp ảnh ở đây không?"
  ],
  [
   "여기서 공부해도 돼요?",
   "Tôi có thể học ở đây không?"
  ]
 ],
 "N + 보다": [
  [
   "지금이 어제보다 더 추워요.",
   "Bây giờ lạnh hơn hôm qua."
  ],
  [
   "지금이 아침보다 더 추워요.",
   "Bây giờ lạnh hơn buổi sáng."
  ],
  [
   "지금이 지난주보다 더 추워요.",
   "Bây giờ lạnh hơn tuần trước."
  ],
  [
   "지금이 작년보다 더 추워요.",
   "Bây giờ lạnh hơn năm ngoái."
  ],
  [
   "지금이 그때보다 더 추워요.",
   "Bây giờ lạnh hơn lúc đó."
  ]
 ],
 "A + -(으)ㄴ": [
  [
   "작은 가방을 샀어요.",
   "Tôi đã mua một chiếc cặp nhỏ."
  ],
  [
   "큰 가방을 샀어요.",
   "Tôi đã mua một chiếc cặp to."
  ],
  [
   "예쁜 가방을 샀어요.",
   "Tôi đã mua một chiếc cặp đẹp."
  ],
  [
   "가벼운 가방을 샀어요.",
   "Tôi đã mua một chiếc cặp nhẹ."
  ],
  [
   "싼 가방을 샀어요.",
   "Tôi đã mua một chiếc cặp rẻ."
  ]
 ],
 "V + -는": [
  [
   "책을 읽는 사람이 제 친구예요.",
   "Người đang đọc sách là bạn tôi."
  ],
  [
   "노래하는 사람이 제 친구예요.",
   "Người đang hát là bạn tôi."
  ],
  [
   "춤추는 사람이 제 친구예요.",
   "Người đang nhảy là bạn tôi."
  ],
  [
   "공부하는 사람이 제 친구예요.",
   "Người đang học là bạn tôi."
  ],
  [
   "달리는 사람이 제 친구예요.",
   "Người đang chạy là bạn tôi."
  ]
 ],
 "V-(으)ㄴ": [
  [
   "어제 산 가방이에요.",
   "Đây là chiếc cặp tôi mua hôm qua."
  ],
  [
   "친구가 준 가방이에요.",
   "Đây là chiếc cặp bạn tôi tặng."
  ],
  [
   "제가 만든 가방이에요.",
   "Đây là chiếc cặp tôi làm."
  ],
  [
   "방금 받은 가방이에요.",
   "Đây là chiếc cặp tôi vừa nhận."
  ],
  [
   "작년에 산 가방이에요.",
   "Đây là chiếc cặp tôi mua năm ngoái."
  ]
 ],
 "N + 마다": [
  [
   "아침마다 운동해요.",
   "Tôi tập thể dục mỗi sáng."
  ],
  [
   "주말마다 아버지와 운동해요.",
   "Tôi tập thể dục cùng bố mỗi cuối tuần."
  ],
  [
   "일요일마다 운동해요.",
   "Tôi tập thể dục mỗi chủ nhật."
  ],
  [
   "저녁마다 운동해요.",
   "Tôi tập thể dục mỗi tối."
  ],
  [
   "방학마다 운동해요.",
   "Tôi tập thể dục mỗi kỳ nghỉ."
  ]
 ],
 "V/A-아/어야 하다": [
  [
   "오늘 공부해야 해요.",
   "Hôm nay tôi phải học."
  ],
  [
   "오늘 운동해야 해요.",
   "Hôm nay tôi phải tập thể dục."
  ],
  [
   "오늘 청소해야 해요.",
   "Hôm nay tôi phải dọn dẹp."
  ],
  [
   "오늘 연습해야 해요.",
   "Hôm nay tôi phải luyện tập."
  ],
  [
   "오늘 일해야 해요.",
   "Hôm nay tôi phải làm việc."
  ]
 ],
 "V-지 못하다": [
  [
   "어제 참석하지 못했어요.",
   "Hôm qua tôi đã không thể tham dự."
  ],
  [
   "어제 운동하지 못했어요.",
   "Hôm qua tôi đã không thể tập thể dục."
  ],
  [
   "어제 공부하지 못했어요.",
   "Hôm qua tôi đã không thể học."
  ],
  [
   "어제 출발하지 못했어요.",
   "Hôm qua tôi đã không thể xuất phát."
  ],
  [
   "어제 연락하지 못했어요.",
   "Hôm qua tôi đã không thể liên lạc."
  ]
 ],
 "V/A + -(으)면": [
  [
   "시간이 있으면 같이 걸어요.",
   "Nếu có thời gian thì mình cùng đi bộ nhé."
  ],
  [
   "날씨가 좋으면 같이 걸어요.",
   "Nếu trời đẹp thì mình cùng đi bộ nhé."
  ],
  [
   "일이 끝나면 같이 걸어요.",
   "Nếu xong việc thì mình cùng đi bộ nhé."
  ],
  [
   "비가 그치면 같이 걸어요.",
   "Nếu mưa tạnh thì mình cùng đi bộ nhé."
  ],
  [
   "괜찮으면 같이 걸어요.",
   "Nếu bạn thấy ổn thì mình cùng đi bộ nhé."
  ]
 ],
 "V-(으)ㄹ": [
  [
   "내일 읽을 책이에요.",
   "Đây là cuốn sách tôi sẽ đọc ngày mai."
  ],
  [
   "친구에게 줄 책이에요.",
   "Đây là cuốn sách tôi sẽ tặng bạn."
  ],
  [
   "여행할 때 볼 책이에요.",
   "Đây là cuốn sách tôi sẽ xem khi đi du lịch."
  ],
  [
   "수업에 쓸 책이에요.",
   "Đây là cuốn sách tôi sẽ dùng trong giờ học."
  ],
  [
   "동생이 살 책이에요.",
   "Đây là cuốn sách em tôi sẽ mua."
  ]
 ],
 "V/A-아/어서": [
  [
   "집에 가서 책을 읽었어요.",
   "Tôi đã về nhà rồi đọc sách."
  ],
  [
   "도서관에 가서 책을 읽었어요.",
   "Tôi đã đến thư viện rồi đọc sách."
  ],
  [
   "카페에 가서 책을 읽었어요.",
   "Tôi đã đến quán cà phê rồi đọc sách."
  ],
  [
   "의자에 앉아서 책을 읽었어요.",
   "Tôi đã ngồi xuống ghế rồi đọc sách."
  ],
  [
   "방에 들어가서 책을 읽었어요.",
   "Tôi đã vào phòng rồi đọc sách."
  ]
 ],
 "-지요?": [
  [
   "맛있지요?",
   "Ngon đúng không?"
  ],
  [
   "재미있지요?",
   "Thú vị đúng không?"
  ],
  [
   "춥지요?",
   "Lạnh đúng không?"
  ],
  [
   "좋지요?",
   "Tốt đúng không?"
  ],
  [
   "예쁘지요?",
   "Đẹp đúng không?"
  ]
 ],
 "Số thứ tự + 번째": [
  [
   "첫 번째 수업이에요.",
   "Đây là buổi học đầu tiên."
  ],
  [
   "두 번째 수업이에요.",
   "Đây là buổi học thứ hai."
  ],
  [
   "오늘은 세 번째 수업이에요.",
   "Hôm nay là buổi học thứ ba."
  ],
  [
   "네 번째 수업이에요.",
   "Đây là buổi học thứ tư."
  ],
  [
   "다섯 번째 수업이에요.",
   "Đây là buổi học thứ năm."
  ]
 ],
 "V-(으)려고": [
  [
   "친구를 만나려고 나왔어요.",
   "Tôi ra ngoài để gặp bạn."
  ],
  [
   "책을 사려고 나왔어요.",
   "Tôi ra ngoài để mua sách."
  ],
  [
   "운동하려고 나왔어요.",
   "Tôi ra ngoài để tập thể dục."
  ],
  [
   "산책하려고 나왔어요.",
   "Tôi ra ngoài để đi dạo."
  ],
  [
   "밥을 먹으려고 나왔어요.",
   "Tôi ra ngoài để ăn cơm."
  ]
 ],
 "V-기 전에": [
  [
   "자기 전에 물을 마셔요.",
   "Tôi uống nước trước khi ngủ."
  ],
  [
   "출발하기 전에 물을 마셔요.",
   "Tôi uống nước trước khi xuất phát."
  ],
  [
   "운동하기 전에 물을 마셔요.",
   "Tôi uống nước trước khi tập thể dục."
  ],
  [
   "공부하기 전에 물을 마셔요.",
   "Tôi uống nước trước khi học."
  ],
  [
   "일하기 전에 물을 마셔요.",
   "Tôi uống nước trước khi làm việc."
  ]
 ],
 "V-(으)ㄹ게요": [
  [
   "제가 연락할게요.",
   "Tôi sẽ liên lạc nhé."
  ],
  [
   "제가 전화할게요.",
   "Tôi sẽ gọi điện nhé."
  ],
  [
   "제가 예약할게요.",
   "Tôi sẽ đặt trước nhé."
  ],
  [
   "제가 준비할게요.",
   "Tôi sẽ chuẩn bị nhé."
  ],
  [
   "제가 확인할게요.",
   "Tôi sẽ kiểm tra nhé."
  ]
 ],
 "V/A-겠-": [
  [
   "이 빵은 맛있겠어요.",
   "Bánh mì này chắc ngon lắm."
  ],
  [
   "재미있겠어요.",
   "Chắc thú vị lắm."
  ],
  [
   "힘들겠어요.",
   "Chắc vất vả lắm."
  ],
  [
   "춥겠어요.",
   "Chắc lạnh lắm."
  ],
  [
   "바쁘겠어요.",
   "Chắc bận lắm."
  ]
 ],
 "V/A-네요": [
  [
   "정말 맛있네요.",
   "Thật là ngon!"
  ],
  [
   "정말 재미있네요.",
   "Thật là thú vị!"
  ],
  [
   "정말 예쁘네요.",
   "Thật là đẹp!"
  ],
  [
   "정말 크네요.",
   "Thật là to!"
  ],
  [
   "정말 좋네요.",
   "Thật là tốt!"
  ]
 ],
 "V-아/어 보다": [
  [
   "한번 입어 보세요.",
   "Hãy thử mặc xem."
  ],
  [
   "한번 먹어 보세요.",
   "Hãy thử ăn xem."
  ],
  [
   "한번 읽어 보세요.",
   "Hãy thử đọc xem."
  ],
  [
   "한번 써 보세요.",
   "Hãy thử viết xem."
  ],
  [
   "한번 만들어 보세요.",
   "Hãy thử làm xem."
  ]
 ],
 "N + (이)나": [
  [
   "커피나 차 주세요.",
   "Cho tôi cà phê hoặc trà."
  ],
  [
   "빵이나 과일 주세요.",
   "Cho tôi bánh mì hoặc trái cây."
  ],
  [
   "물이나 주스 주세요.",
   "Cho tôi nước hoặc nước ép."
  ],
  [
   "김밥이나 라면 주세요.",
   "Cho tôi cơm cuộn hoặc mì gói."
  ],
  [
   "우유나 요구르트 주세요.",
   "Cho tôi sữa hoặc sữa chua."
  ]
 ],
 "V/A + -(으)면 좋겠다": [
  [
   "내일은 날씨가 좋으면 좋겠어요.",
   "Mong ngày mai trời đẹp."
  ],
  [
   "시간이 많으면 좋겠어요.",
   "Mong có nhiều thời gian."
  ],
  [
   "같이 가면 좋겠어요.",
   "Mong được đi cùng nhau."
  ],
  [
   "시험이 쉬우면 좋겠어요.",
   "Mong đề thi dễ."
  ],
  [
   "비가 그치면 좋겠어요.",
   "Mong mưa tạnh."
  ]
 ],
 "V-기 위해서": [
  [
   "건강을 지키기 위해서 매일 운동해요.",
   "Tôi tập thể dục mỗi ngày để giữ sức khỏe."
  ],
  [
   "실력을 높이기 위해서 매일 운동해요.",
   "Tôi tập thể dục mỗi ngày để nâng cao năng lực."
  ],
  [
   "대회에 나가기 위해서 매일 운동해요.",
   "Tôi tập thể dục mỗi ngày để tham gia cuộc thi."
  ],
  [
   "살을 빼기 위해서 매일 운동해요.",
   "Tôi tập thể dục mỗi ngày để giảm cân."
  ],
  [
   "체력을 기르기 위해서 매일 운동해요.",
   "Tôi tập thể dục mỗi ngày để tăng thể lực."
  ]
 ],
 "A-아/어지다": [
  [
   "날씨가 추워졌어요.",
   "Thời tiết đã lạnh hơn."
  ],
  [
   "날씨가 더워졌어요.",
   "Thời tiết đã nóng hơn."
  ],
  [
   "이제 날씨가 따뜻해졌어요.",
   "Thời tiết giờ đã ấm hơn."
  ],
  [
   "날씨가 시원해졌어요.",
   "Thời tiết đã mát hơn."
  ],
  [
   "날씨가 좋아졌어요.",
   "Thời tiết đã đẹp hơn."
  ]
 ],
 "V/A-기 때문에": [
  [
   "비가 오기 때문에 못 가요.",
   "Tôi không thể đi vì trời mưa."
  ],
  [
   "눈이 오기 때문에 못 가요.",
   "Tôi không thể đi vì tuyết rơi."
  ],
  [
   "날씨가 춥기 때문에 못 가요.",
   "Tôi không thể đi vì trời lạnh."
  ],
  [
   "몸이 아프기 때문에 못 가요.",
   "Tôi không thể đi vì bị ốm."
  ],
  [
   "일이 많기 때문에 못 가요.",
   "Tôi không thể đi vì nhiều việc."
  ]
 ],
 "ㅡ bất quy tắc": [
  [
   "옷이 커요.",
   "Áo rộng."
  ],
  [
   "글을 써요.",
   "Tôi viết bài."
  ],
  [
   "일이 바빠요.",
   "Công việc bận rộn."
  ],
  [
   "불을 꺼요.",
   "Tôi tắt đèn."
  ],
  [
   "머리가 아파요.",
   "Tôi đau đầu."
  ]
 ],
 "V-거나": [
  [
   "주말에는 책을 읽거나 쉬어요.",
   "Cuối tuần tôi đọc sách hoặc nghỉ ngơi."
  ],
  [
   "주말에는 영화를 보거나 쉬어요.",
   "Cuối tuần tôi xem phim hoặc nghỉ ngơi."
  ],
  [
   "주말에는 음악을 듣거나 쉬어요.",
   "Cuối tuần tôi nghe nhạc hoặc nghỉ ngơi."
  ],
  [
   "주말에는 요리하거나 쉬어요.",
   "Cuối tuần tôi nấu ăn hoặc nghỉ ngơi."
  ],
  [
   "주말에는 청소하거나 쉬어요.",
   "Cuối tuần tôi dọn dẹp hoặc nghỉ ngơi."
  ]
 ],
 "V-고 있다": [
  [
   "지금 책을 읽고 있어요.",
   "Tôi đang đọc sách."
  ],
  [
   "지금 영화를 보고 있어요.",
   "Tôi đang xem phim."
  ],
  [
   "지금 음악을 듣고 있어요.",
   "Tôi đang nghe nhạc."
  ],
  [
   "지금 요리하고 있어요.",
   "Tôi đang nấu ăn."
  ],
  [
   "지금 청소하고 있어요.",
   "Tôi đang dọn dẹp."
  ]
 ],
 "V-(으)ㄴ 적이 있다/없다": [
  [
   "김치를 만든 적이 있어요.",
   "Tôi từng làm kim chi."
  ],
  [
   "혼자 여행한 적이 있어요.",
   "Tôi từng đi du lịch một mình."
  ],
  [
   "한복을 입은 적이 있어요.",
   "Tôi từng mặc hanbok."
  ],
  [
   "배를 탄 적이 있어요.",
   "Tôi từng đi tàu thủy."
  ],
  [
   "등산을 한 적이 있어요.",
   "Tôi từng đi leo núi."
  ]
 ],
 "V-(으)면서": [
  [
   "걸으면서 음악을 들어요.",
   "Tôi vừa đi bộ vừa nghe nhạc."
  ],
  [
   "운동하면서 음악을 들어요.",
   "Tôi vừa tập thể dục vừa nghe nhạc."
  ],
  [
   "공부하면서 음악을 들어요.",
   "Tôi vừa học vừa nghe nhạc."
  ],
  [
   "청소하면서 음악을 들어요.",
   "Tôi vừa dọn dẹp vừa nghe nhạc."
  ],
  [
   "요리하면서 음악을 들어요.",
   "Tôi vừa nấu ăn vừa nghe nhạc."
  ]
 ],
 "-요": [
  [
   "저요?",
   "Tôi à?"
  ],
  [
   "내일요?",
   "Ngày mai à?"
  ],
  [
   "학교에서요?",
   "Ở trường à?"
  ],
  [
   "친구하고요?",
   "Với bạn à?"
  ],
  [
   "두 시요?",
   "Hai giờ à?"
  ]
 ],
 "V-(으)면 안 되다": [
  [
   "여기서 뛰면 안 돼요.",
   "Không được chạy ở đây."
  ],
  [
   "여기서 떠들면 안 돼요.",
   "Không được làm ồn ở đây."
  ],
  [
   "여기서 주차하면 안 돼요.",
   "Không được đỗ xe ở đây."
  ],
  [
   "여기서 흡연하면 안 돼요.",
   "Không được hút thuốc ở đây."
  ],
  [
   "여기서 촬영하면 안 돼요.",
   "Không được quay phim ở đây."
  ]
 ],
 "N+(이)나": [
  [
   "물이나 마실까요?",
   "Mình uống chút nước nhé?"
  ],
  [
   "차나 마실까요?",
   "Mình uống chút trà nhé?"
  ],
  [
   "커피나 마실까요?",
   "Mình uống chút cà phê nhé?"
  ],
  [
   "주스나 마실까요?",
   "Mình uống chút nước ép nhé?"
  ],
  [
   "우유나 마실까요?",
   "Mình uống chút sữa nhé?"
  ]
 ],
 "V/A+-(으)ㄹ 것 같다": [
  [
   "내일 비가 올 것 같아요.",
   "Có lẽ ngày mai trời mưa."
  ],
  [
   "내일 눈이 올 것 같아요.",
   "Có lẽ ngày mai tuyết rơi."
  ],
  [
   "내일 날씨가 좋을 것 같아요.",
   "Có lẽ ngày mai trời đẹp."
  ],
  [
   "내일 바쁠 것 같아요.",
   "Có lẽ ngày mai sẽ bận."
  ],
  [
   "내일 추울 것 같아요.",
   "Có lẽ ngày mai trời lạnh."
  ]
 ],
 "ㅅ bất quy tắc": [
  [
   "집을 지어요.",
   "Tôi xây nhà."
  ],
  [
   "감기가 나았어요.",
   "Tôi đã khỏi cảm."
  ],
  [
   "잘 저어요.",
   "Tôi khuấy đều."
  ],
  [
   "이름을 지었어요.",
   "Tôi đã đặt tên."
  ],
  [
   "물을 부어요.",
   "Tôi rót nước."
  ]
 ],
 "V-(으)ㄴ 지": [
  [
   "이사한 지 한 달 됐어요.",
   "Đã một tháng kể từ khi tôi chuyển nhà."
  ],
  [
   "졸업한 지 한 달 됐어요.",
   "Đã một tháng kể từ khi tôi tốt nghiệp."
  ],
  [
   "취직한 지 한 달 됐어요.",
   "Đã một tháng kể từ khi tôi có việc làm."
  ],
  [
   "결혼한 지 한 달 됐어요.",
   "Đã một tháng kể từ khi tôi kết hôn."
  ],
  [
   "운동을 시작한 지 한 달 됐어요.",
   "Đã một tháng kể từ khi tôi bắt đầu tập thể dục."
  ]
 ],
 "V-기로 하다": [
  [
   "같이 만나기로 했어요.",
   "Chúng tôi đã hẹn cùng gặp mặt."
  ],
  [
   "같이 공부하기로 했어요.",
   "Chúng tôi đã hẹn cùng học."
  ],
  [
   "같이 운동하기로 했어요.",
   "Chúng tôi đã hẹn cùng tập thể dục."
  ],
  [
   "같이 여행하기로 했어요.",
   "Chúng tôi đã hẹn cùng đi du lịch."
  ],
  [
   "같이 산책하기로 했어요.",
   "Chúng tôi đã hẹn cùng đi dạo."
  ]
 ],
 "V-(으)ㄴ 후에": [
  [
   "식사한 후에 쉬었어요.",
   "Tôi đã nghỉ sau khi ăn."
  ],
  [
   "운동한 후에 쉬었어요.",
   "Tôi đã nghỉ sau khi tập thể dục."
  ],
  [
   "청소한 후에 쉬었어요.",
   "Tôi đã nghỉ sau khi dọn dẹp."
  ],
  [
   "공부한 후에 쉬었어요.",
   "Tôi đã nghỉ sau khi học."
  ],
  [
   "퇴근한 후에 쉬었어요.",
   "Tôi đã nghỉ sau khi tan làm."
  ]
 ],
 "N+에게서 / 한테서": [
  [
   "어제 친구에게서 선물을 받았어요.",
   "Tôi đã nhận quà từ bạn hôm qua."
  ],
  [
   "동생한테서 선물을 받았어요.",
   "Tôi đã nhận quà từ em."
  ],
  [
   "형에게서 선물을 받았어요.",
   "Tôi đã nhận quà từ anh trai."
  ],
  [
   "누나한테서 선물을 받았어요.",
   "Tôi đã nhận quà từ chị gái."
  ],
  [
   "언니에게서 선물을 받았어요.",
   "Tôi đã nhận quà từ chị gái."
  ]
 ],
 "V/A-(으)ㄴ/는데": [
  [
   "날씨가 좋은데 같이 나갈까요?",
   "Trời đẹp, mình cùng ra ngoài nhé?"
  ],
  [
   "시간이 있는데 같이 나갈까요?",
   "Đang có thời gian, mình cùng ra ngoài nhé?"
  ],
  [
   "비가 그쳤는데 같이 나갈까요?",
   "Mưa đã tạnh, mình cùng ra ngoài nhé?"
  ],
  [
   "수업이 끝났는데 같이 나갈까요?",
   "Đã tan học, mình cùng ra ngoài nhé?"
  ],
  [
   "오늘은 쉬는데 같이 나갈까요?",
   "Hôm nay được nghỉ, mình cùng ra ngoài nhé?"
  ]
 ],
 "르 bất quy tắc": [
  [
   "노래를 불러요.",
   "Tôi hát."
  ],
  [
   "길을 몰라요.",
   "Tôi không biết đường."
  ],
  [
   "색이 달라요.",
   "Màu sắc khác nhau."
  ],
  [
   "옷을 골라요.",
   "Tôi chọn quần áo."
  ],
  [
   "버스가 빨라요.",
   "Xe buýt chạy nhanh."
  ]
 ],
 "-아/어야 하다": [
  [
   "미리 신청해야 해요.",
   "Phải đăng ký trước."
  ],
  [
   "미리 예약해야 해요.",
   "Phải đặt chỗ trước."
  ],
  [
   "미리 등록해야 해요.",
   "Phải ghi danh trước."
  ],
  [
   "미리 결제해야 해요.",
   "Phải thanh toán trước."
  ],
  [
   "미리 확인해야 해요.",
   "Phải kiểm tra trước."
  ]
 ],
 "-(으)면 안 되다": [
  [
   "지금 취소하면 안 돼요.",
   "Bây giờ không được hủy."
  ],
  [
   "지금 변경하면 안 돼요.",
   "Bây giờ không được thay đổi."
  ],
  [
   "지금 삭제하면 안 돼요.",
   "Bây giờ không được xóa."
  ],
  [
   "지금 제출하면 안 돼요.",
   "Bây giờ không được nộp."
  ],
  [
   "지금 공개하면 안 돼요.",
   "Bây giờ không được công khai."
  ]
 ],
 "-(으)면 되다": [
  [
   "여기서 취소하면 돼요.",
   "Chỉ cần hủy tại đây."
  ],
  [
   "여기서 변경하면 돼요.",
   "Chỉ cần thay đổi tại đây."
  ],
  [
   "여기서 삭제하면 돼요.",
   "Chỉ cần xóa tại đây."
  ],
  [
   "여기서 제출하면 돼요.",
   "Chỉ cần nộp tại đây."
  ],
  [
   "여기서 공개하면 돼요.",
   "Chỉ cần công khai tại đây."
  ]
 ],
 "-(으)ㄹ 수 있다": [
  [
   "온라인으로 취소할 수 있어요.",
   "Có thể hủy trực tuyến."
  ],
  [
   "온라인으로 변경할 수 있어요.",
   "Có thể thay đổi trực tuyến."
  ],
  [
   "온라인으로 삭제할 수 있어요.",
   "Có thể xóa trực tuyến."
  ],
  [
   "온라인으로 제출할 수 있어요.",
   "Có thể nộp trực tuyến."
  ],
  [
   "온라인으로 공개할 수 있어요.",
   "Có thể công khai trực tuyến."
  ]
 ],
 "-기 때문에": [
  [
   "시간이 없기 때문에 참석하기 어려워요.",
   "Tôi khó tham dự vì không có thời gian."
  ],
  [
   "비용이 크기 때문에 참석하기 어려워요.",
   "Tôi khó tham dự vì chi phí cao."
  ],
  [
   "자리가 없기 때문에 참석하기 어려워요.",
   "Tôi khó tham dự vì hết chỗ."
  ],
  [
   "일정이 겹치기 때문에 참석하기 어려워요.",
   "Tôi khó tham dự vì trùng lịch."
  ],
  [
   "거리가 멀기 때문에 참석하기 어려워요.",
   "Tôi khó tham dự vì đường xa."
  ]
 ],
 "-(으)ㄹ게요": [
  [
   "제가 먼저 알아볼게요.",
   "Tôi sẽ tìm hiểu trước nhé."
  ],
  [
   "제가 먼저 확인할게요.",
   "Tôi sẽ kiểm tra trước nhé."
  ],
  [
   "제가 먼저 문의할게요.",
   "Tôi sẽ hỏi thông tin trước nhé."
  ],
  [
   "제가 먼저 신청할게요.",
   "Tôi sẽ đăng ký trước nhé."
  ],
  [
   "제가 먼저 연락할게요.",
   "Tôi sẽ liên lạc trước nhé."
  ]
 ],
 "-은/는 것 같다": [
  [
   "밖에 비가 오는 것 같아요.",
   "Hình như bên ngoài đang mưa."
  ],
  [
   "밖에 눈이 내리는 것 같아요.",
   "Hình như bên ngoài tuyết đang rơi."
  ],
  [
   "밖에 바람이 부는 것 같아요.",
   "Hình như bên ngoài có gió."
  ],
  [
   "밖에 날씨가 좋은 것 같아요.",
   "Hình như bên ngoài trời đẹp."
  ],
  [
   "밖에 사람이 많은 것 같아요.",
   "Hình như bên ngoài đông người."
  ]
 ],
 "-아/어 보다": [
  [
   "직접 검색해 보세요.",
   "Bạn hãy thử tự tra cứu."
  ],
  [
   "직접 신청해 보세요.",
   "Bạn hãy thử tự đăng ký."
  ],
  [
   "직접 문의해 보세요.",
   "Bạn hãy thử tự hỏi thông tin."
  ],
  [
   "직접 예약해 보세요.",
   "Bạn hãy thử tự đặt chỗ."
  ],
  [
   "직접 확인해 보세요.",
   "Bạn hãy thử tự kiểm tra."
  ]
 ],
 "-아/어야겠다": [
  [
   "미리 검색해야겠어요.",
   "Chắc tôi phải tra cứu trước thôi."
  ],
  [
   "미리 신청해야겠어요.",
   "Chắc tôi phải đăng ký trước thôi."
  ],
  [
   "미리 문의해야겠어요.",
   "Chắc tôi phải hỏi thông tin trước thôi."
  ],
  [
   "미리 예약해야겠어요.",
   "Chắc tôi phải đặt chỗ trước thôi."
  ],
  [
   "미리 확인해야겠어요.",
   "Chắc tôi phải kiểm tra trước thôi."
  ]
 ],
 "-(으)려고 하다": [
  [
   "내년에 이사하려고 해요.",
   "Năm sau tôi định chuyển nhà."
  ],
  [
   "내년에 취직하려고 해요.",
   "Năm sau tôi định đi làm."
  ],
  [
   "내년에 여행하려고 해요.",
   "Năm sau tôi định đi du lịch."
  ],
  [
   "내년에 유학하려고 해요.",
   "Năm sau tôi định đi du học."
  ],
  [
   "내년에 결혼하려고 해요.",
   "Năm sau tôi định kết hôn."
  ]
 ],
 "-는 동안": [
  [
   "이동하는 동안 뉴스를 들었어요.",
   "Tôi đã nghe tin tức trong khi di chuyển."
  ],
  [
   "대기하는 동안 뉴스를 들었어요.",
   "Tôi đã nghe tin tức trong khi chờ đợi."
  ],
  [
   "운동하는 동안 뉴스를 들었어요.",
   "Tôi đã nghe tin tức trong khi tập thể dục."
  ],
  [
   "청소하는 동안 뉴스를 들었어요.",
   "Tôi đã nghe tin tức trong khi dọn dẹp."
  ],
  [
   "요리하는 동안 뉴스를 들었어요.",
   "Tôi đã nghe tin tức trong khi nấu ăn."
  ]
 ],
 "-(으)ㄴ/는지 알다": [
  [
   "언제 시작하는지 알아요?",
   "Bạn biết khi nào bắt đầu không?"
  ],
  [
   "언제 출발하는지 알아요?",
   "Bạn biết khi nào khởi hành không?"
  ],
  [
   "언제 도착하는지 알아요?",
   "Bạn biết khi nào đến không?"
  ],
  [
   "언제 끝나는지 알아요?",
   "Bạn biết khi nào kết thúc không?"
  ],
  [
   "언제 문을 여는지 알아요?",
   "Bạn biết khi nào mở cửa không?"
  ]
 ],
 "-(으)ㄹ 때": [
  [
   "신청할 때 알려 주세요.",
   "Hãy báo cho tôi khi đăng ký."
  ],
  [
   "등록할 때 알려 주세요.",
   "Hãy báo cho tôi khi ghi danh."
  ],
  [
   "예약할 때 알려 주세요.",
   "Hãy báo cho tôi khi đặt chỗ."
  ],
  [
   "결제할 때 알려 주세요.",
   "Hãy báo cho tôi khi thanh toán."
  ],
  [
   "주문할 때 알려 주세요.",
   "Hãy báo cho tôi khi đặt hàng."
  ]
 ],
 "-아/어 주다": [
  [
   "다시 설명해 주시겠어요?",
   "Bạn có thể giải thích lại giúp tôi không?"
  ],
  [
   "다시 번역해 주시겠어요?",
   "Bạn có thể dịch lại giúp tôi không?"
  ],
  [
   "다시 안내해 주시겠어요?",
   "Bạn có thể hướng dẫn lại giúp tôi không?"
  ],
  [
   "다시 확인해 주시겠어요?",
   "Bạn có thể kiểm tra lại giúp tôi không?"
  ],
  [
   "다시 정리해 주시겠어요?",
   "Bạn có thể sắp xếp lại giúp tôi không?"
  ]
 ],
 "-아/어 드리다": [
  [
   "제가 설명해 드릴게요.",
   "Để tôi giải thích giúp anh chị."
  ],
  [
   "제가 번역해 드릴게요.",
   "Để tôi dịch giúp anh chị."
  ],
  [
   "제가 안내해 드릴게요.",
   "Để tôi hướng dẫn giúp anh chị."
  ],
  [
   "제가 확인해 드릴게요.",
   "Để tôi kiểm tra giúp anh chị."
  ],
  [
   "제가 정리해 드릴게요.",
   "Để tôi sắp xếp giúp anh chị."
  ]
 ],
 "-느라고": [
  [
   "일하느라고 전화를 못 받았어요.",
   "Vì mải làm việc nên tôi đã không nghe máy được."
  ],
  [
   "운전하느라고 전화를 못 받았어요.",
   "Vì mải lái xe nên tôi đã không nghe máy được."
  ],
  [
   "회의하느라고 전화를 못 받았어요.",
   "Vì mải họp nên tôi đã không nghe máy được."
  ],
  [
   "청소하느라고 전화를 못 받았어요.",
   "Vì mải dọn dẹp nên tôi đã không nghe máy được."
  ],
  [
   "발표하느라고 전화를 못 받았어요.",
   "Vì mải thuyết trình nên tôi đã không nghe máy được."
  ]
 ],
 "-는 바람에": [
  [
   "차가 막히는 바람에 늦었어요.",
   "Tôi đến muộn vì tắc đường."
  ],
  [
   "비가 오는 바람에 늦었어요.",
   "Tôi đến muộn vì trời mưa."
  ],
  [
   "버스를 놓치는 바람에 늦었어요.",
   "Tôi đến muộn vì lỡ xe buýt."
  ],
  [
   "늦잠을 자는 바람에 늦었어요.",
   "Tôi đến muộn vì ngủ quên."
  ],
  [
   "길을 잃어버리는 바람에 늦었어요.",
   "Tôi đến muộn vì lạc đường."
  ]
 ],
 "-(으)ㄹ지도 모르다": [
  [
   "내일 늦을지도 몰라요.",
   "Ngày mai có thể đến muộn."
  ],
  [
   "내일 비가 올지도 몰라요.",
   "Ngày mai có thể trời mưa."
  ],
  [
   "내일 눈이 올지도 몰라요.",
   "Ngày mai có thể tuyết rơi."
  ],
  [
   "내일 길이 막힐지도 몰라요.",
   "Ngày mai có thể tắc đường."
  ],
  [
   "내일 일정이 바뀔지도 몰라요.",
   "Ngày mai có thể lịch thay đổi."
  ]
 ],
 "-았/었는데": [
  [
   "어제 전화했는데 답이 없어요.",
   "Hôm qua tôi đã gọi điện nhưng chưa có hồi âm."
  ],
  [
   "어제 문의했는데 답이 없어요.",
   "Hôm qua tôi đã hỏi thông tin nhưng chưa có hồi âm."
  ],
  [
   "어제 메일을 보냈는데 답이 없어요.",
   "Hôm qua tôi đã gửi email nhưng chưa có hồi âm."
  ],
  [
   "어제 문자를 보냈는데 답이 없어요.",
   "Hôm qua tôi đã gửi tin nhắn nhưng chưa có hồi âm."
  ],
  [
   "어제 질문했는데 답이 없어요.",
   "Hôm qua tôi đã đặt câu hỏi nhưng chưa có hồi âm."
  ]
 ],
 "-아/어도 되다": [
  [
   "지금 취소해도 될까요?",
   "Bây giờ tôi hủy có được không?"
  ],
  [
   "지금 변경해도 될까요?",
   "Bây giờ tôi thay đổi có được không?"
  ],
  [
   "지금 제출해도 될까요?",
   "Bây giờ tôi nộp có được không?"
  ],
  [
   "지금 결제해도 될까요?",
   "Bây giờ tôi thanh toán có được không?"
  ],
  [
   "지금 등록해도 될까요?",
   "Bây giờ tôi đăng ký có được không?"
  ]
 ],
 "-(으)ㄹ 수밖에 없다": [
  [
   "결국 기다릴 수밖에 없었어요.",
   "Cuối cùng tôi đành chờ đợi."
  ],
  [
   "결국 포기할 수밖에 없었어요.",
   "Cuối cùng tôi đành từ bỏ."
  ],
  [
   "결국 취소할 수밖에 없었어요.",
   "Cuối cùng tôi đành hủy."
  ],
  [
   "결국 돌아갈 수밖에 없었어요.",
   "Cuối cùng tôi đành quay về."
  ],
  [
   "결국 연기할 수밖에 없었어요.",
   "Cuối cùng tôi đành hoãn lại."
  ]
 ],
 "-(으)ㄹ까 하다": [
  [
   "내년에 여행할까 해요.",
   "Tôi đang tính năm sau sẽ đi du lịch."
  ],
  [
   "내년에 이사할까 해요.",
   "Tôi đang tính năm sau sẽ chuyển nhà."
  ],
  [
   "내년에 복학할까 해요.",
   "Tôi đang tính năm sau sẽ đi học lại."
  ],
  [
   "내년에 귀국할까 해요.",
   "Tôi đang tính năm sau sẽ về nước."
  ],
  [
   "내년에 창업할까 해요.",
   "Tôi đang tính năm sau sẽ khởi nghiệp."
  ]
 ],
 "-기는 하지만": [
  [
   "조금 비싸기는 하지만 마음에 들어요.",
   "Tuy hơi đắt nhưng tôi vẫn thích."
  ],
  [
   "조금 멀기는 하지만 마음에 들어요.",
   "Tuy hơi xa nhưng tôi vẫn thích."
  ],
  [
   "조금 불편하기는 하지만 마음에 들어요.",
   "Tuy hơi bất tiện nhưng tôi vẫn thích."
  ],
  [
   "조금 좁기는 하지만 마음에 들어요.",
   "Tuy hơi chật nhưng tôi vẫn thích."
  ],
  [
   "조금 시끄럽기는 하지만 마음에 들어요.",
   "Tuy hơi ồn nhưng tôi vẫn thích."
  ]
 ],
 "-아/어도": [
  [
   "바빠도 꼭 갈게요.",
   "Dù bận tôi cũng nhất định sẽ đi."
  ],
  [
   "피곤해도 꼭 갈게요.",
   "Dù mệt tôi cũng nhất định sẽ đi."
  ],
  [
   "늦어도 꼭 갈게요.",
   "Dù muộn tôi cũng nhất định sẽ đi."
  ],
  [
   "비가 와도 꼭 갈게요.",
   "Dù trời mưa tôi cũng nhất định sẽ đi."
  ],
  [
   "눈이 내려도 꼭 갈게요.",
   "Dù tuyết rơi tôi cũng nhất định sẽ đi."
  ]
 ],
 "-(으)ㄴ 적이 있다": [
  [
   "여기서 통역한 적이 있어요.",
   "Tôi từng phiên dịch ở đây."
  ],
  [
   "여기서 발표한 적이 있어요.",
   "Tôi từng thuyết trình ở đây."
  ],
  [
   "여기서 봉사한 적이 있어요.",
   "Tôi từng làm tình nguyện ở đây."
  ],
  [
   "여기서 근무한 적이 있어요.",
   "Tôi từng làm việc ở đây."
  ],
  [
   "여기서 공연한 적이 있어요.",
   "Tôi từng biểu diễn ở đây."
  ]
 ],
 "-더라고요": [
  [
   "생각보다 편하더라고요.",
   "Tôi thấy nơi này tiện nghi hơn tôi tưởng."
  ],
  [
   "생각보다 저렴하더라고요.",
   "Tôi thấy nơi này rẻ hơn tôi tưởng."
  ],
  [
   "생각보다 깨끗하더라고요.",
   "Tôi thấy nơi này sạch hơn tôi tưởng."
  ],
  [
   "생각보다 조용하더라고요.",
   "Tôi thấy nơi này yên tĩnh hơn tôi tưởng."
  ],
  [
   "생각보다 넓더라고요.",
   "Tôi thấy nơi này rộng hơn tôi tưởng."
  ]
 ],
 "-고 나서": [
  [
   "졸업하고 나서 여행을 갔어요.",
   "Tôi đã đi du lịch sau khi tốt nghiệp."
  ],
  [
   "퇴직하고 나서 여행을 갔어요.",
   "Tôi đã đi du lịch sau khi nghỉ việc."
  ],
  [
   "귀국하고 나서 여행을 갔어요.",
   "Tôi đã đi du lịch sau khi về nước."
  ],
  [
   "이사하고 나서 여행을 갔어요.",
   "Tôi đã đi du lịch sau khi chuyển nhà."
  ],
  [
   "전역하고 나서 여행을 갔어요.",
   "Tôi đã đi du lịch sau khi xuất ngũ."
  ]
 ],
 "-(으)ㄹ 계획이다": [
  [
   "다음 달에 출발할 계획이에요.",
   "Tôi dự định khởi hành vào tháng sau."
  ],
  [
   "다음 달에 이사할 계획이에요.",
   "Tôi dự định chuyển nhà vào tháng sau."
  ],
  [
   "다음 달에 개업할 계획이에요.",
   "Tôi dự định khai trương vào tháng sau."
  ],
  [
   "다음 달에 귀국할 계획이에요.",
   "Tôi dự định về nước vào tháng sau."
  ],
  [
   "다음 달에 복학할 계획이에요.",
   "Tôi dự định đi học lại vào tháng sau."
  ]
 ],
 "-도록 하다": [
  [
   "바로 확인하도록 하겠습니다.",
   "Tôi sẽ kiểm tra ngay."
  ],
  [
   "바로 수정하도록 하겠습니다.",
   "Tôi sẽ chỉnh sửa ngay."
  ],
  [
   "바로 조사하도록 하겠습니다.",
   "Tôi sẽ điều tra ngay."
  ],
  [
   "바로 보고하도록 하겠습니다.",
   "Tôi sẽ báo cáo ngay."
  ],
  [
   "바로 처리하도록 하겠습니다.",
   "Tôi sẽ xử lý ngay."
  ]
 ],
 "-기로 하다": [
  [
   "내일까지 확인하기로 했어요.",
   "Tôi đã quyết định kiểm tra chậm nhất vào ngày mai."
  ],
  [
   "내일까지 수정하기로 했어요.",
   "Tôi đã quyết định chỉnh sửa chậm nhất vào ngày mai."
  ],
  [
   "내일까지 조사하기로 했어요.",
   "Tôi đã quyết định điều tra chậm nhất vào ngày mai."
  ],
  [
   "내일까지 보고하기로 했어요.",
   "Tôi đã quyết định báo cáo chậm nhất vào ngày mai."
  ],
  [
   "내일까지 처리하기로 했어요.",
   "Tôi đã quyết định xử lý chậm nhất vào ngày mai."
  ]
 ],
 "-보다": [
  [
   "어제보다 손님이 많아요.",
   "Khách đông hơn hôm qua."
  ],
  [
   "지난주보다 손님이 많아요.",
   "Khách đông hơn tuần trước."
  ],
  [
   "지난달보다 손님이 많아요.",
   "Khách đông hơn tháng trước."
  ],
  [
   "작년보다 손님이 많아요.",
   "Khách đông hơn năm ngoái."
  ],
  [
   "예상보다 손님이 많아요.",
   "Khách đông hơn dự kiến."
  ]
 ],
 "-(으)ㄴ/는 편이다": [
  [
   "저는 조용한 편이에요.",
   "Tôi thuộc kiểu người ít nói."
  ],
  [
   "저는 활발한 편이에요.",
   "Tôi thuộc kiểu người năng động."
  ],
  [
   "저는 말이 많은 편이에요.",
   "Tôi thuộc kiểu người nói nhiều."
  ],
  [
   "저는 잘 웃는 편이에요.",
   "Tôi thuộc kiểu người hay cười."
  ],
  [
   "저는 낯을 가리는 편이에요.",
   "Tôi thuộc kiểu người ngại người lạ."
  ]
 ],
 "-(으)ㄹ 만하다": [
  [
   "충분히 볼 만한 곳이에요.",
   "Đây là nơi rất đáng xem."
  ],
  [
   "충분히 추천할 만한 곳이에요.",
   "Đây là nơi rất đáng giới thiệu."
  ],
  [
   "충분히 다시 찾을 만한 곳이에요.",
   "Đây là nơi rất đáng quay lại."
  ],
  [
   "충분히 구경할 만한 곳이에요.",
   "Đây là nơi rất đáng tham quan."
  ],
  [
   "충분히 방문할 만한 곳이에요.",
   "Đây là nơi rất đáng ghé thăm."
  ]
 ],
 "-게 되다": [
  [
   "여기서 일하게 됐어요.",
   "Tôi có dịp làm việc ở đây."
  ],
  [
   "여기서 생활하게 됐어요.",
   "Tôi có dịp sinh sống ở đây."
  ],
  [
   "여기서 공부하게 됐어요.",
   "Tôi có dịp học tập ở đây."
  ],
  [
   "여기서 지내게 됐어요.",
   "Tôi có dịp sống ở đây."
  ],
  [
   "여기서 근무하게 됐어요.",
   "Tôi có dịp công tác ở đây."
  ]
 ],
 "-아/어지다": [
  [
   "분위기가 밝아졌어요.",
   "Bầu không khí đã tươi sáng hơn."
  ],
  [
   "분위기가 따뜻해졌어요.",
   "Bầu không khí đã ấm áp hơn."
  ],
  [
   "분위기가 부드러워졌어요.",
   "Bầu không khí đã nhẹ nhàng hơn."
  ],
  [
   "분위기가 편안해졌어요.",
   "Bầu không khí đã thoải mái hơn."
  ],
  [
   "분위기가 좋아졌어요.",
   "Bầu không khí đã tốt hơn."
  ]
 ],
 "-아/어 가다": [
  [
   "상황이 좋아져 가고 있어요.",
   "Tình hình đang dần tốt lên."
  ],
  [
   "일이 마무리되어 가고 있어요.",
   "Công việc đang dần hoàn tất."
  ],
  [
   "계절이 바뀌어 가고 있어요.",
   "Mùa đang dần thay đổi."
  ],
  [
   "건강이 나아져 가고 있어요.",
   "Sức khỏe đang dần hồi phục."
  ],
  [
   "세상이 달라져 가고 있어요.",
   "Thế giới đang dần đổi thay."
  ]
 ],
 "-(으)면 좋겠다": [
  [
   "앞으로 함께 일하면 좋겠어요.",
   "Mong rằng sau này chúng ta sẽ cùng làm việc."
  ],
  [
   "앞으로 다시 만나면 좋겠어요.",
   "Mong rằng sau này chúng ta sẽ gặp lại."
  ],
  [
   "앞으로 자주 연락하면 좋겠어요.",
   "Mong rằng sau này chúng ta sẽ thường xuyên liên lạc."
  ],
  [
   "앞으로 같이 공부하면 좋겠어요.",
   "Mong rằng sau này chúng ta sẽ học cùng nhau."
  ],
  [
   "앞으로 서로 도우면 좋겠어요.",
   "Mong rằng sau này chúng ta sẽ giúp đỡ nhau."
  ]
 ],
 "-는 게 어때요": [
  [
   "오늘은 쉬는 게 어때요?",
   "Hôm nay mình nghỉ thì sao?"
  ],
  [
   "오늘은 산책하는 게 어때요?",
   "Hôm nay mình đi dạo thì sao?"
  ],
  [
   "오늘은 운동하는 게 어때요?",
   "Hôm nay mình tập thể dục thì sao?"
  ],
  [
   "오늘은 여행하는 게 어때요?",
   "Hôm nay mình đi du lịch thì sao?"
  ],
  [
   "오늘은 외식하는 게 어때요?",
   "Hôm nay mình đi ăn ngoài thì sao?"
  ]
 ],
 "-(으)ㄹ 테니까": [
  [
   "제가 준비할 테니까 걱정하지 마세요.",
   "Tôi sẽ chuẩn bị nên bạn đừng lo."
  ],
  [
   "제가 예약할 테니까 걱정하지 마세요.",
   "Tôi sẽ đặt chỗ nên bạn đừng lo."
  ],
  [
   "제가 확인할 테니까 걱정하지 마세요.",
   "Tôi sẽ kiểm tra nên bạn đừng lo."
  ],
  [
   "제가 알아볼 테니까 걱정하지 마세요.",
   "Tôi sẽ tìm hiểu nên bạn đừng lo."
  ],
  [
   "제가 처리할 테니까 걱정하지 마세요.",
   "Tôi sẽ xử lý nên bạn đừng lo."
  ]
 ],
 "-다고 하다": [
  [
   "친구가 요즘 많이 바쁘다고 했어요.",
   "Bạn tôi nói dạo này rất bận."
  ],
  [
   "친구가 요즘 많이 춥다고 했어요.",
   "Bạn tôi nói dạo này rất lạnh."
  ],
  [
   "친구가 요즘 많이 덥다고 했어요.",
   "Bạn tôi nói dạo này rất nóng."
  ],
  [
   "친구가 요즘 많이 힘들다고 했어요.",
   "Bạn tôi nói dạo này rất vất vả."
  ],
  [
   "친구가 요즘 많이 어렵다고 했어요.",
   "Bạn tôi nói dạo này rất khó."
  ]
 ],
 "-에 따르면": [
  [
   "보도에 따르면 수요가 늘었다.",
   "Theo tin tức, nhu cầu đã tăng."
  ],
  [
   "통계에 따르면 수요가 늘었다.",
   "Theo thống kê, nhu cầu đã tăng."
  ],
  [
   "조사 결과에 따르면 수요가 늘었다.",
   "Theo kết quả khảo sát, nhu cầu đã tăng."
  ],
  [
   "기사에 따르면 수요가 늘었다.",
   "Theo bài báo, nhu cầu đã tăng."
  ],
  [
   "보고서에 따르면 수요가 늘었다.",
   "Theo báo cáo, nhu cầu đã tăng."
  ]
 ],
 "-기 위해서": [
  [
   "비용을 줄이기 위해서 방식을 바꿨다.",
   "Chúng tôi đổi cách làm để giảm chi phí."
  ],
  [
   "시간을 아끼기 위해서 방식을 바꿨다.",
   "Chúng tôi đổi cách làm để tiết kiệm thời gian."
  ],
  [
   "환경을 보호하기 위해서 방식을 바꿨다.",
   "Chúng tôi đổi cách làm để bảo vệ môi trường."
  ],
  [
   "효율을 높이기 위해서 방식을 바꿨다.",
   "Chúng tôi đổi cách làm để nâng cao hiệu quả."
  ],
  [
   "혼잡을 피하기 위해서 방식을 바꿨다.",
   "Chúng tôi đổi cách làm để tránh ùn tắc."
  ]
 ],
 "-(으)ㄹ 예정이다": [
  [
   "내일 시작할 예정이다.",
   "Dự kiến ngày mai sẽ bắt đầu."
  ],
  [
   "내일 발표할 예정이다.",
   "Dự kiến ngày mai sẽ công bố."
  ],
  [
   "내일 공개할 예정이다.",
   "Dự kiến ngày mai sẽ công khai."
  ],
  [
   "내일 제출할 예정이다.",
   "Dự kiến ngày mai sẽ nộp."
  ],
  [
   "내일 검토할 예정이다.",
   "Dự kiến ngày mai sẽ xem xét."
  ]
 ],
 "-고자 하다": [
  [
   "이 문제를 개선하고자 한다.",
   "Chúng tôi muốn cải thiện vấn đề này."
  ],
  [
   "이 문제를 해결하고자 한다.",
   "Chúng tôi muốn giải quyết vấn đề này."
  ],
  [
   "이 문제를 분석하고자 한다.",
   "Chúng tôi muốn phân tích vấn đề này."
  ],
  [
   "이 문제를 검토하고자 한다.",
   "Chúng tôi muốn xem xét vấn đề này."
  ],
  [
   "이 문제를 논의하고자 한다.",
   "Chúng tôi muốn thảo luận vấn đề này."
  ]
 ],
 "-(으)ㄹ 경우": [
  [
   "취소할 경우 미리 알려 주세요.",
   "Nếu hủy, vui lòng báo trước."
  ],
  [
   "변경할 경우 미리 알려 주세요.",
   "Nếu thay đổi, vui lòng báo trước."
  ],
  [
   "연장할 경우 미리 알려 주세요.",
   "Nếu gia hạn, vui lòng báo trước."
  ],
  [
   "신청할 경우 미리 알려 주세요.",
   "Nếu đăng ký, vui lòng báo trước."
  ],
  [
   "불참할 경우 미리 알려 주세요.",
   "Nếu vắng mặt, vui lòng báo trước."
  ]
 ],
 "-도록": [
  [
   "잊지 않도록 미리 준비했다.",
   "Tôi đã chuẩn bị trước để tránh quên."
  ],
  [
   "늦지 않도록 미리 준비했다.",
   "Tôi đã chuẩn bị trước để tránh đến muộn."
  ],
  [
   "실수하지 않도록 미리 준비했다.",
   "Tôi đã chuẩn bị trước để tránh mắc lỗi."
  ],
  [
   "당황하지 않도록 미리 준비했다.",
   "Tôi đã chuẩn bị trước để tránh lúng túng."
  ],
  [
   "빠뜨리지 않도록 미리 준비했다.",
   "Tôi đã chuẩn bị trước để tránh bỏ sót."
  ]
 ],
 "-(으)ㄴ 덕분에": [
  [
   "친구가 도와준 덕분에 힘이 났다.",
   "Nhờ bạn giúp đỡ mà tôi có thêm động lực."
  ],
  [
   "친구가 기다려 준 덕분에 힘이 났다.",
   "Nhờ bạn chờ đợi mà tôi có thêm động lực."
  ],
  [
   "친구가 응원해 준 덕분에 힘이 났다.",
   "Nhờ bạn cổ vũ mà tôi có thêm động lực."
  ],
  [
   "친구가 믿어 준 덕분에 힘이 났다.",
   "Nhờ bạn tin tưởng mà tôi có thêm động lực."
  ],
  [
   "친구가 격려해 준 덕분에 힘이 났다.",
   "Nhờ bạn động viên mà tôi có thêm động lực."
  ]
 ],
 "-는 데에": [
  [
   "공부하는 데에 필요한 공간이다.",
   "Đây là không gian cần thiết để học."
  ],
  [
   "집중하는 데에 필요한 공간이다.",
   "Đây là không gian cần thiết để tập trung."
  ],
  [
   "연구하는 데에 필요한 공간이다.",
   "Đây là không gian cần thiết để nghiên cứu."
  ],
  [
   "토론하는 데에 필요한 공간이다.",
   "Đây là không gian cần thiết để thảo luận."
  ],
  [
   "작업하는 데에 필요한 공간이다.",
   "Đây là không gian cần thiết để làm việc."
  ]
 ],
 "-는 대로": [
  [
   "도착하는 대로 연락하겠습니다.",
   "Tôi sẽ liên lạc ngay khi đến nơi."
  ],
  [
   "확인하는 대로 연락하겠습니다.",
   "Tôi sẽ liên lạc ngay khi kiểm tra xong."
  ],
  [
   "결정하는 대로 연락하겠습니다.",
   "Tôi sẽ liên lạc ngay khi quyết định xong."
  ],
  [
   "정리하는 대로 연락하겠습니다.",
   "Tôi sẽ liên lạc ngay khi sắp xếp xong."
  ],
  [
   "복귀하는 대로 연락하겠습니다.",
   "Tôi sẽ liên lạc ngay khi quay lại."
  ]
 ],
 "-기 마련이다": [
  [
   "처음에는 누구나 긴장하기 마련이다.",
   "Ban đầu ai cũng thường căng thẳng."
  ],
  [
   "처음에는 누구나 실수하기 마련이다.",
   "Ban đầu ai cũng thường mắc lỗi."
  ],
  [
   "처음에는 누구나 당황하기 마련이다.",
   "Ban đầu ai cũng thường lúng túng."
  ],
  [
   "처음에는 누구나 망설이기 마련이다.",
   "Ban đầu ai cũng thường do dự."
  ],
  [
   "처음에는 누구나 어려움을 겪기 마련이다.",
   "Ban đầu ai cũng thường gặp khó khăn."
  ]
 ],
 "-(으)므로": [
  [
   "지금은 공사 중이므로 출입을 금합니다.",
   "Cấm vào vì đang thi công."
  ],
  [
   "지금은 점검 중이므로 출입을 금합니다.",
   "Cấm vào vì đang kiểm tra."
  ],
  [
   "지금은 수리 중이므로 출입을 금합니다.",
   "Cấm vào vì đang sửa chữa."
  ],
  [
   "지금은 청소 중이므로 출입을 금합니다.",
   "Cấm vào vì đang dọn vệ sinh."
  ],
  [
   "지금은 작업 중이므로 출입을 금합니다.",
   "Cấm vào vì đang làm việc."
  ]
 ],
 "-(으)ㄴ 채로": [
  [
   "불을 켠 채로 잠들었다.",
   "Tôi đã ngủ quên khi vẫn để đèn sáng."
  ],
  [
   "창문을 연 채로 잠들었다.",
   "Tôi đã ngủ quên khi vẫn mở cửa sổ."
  ],
  [
   "안경을 쓴 채로 잠들었다.",
   "Tôi đã ngủ quên khi vẫn đeo kính."
  ],
  [
   "옷을 입은 채로 잠들었다.",
   "Tôi đã ngủ quên khi vẫn mặc nguyên quần áo."
  ],
  [
   "책을 펼친 채로 잠들었다.",
   "Tôi đã ngủ quên khi vẫn để sách mở."
  ]
 ],
 "-에 비해": [
  [
   "작년에 비해 매출이 늘었다.",
   "Doanh thu tăng so với năm ngoái."
  ],
  [
   "평소에 비해 매출이 늘었다.",
   "Doanh thu tăng so với bình thường."
  ],
  [
   "지난달에 비해 매출이 늘었다.",
   "Doanh thu tăng so với tháng trước."
  ],
  [
   "지난주에 비해 매출이 늘었다.",
   "Doanh thu tăng so với tuần trước."
  ],
  [
   "전년 동기에 비해 매출이 늘었다.",
   "Doanh thu tăng so với cùng kỳ năm trước."
  ]
 ],
 "-는 반면": [
  [
   "비용은 증가하는 반면 수익은 줄고 있다.",
   "Chi phí tăng trong khi lợi nhuận đang giảm."
  ],
  [
   "비용은 늘어나는 반면 수익은 줄고 있다.",
   "Chi phí tăng lên trong khi lợi nhuận đang giảm."
  ],
  [
   "비용은 상승하는 반면 수익은 줄고 있다.",
   "Chi phí leo thang trong khi lợi nhuận đang giảm."
  ],
  [
   "비용은 오르는 반면 수익은 줄고 있다.",
   "Chi phí tăng cao trong khi lợi nhuận đang giảm."
  ],
  [
   "비용은 급증하는 반면 수익은 줄고 있다.",
   "Chi phí tăng vọt trong khi lợi nhuận đang giảm."
  ]
 ],
 "-(으)ㄹ수록": [
  [
   "읽을수록 재미있다.",
   "Càng đọc càng thú vị."
  ],
  [
   "들을수록 재미있다.",
   "Càng nghe càng thú vị."
  ],
  [
   "배울수록 재미있다.",
   "Càng học càng thú vị."
  ],
  [
   "공부할수록 재미있다.",
   "Càng tìm hiểu càng thú vị."
  ],
  [
   "생각할수록 재미있다.",
   "Càng suy nghĩ càng thú vị."
  ]
 ],
 "-더라도": [
  [
   "늦더라도 끝까지 해 보자.",
   "Dù muộn cũng hãy cố đến cùng."
  ],
  [
   "힘들더라도 끝까지 해 보자.",
   "Dù vất vả cũng hãy cố đến cùng."
  ],
  [
   "바쁘더라도 끝까지 해 보자.",
   "Dù bận cũng hãy cố đến cùng."
  ],
  [
   "피곤하더라도 끝까지 해 보자.",
   "Dù mệt cũng hãy cố đến cùng."
  ],
  [
   "어렵더라도 끝까지 해 보자.",
   "Dù khó cũng hãy cố đến cùng."
  ]
 ],
 "-는 대신": [
  [
   "전화하는 대신 이메일을 보냈다.",
   "Tôi gửi email thay vì gọi điện."
  ],
  [
   "방문하는 대신 이메일을 보냈다.",
   "Tôi gửi email thay vì đến thăm."
  ],
  [
   "직접 가는 대신 이메일을 보냈다.",
   "Tôi gửi email thay vì đích thân đến."
  ],
  [
   "편지를 쓰는 대신 이메일을 보냈다.",
   "Tôi gửi email thay vì viết thư."
  ],
  [
   "문자를 보내는 대신 이메일을 보냈다.",
   "Tôi gửi email thay vì nhắn tin."
  ]
 ],
 "-(으)ㄹ 필요가 있다": [
  [
   "다시 검토할 필요가 있다.",
   "Cần xem xét lại."
  ],
  [
   "다시 확인할 필요가 있다.",
   "Cần kiểm tra lại."
  ],
  [
   "다시 분석할 필요가 있다.",
   "Cần phân tích lại."
  ],
  [
   "다시 논의할 필요가 있다.",
   "Cần thảo luận lại."
  ],
  [
   "다시 조정할 필요가 있다.",
   "Cần điều chỉnh lại."
  ]
 ],
 "-에 따라": [
  [
   "지역에 따라 요금이 다르다.",
   "Mức phí khác nhau tùy khu vực."
  ],
  [
   "계절에 따라 요금이 다르다.",
   "Mức phí khác nhau tùy mùa."
  ],
  [
   "시기에 따라 요금이 다르다.",
   "Mức phí khác nhau tùy thời điểm."
  ],
  [
   "요일에 따라 요금이 다르다.",
   "Mức phí khác nhau tùy ngày trong tuần."
  ],
  [
   "시간대에 따라 요금이 다르다.",
   "Mức phí khác nhau tùy khung giờ."
  ]
 ],
 "-는 편이다": [
  [
   "주말에도 자주 걷는 편이다.",
   "Ngay cả cuối tuần tôi cũng thường đi bộ."
  ],
  [
   "주말에도 자주 운동하는 편이다.",
   "Ngay cả cuối tuần tôi cũng thường tập thể dục."
  ],
  [
   "주말에도 자주 요리하는 편이다.",
   "Ngay cả cuối tuần tôi cũng thường nấu ăn."
  ],
  [
   "주말에도 자주 독서하는 편이다.",
   "Ngay cả cuối tuần tôi cũng thường đọc sách."
  ],
  [
   "주말에도 자주 외식하는 편이다.",
   "Ngay cả cuối tuần tôi cũng thường ăn ngoài."
  ]
 ],
 "-는 법이다": [
  [
   "꾸준히 연습하면 익숙해지는 법이다.",
   "Luyện tập đều đặn thì sẽ quen dần."
  ],
  [
   "꾸준히 연습하면 나아지는 법이다.",
   "Luyện tập đều đặn thì sẽ tiến bộ."
  ],
  [
   "꾸준히 연습하면 적응하는 법이다.",
   "Luyện tập đều đặn thì sẽ thích nghi."
  ],
  [
   "꾸준히 연습하면 실력이 향상되는 법이다.",
   "Luyện tập đều đặn thì sẽ nâng cao năng lực."
  ],
  [
   "꾸준히 연습하면 자신감이 생기는 법이다.",
   "Luyện tập đều đặn thì sẽ tự tin hơn."
  ]
 ],
 "-는 즉시": [
  [
   "문제를 발견하는 즉시 보고해 주세요.",
   "Hãy báo cáo ngay khi phát hiện vấn đề."
  ],
  [
   "문제를 확인하는 즉시 보고해 주세요.",
   "Hãy báo cáo ngay khi xác nhận vấn đề."
  ],
  [
   "문제를 접수하는 즉시 보고해 주세요.",
   "Hãy báo cáo ngay khi tiếp nhận vấn đề."
  ],
  [
   "문제를 파악하는 즉시 보고해 주세요.",
   "Hãy báo cáo ngay khi nắm được vấn đề."
  ],
  [
   "문제를 인지하는 즉시 보고해 주세요.",
   "Hãy báo cáo ngay khi nhận ra vấn đề."
  ]
 ],
 "-아/어 놓다": [
  [
   "미리 예약해 놓았습니다.",
   "Tôi đã đặt chỗ sẵn."
  ],
  [
   "서류를 미리 정리해 놓았습니다.",
   "Tôi đã sắp xếp tài liệu sẵn."
  ],
  [
   "미리 준비해 놓았습니다.",
   "Tôi đã chuẩn bị sẵn."
  ],
  [
   "미리 기록해 놓았습니다.",
   "Tôi đã ghi chép sẵn."
  ],
  [
   "미리 저장해 놓았습니다.",
   "Tôi đã lưu sẵn."
  ]
 ],
 "-(으)ㄹ 리가 없다": [
  [
   "그 사람이 잊을 리가 없다.",
   "Không lý nào người đó lại quên."
  ],
  [
   "그 사람이 거절할 리가 없다.",
   "Không lý nào người đó lại từ chối."
  ],
  [
   "그 사람이 포기할 리가 없다.",
   "Không lý nào người đó lại bỏ cuộc."
  ],
  [
   "그 사람이 실수할 리가 없다.",
   "Không lý nào người đó lại mắc lỗi."
  ],
  [
   "그 사람이 모를 리가 없다.",
   "Không lý nào người đó lại không biết."
  ]
 ],
 "-고 나면": [
  [
   "운동하고 나면 기분이 좋다.",
   "Sau khi tập thể dục tôi thấy dễ chịu."
  ],
  [
   "산책하고 나면 기분이 좋다.",
   "Sau khi đi dạo tôi thấy dễ chịu."
  ],
  [
   "청소하고 나면 기분이 좋다.",
   "Sau khi dọn dẹp tôi thấy dễ chịu."
  ],
  [
   "목욕하고 나면 기분이 좋다.",
   "Sau khi tắm tôi thấy dễ chịu."
  ],
  [
   "명상하고 나면 기분이 좋다.",
   "Sau khi thiền tôi thấy dễ chịu."
  ]
 ],
 "-(으)ㄹ 정도로": [
  [
   "눈물이 날 정도로 기뻤다.",
   "Tôi vui đến mức rơi nước mắt."
  ],
  [
   "잠이 안 올 정도로 기뻤다.",
   "Tôi vui đến mức không ngủ được."
  ],
  [
   "말이 안 나올 정도로 기뻤다.",
   "Tôi vui đến mức không nói nên lời."
  ],
  [
   "손이 떨릴 정도로 기뻤다.",
   "Tôi vui đến mức run tay."
  ],
  [
   "가슴이 뛸 정도로 기뻤다.",
   "Tôi vui đến mức tim đập thình thịch."
  ]
 ],
 "-아/어야 한다": [
  [
   "사전에 점검해야 한다.",
   "Cần kiểm tra trước."
  ],
  [
   "사전에 확인해야 한다.",
   "Cần rà soát trước."
  ],
  [
   "사전에 검토해야 한다.",
   "Cần xem xét trước."
  ],
  [
   "사전에 조사해야 한다.",
   "Cần điều tra trước."
  ],
  [
   "사전에 분석해야 한다.",
   "Cần phân tích trước."
  ]
 ],
 "-(으)ㄴ/는 만큼": [
  [
   "노력한 만큼 성과가 있었다.",
   "Kết quả tương xứng với công sức bỏ ra."
  ],
  [
   "공부한 만큼 성과가 있었다.",
   "Kết quả tương xứng với công sức học tập."
  ],
  [
   "연습한 만큼 성과가 있었다.",
   "Kết quả tương xứng với công sức luyện tập."
  ],
  [
   "준비한 만큼 성과가 있었다.",
   "Kết quả tương xứng với công sức chuẩn bị."
  ],
  [
   "훈련한 만큼 성과가 있었다.",
   "Kết quả tương xứng với công sức rèn luyện."
  ]
 ],
 "-는 듯하다": [
  [
   "수요가 늘어나는 듯하다.",
   "Nhu cầu dường như đang tăng lên."
  ],
  [
   "수요가 줄어들는 듯하다.",
   "Nhu cầu dường như đang giảm đi."
  ],
  [
   "수요가 변하는 듯하다.",
   "Nhu cầu dường như đang thay đổi."
  ],
  [
   "수요가 회복되는 듯하다.",
   "Nhu cầu dường như đang phục hồi."
  ],
  [
   "수요가 증가하는 듯하다.",
   "Nhu cầu dường như đang gia tăng."
  ]
 ],
 "-아/어서는 안 되다": [
  [
   "위험을 무시해서는 안 된다.",
   "Không được phớt lờ rủi ro."
  ],
  [
   "위험을 외면해서는 안 된다.",
   "Không được quay lưng với rủi ro."
  ],
  [
   "위험을 가볍게 여겨서는 안 된다.",
   "Không được xem nhẹ rủi ro."
  ],
  [
   "위험을 잊어서는 안 된다.",
   "Không được quên rủi ro."
  ],
  [
   "위험을 간과해서는 안 된다.",
   "Không được bỏ qua rủi ro."
  ]
 ],
 "-고 말다": [
  [
   "결국 넘어지고 말았다.",
   "Cuối cùng tôi đã ngã mất rồi."
  ],
  [
   "결국 실패하고 말았다.",
   "Cuối cùng tôi đã thất bại mất rồi."
  ],
  [
   "결국 포기하고 말았다.",
   "Cuối cùng tôi đã bỏ cuộc mất rồi."
  ],
  [
   "결국 쓰러지고 말았다.",
   "Cuối cùng tôi đã ngã quỵ mất rồi."
  ],
  [
   "결국 울고 말았다.",
   "Cuối cùng tôi đã bật khóc mất rồi."
  ]
 ],
 "-(으)면서": [
  [
   "여기서 일하면서 많이 배웠다.",
   "Tôi học được nhiều điều khi làm việc ở đây."
  ],
  [
   "여기서 생활하면서 많이 배웠다.",
   "Tôi học được nhiều điều khi sinh sống ở đây."
  ],
  [
   "여기서 공부하면서 많이 배웠다.",
   "Tôi học được nhiều điều khi học tập ở đây."
  ],
  [
   "여기서 지내면서 많이 배웠다.",
   "Tôi học được nhiều điều khi sống ở đây."
  ],
  [
   "여기서 근무하면서 많이 배웠다.",
   "Tôi học được nhiều điều khi công tác ở đây."
  ]
 ],
 "-다 보니": [
  [
   "매일 일하다 보니 익숙해졌다.",
   "Cứ làm việc mỗi ngày rồi tôi cũng quen."
  ],
  [
   "매일 생활하다 보니 익숙해졌다.",
   "Cứ sinh sống mỗi ngày rồi tôi cũng quen."
  ],
  [
   "매일 공부하다 보니 익숙해졌다.",
   "Cứ học tập mỗi ngày rồi tôi cũng quen."
  ],
  [
   "매일 지내다 보니 익숙해졌다.",
   "Cứ sống mỗi ngày rồi tôi cũng quen."
  ],
  [
   "매일 근무하다 보니 익숙해졌다.",
   "Cứ công tác mỗi ngày rồi tôi cũng quen."
  ]
 ],
 "-는 경향이 있다": [
  [
   "주말에 수요가 줄어들는 경향이 있다.",
   "Cuối tuần nhu cầu có xu hướng giảm."
  ],
  [
   "주말에 수요가 늘어나는 경향이 있다.",
   "Cuối tuần nhu cầu có xu hướng tăng lên."
  ],
  [
   "주말에 수요가 증가하는 경향이 있다.",
   "Cuối tuần nhu cầu có xu hướng gia tăng."
  ],
  [
   "주말에 수요가 감소하는 경향이 있다.",
   "Cuối tuần nhu cầu có xu hướng sụt giảm."
  ],
  [
   "주말에 수요가 집중되는 경향이 있다.",
   "Cuối tuần nhu cầu có xu hướng tập trung lại."
  ]
 ],
 "-기 일쑤이다": [
  [
   "바쁠 때는 늦기 일쑤다.",
   "Khi bận tôi hay trễ giờ."
  ],
  [
   "바쁠 때는 실수하기 일쑤다.",
   "Khi bận tôi hay mắc lỗi."
  ],
  [
   "바쁠 때는 깜빡하기 일쑤다.",
   "Khi bận tôi hay đãng trí."
  ],
  [
   "바쁠 때는 약속을 잊기 일쑤다.",
   "Khi bận tôi hay quên hẹn."
  ],
  [
   "바쁠 때는 물건을 잃어버리기 일쑤다.",
   "Khi bận tôi hay làm mất đồ."
  ]
 ],
 "-에 앞서": [
  [
   "발표에 앞서 자료를 정리했다.",
   "Tôi sắp xếp tài liệu trước buổi thuyết trình."
  ],
  [
   "회의에 앞서 자료를 정리했다.",
   "Tôi sắp xếp tài liệu trước cuộc họp."
  ],
  [
   "토론에 앞서 자료를 정리했다.",
   "Tôi sắp xếp tài liệu trước buổi thảo luận."
  ],
  [
   "협상에 앞서 자료를 정리했다.",
   "Tôi sắp xếp tài liệu trước cuộc đàm phán."
  ],
  [
   "면접에 앞서 자료를 정리했다.",
   "Tôi sắp xếp tài liệu trước buổi phỏng vấn."
  ]
 ],
 "-(으)ㄹ 뿐만 아니라": [
  [
   "이 제품은 편리할 뿐만 아니라 디자인도 좋다.",
   "Sản phẩm này vừa tiện lợi vừa có thiết kế đẹp."
  ],
  [
   "이 제품은 저렴할 뿐만 아니라 디자인도 좋다.",
   "Sản phẩm này vừa rẻ vừa có thiết kế đẹp."
  ],
  [
   "이 제품은 안전할 뿐만 아니라 디자인도 좋다.",
   "Sản phẩm này vừa an toàn vừa có thiết kế đẹp."
  ],
  [
   "이 제품은 간편할 뿐만 아니라 디자인도 좋다.",
   "Sản phẩm này vừa dễ dùng vừa có thiết kế đẹp."
  ],
  [
   "이 제품은 유용할 뿐만 아니라 디자인도 좋다.",
   "Sản phẩm này vừa hữu ích vừa có thiết kế đẹp."
  ]
 ],
 "-을/를 중심으로": [
  [
   "사례를 중심으로 논의했다.",
   "Cuộc thảo luận tập trung vào các trường hợp điển hình."
  ],
  [
   "자료를 중심으로 논의했다.",
   "Cuộc thảo luận tập trung vào tài liệu."
  ],
  [
   "통계를 중심으로 논의했다.",
   "Cuộc thảo luận tập trung vào số liệu thống kê."
  ],
  [
   "결과를 중심으로 논의했다.",
   "Cuộc thảo luận tập trung vào kết quả."
  ],
  [
   "쟁점을 중심으로 논의했다.",
   "Cuộc thảo luận tập trung vào các vấn đề tranh luận."
  ]
 ],
 "-다고 볼 수 있다": [
  [
   "이 방법은 효과적이다고 볼 수 있다.",
   "Có thể xem phương pháp này là hiệu quả."
  ],
  [
   "이 방법은 타당하다고 볼 수 있다.",
   "Có thể xem phương pháp này là thỏa đáng."
  ],
  [
   "이 방법은 합리적이다고 볼 수 있다.",
   "Có thể xem phương pháp này là hợp lý."
  ],
  [
   "이 방법은 적절하다고 볼 수 있다.",
   "Có thể xem phương pháp này là phù hợp."
  ],
  [
   "이 방법은 현실적이다고 볼 수 있다.",
   "Có thể xem phương pháp này là thực tế."
  ]
 ],
 "-(으)ㄴ/는 데다가": [
  [
   "공간이 넓은 데다가 교통도 편리하다.",
   "Không gian rộng và giao thông cũng thuận tiện."
  ],
  [
   "공간이 깨끗한 데다가 교통도 편리하다.",
   "Không gian sạch và giao thông cũng thuận tiện."
  ],
  [
   "공간이 조용한 데다가 교통도 편리하다.",
   "Không gian yên tĩnh và giao thông cũng thuận tiện."
  ],
  [
   "공간이 밝은 데다가 교통도 편리하다.",
   "Không gian sáng sủa và giao thông cũng thuận tiện."
  ],
  [
   "공간이 쾌적한 데다가 교통도 편리하다.",
   "Không gian dễ chịu và giao thông cũng thuận tiện."
  ]
 ],
 "-기 위해": [
  [
   "격차를 줄이기 위해 제도를 바꿨다.",
   "Chế độ đã được thay đổi để thu hẹp khoảng cách."
  ],
  [
   "오류를 줄이기 위해 제도를 바꿨다.",
   "Chế độ đã được thay đổi để giảm sai sót."
  ],
  [
   "접근성을 높이기 위해 제도를 바꿨다.",
   "Chế độ đã được thay đổi để tăng khả năng tiếp cận."
  ],
  [
   "효율을 높이기 위해 제도를 바꿨다.",
   "Chế độ đã được thay đổi để nâng cao hiệu quả."
  ],
  [
   "부담을 덜기 위해 제도를 바꿨다.",
   "Chế độ đã được thay đổi để giảm gánh nặng."
  ]
 ],
 "-(으)ㄹ 뿐이다": [
  [
   "지금은 기다릴 뿐이다.",
   "Giờ chỉ còn biết chờ đợi."
  ],
  [
   "지금은 지켜볼 뿐이다.",
   "Giờ chỉ còn biết theo dõi."
  ],
  [
   "지금은 응원할 뿐이다.",
   "Giờ chỉ còn biết cổ vũ."
  ],
  [
   "지금은 기대할 뿐이다.",
   "Giờ chỉ còn biết hy vọng."
  ],
  [
   "지금은 기도할 뿐이다.",
   "Giờ chỉ còn biết cầu nguyện."
  ]
 ],
 "-다는 점에서": [
  [
   "비용이 낮다는 점에서 유리하다.",
   "Điểm có lợi là chi phí thấp."
  ],
  [
   "효과가 크다는 점에서 유리하다.",
   "Điểm có lợi là hiệu quả cao."
  ],
  [
   "적용이 쉽다는 점에서 유리하다.",
   "Điểm có lợi là dễ áp dụng."
  ],
  [
   "선택의 폭이 넓다는 점에서 유리하다.",
   "Điểm có lợi là có nhiều lựa chọn."
  ],
  [
   "부담이 적다는 점에서 유리하다.",
   "Điểm có lợi là ít gánh nặng."
  ]
 ],
 "-지 않을 수 없다": [
  [
   "이 결과를 보면 인정하지 않을 수 없다.",
   "Nhìn kết quả này không thể không thừa nhận."
  ],
  [
   "이 결과를 보면 주목하지 않을 수 없다.",
   "Nhìn kết quả này không thể không chú ý."
  ],
  [
   "이 결과를 보면 감탄하지 않을 수 없다.",
   "Nhìn kết quả này không thể không thán phục."
  ],
  [
   "이 결과를 보면 놀라지 않을 수 없다.",
   "Nhìn kết quả này không thể không ngạc nhiên."
  ],
  [
   "이 결과를 보면 공감하지 않을 수 없다.",
   "Nhìn kết quả này không thể không đồng tình."
  ]
 ],
 "-(으)ㄴ/는 셈이다": [
  [
   "결국 한 달에 만 원을 절약한 셈이다.",
   "Tính ra mỗi tháng đã tiết kiệm được 10.000 won."
  ],
  [
   "결국 한 달에 만 원을 아낀 셈이다.",
   "Tính ra mỗi tháng đã bớt được 10.000 won."
  ],
  [
   "결국 한 달에 만 원을 번 셈이다.",
   "Tính ra mỗi tháng đã kiếm được 10.000 won."
  ],
  [
   "결국 한 달에 만 원을 손해 본 셈이다.",
   "Tính ra mỗi tháng đã thiệt hại 10.000 won."
  ],
  [
   "결국 한 달에 만 원을 투자한 셈이다.",
   "Tính ra mỗi tháng đã đầu tư 10.000 won."
  ]
 ],
 "-에 불과하다": [
  [
   "이는 추측에 불과하다.",
   "Đây chỉ là phỏng đoán."
  ],
  [
   "이는 가설에 불과하다.",
   "Đây chỉ là giả thuyết."
  ],
  [
   "이는 예시에 불과하다.",
   "Đây chỉ là một ví dụ."
  ],
  [
   "이는 시작에 불과하다.",
   "Đây chỉ là bước đầu."
  ],
  [
   "이는 일부에 불과하다.",
   "Đây chỉ là một phần."
  ]
 ],
 "-다는 사실": [
  [
   "차이가 있다는 사실을 확인했다.",
   "Đã xác nhận rằng có sự khác biệt."
  ],
  [
   "한계가 있다는 사실을 확인했다.",
   "Đã xác nhận rằng có hạn chế."
  ],
  [
   "위험이 크다는 사실을 확인했다.",
   "Đã xác nhận rằng rủi ro lớn."
  ],
  [
   "효과가 있다는 사실을 확인했다.",
   "Đã xác nhận rằng có hiệu quả."
  ],
  [
   "비용이 높다는 사실을 확인했다.",
   "Đã xác nhận rằng chi phí cao."
  ]
 ],
 "-고도": [
  [
   "문제를 알고도 방치했다.",
   "Dù đã biết vấn đề nhưng vẫn bỏ mặc."
  ],
  [
   "문제를 발견하고도 방치했다.",
   "Dù đã phát hiện vấn đề nhưng vẫn bỏ mặc."
  ],
  [
   "문제를 확인하고도 방치했다.",
   "Dù đã xác nhận vấn đề nhưng vẫn bỏ mặc."
  ],
  [
   "문제를 인지하고도 방치했다.",
   "Dù đã nhận ra vấn đề nhưng vẫn bỏ mặc."
  ],
  [
   "문제를 파악하고도 방치했다.",
   "Dù đã nắm rõ vấn đề nhưng vẫn bỏ mặc."
  ]
 ],
 "-도록 보장하다": [
  [
   "누구나 참여할 수 있도록 보장해야 한다.",
   "Phải bảo đảm ai cũng có thể tham gia."
  ],
  [
   "누구나 발언할 수 있도록 보장해야 한다.",
   "Phải bảo đảm ai cũng có thể phát biểu."
  ],
  [
   "누구나 투표할 수 있도록 보장해야 한다.",
   "Phải bảo đảm ai cũng có thể bỏ phiếu."
  ],
  [
   "누구나 신청할 수 있도록 보장해야 한다.",
   "Phải bảo đảm ai cũng có thể đăng ký."
  ],
  [
   "누구나 선택할 수 있도록 보장해야 한다.",
   "Phải bảo đảm ai cũng có thể lựa chọn."
  ]
 ],
 "-는 한": [
  [
   "계속 노력하는 한 가능성은 있다.",
   "Chừng nào còn nỗ lực thì vẫn còn cơ hội."
  ],
  [
   "계속 도전하는 한 가능성은 있다.",
   "Chừng nào còn thử sức thì vẫn còn cơ hội."
  ],
  [
   "계속 시도하는 한 가능성은 있다.",
   "Chừng nào còn thử thì vẫn còn cơ hội."
  ],
  [
   "계속 연습하는 한 가능성은 있다.",
   "Chừng nào còn luyện tập thì vẫn còn cơ hội."
  ],
  [
   "계속 배우는 한 가능성은 있다.",
   "Chừng nào còn học hỏi thì vẫn còn cơ hội."
  ]
 ],
 "-는 한 (mở rộng)": [
  [
   "이런 상황이 유지되는 한 변화는 어렵다.",
   "Chừng nào tình trạng này còn được duy trì thì khó thay đổi."
  ],
  [
   "이런 상황이 존재하는 한 변화는 어렵다.",
   "Chừng nào tình trạng này còn tồn tại thì khó thay đổi."
  ],
  [
   "이런 상황이 지속되는 한 변화는 어렵다.",
   "Chừng nào tình trạng này còn kéo dài thì khó thay đổi."
  ],
  [
   "이런 상황이 계속되는 한 변화는 어렵다.",
   "Chừng nào tình trạng này còn tiếp diễn thì khó thay đổi."
  ],
  [
   "이런 상황이 반복되는 한 변화는 어렵다.",
   "Chừng nào tình trạng này còn lặp lại thì khó thay đổi."
  ]
 ],
 "-에 기여하다": [
  [
   "새 정책은 지역 발전에 기여했다.",
   "Chính sách mới góp phần phát triển địa phương."
  ],
  [
   "새 정책은 고용 창출에 기여했다.",
   "Chính sách mới góp phần tạo việc làm."
  ],
  [
   "새 정책은 환경 보호에 기여했다.",
   "Chính sách mới góp phần bảo vệ môi trường."
  ],
  [
   "새 정책은 격차 해소에 기여했다.",
   "Chính sách mới góp phần thu hẹp khoảng cách."
  ],
  [
   "새 정책은 경제 성장에 기여했다.",
   "Chính sách mới góp phần tăng trưởng kinh tế."
  ]
 ],
 "-에도 불구하고": [
  [
   "반대에도 불구하고 사업을 계속했다.",
   "Dù có phản đối, dự án vẫn tiếp tục."
  ],
  [
   "우려에도 불구하고 사업을 계속했다.",
   "Dù có lo ngại, dự án vẫn tiếp tục."
  ],
  [
   "논란에도 불구하고 사업을 계속했다.",
   "Dù có tranh cãi, dự án vẫn tiếp tục."
  ],
  [
   "비판에도 불구하고 사업을 계속했다.",
   "Dù có chỉ trích, dự án vẫn tiếp tục."
  ],
  [
   "어려움에도 불구하고 사업을 계속했다.",
   "Dù có khó khăn, dự án vẫn tiếp tục."
  ]
 ],
 "-(으)로 인해": [
  [
   "폭우로 인해 운행이 중단됐다.",
   "Hoạt động vận tải bị đình chỉ do mưa lớn."
  ],
  [
   "폭설로 인해 운행이 중단됐다.",
   "Hoạt động vận tải bị đình chỉ do tuyết rơi dày."
  ],
  [
   "태풍으로 인해 운행이 중단됐다.",
   "Hoạt động vận tải bị đình chỉ do bão."
  ],
  [
   "파업으로 인해 운행이 중단됐다.",
   "Hoạt động vận tải bị đình chỉ do đình công."
  ],
  [
   "정전으로 인해 운행이 중단됐다.",
   "Hoạt động vận tải bị đình chỉ do mất điện."
  ]
 ],
 "-의 관점에서": [
  [
   "소비자의 관점에서 문제를 살펴보자.",
   "Hãy xem vấn đề từ góc nhìn của người tiêu dùng."
  ],
  [
   "기업의 관점에서 문제를 살펴보자.",
   "Hãy xem vấn đề từ góc nhìn của doanh nghiệp."
  ],
  [
   "정부의 관점에서 문제를 살펴보자.",
   "Hãy xem vấn đề từ góc nhìn của chính phủ."
  ],
  [
   "노동자의 관점에서 문제를 살펴보자.",
   "Hãy xem vấn đề từ góc nhìn của người lao động."
  ],
  [
   "시민의 관점에서 문제를 살펴보자.",
   "Hãy xem vấn đề từ góc nhìn của người dân."
  ]
 ],
 "-는 데 그치지 않다": [
  [
   "문제를 설명하는 데 그치지 않고 대안을 제시했다.",
   "Ngoài việc giải thích vấn đề, chúng tôi còn đề xuất giải pháp."
  ],
  [
   "문제를 분석하는 데 그치지 않고 대안을 제시했다.",
   "Ngoài việc phân tích vấn đề, chúng tôi còn đề xuất giải pháp."
  ],
  [
   "문제를 지적하는 데 그치지 않고 대안을 제시했다.",
   "Ngoài việc chỉ ra vấn đề, chúng tôi còn đề xuất giải pháp."
  ],
  [
   "문제를 소개하는 데 그치지 않고 대안을 제시했다.",
   "Ngoài việc giới thiệu vấn đề, chúng tôi còn đề xuất giải pháp."
  ],
  [
   "문제를 나열하는 데 그치지 않고 대안을 제시했다.",
   "Ngoài việc liệt kê vấn đề, chúng tôi còn đề xuất giải pháp."
  ]
 ],
 "-(으)ㄴ/는 데 있어서": [
  [
   "문제를 해결하는 데 있어서 맥락이 중요하다.",
   "Bối cảnh rất quan trọng khi giải quyết vấn đề."
  ],
  [
   "문제를 분석하는 데 있어서 맥락이 중요하다.",
   "Bối cảnh rất quan trọng khi phân tích vấn đề."
  ],
  [
   "문제를 이해하는 데 있어서 맥락이 중요하다.",
   "Bối cảnh rất quan trọng khi tìm hiểu vấn đề."
  ],
  [
   "문제를 논의하는 데 있어서 맥락이 중요하다.",
   "Bối cảnh rất quan trọng khi thảo luận vấn đề."
  ],
  [
   "문제를 검토하는 데 있어서 맥락이 중요하다.",
   "Bối cảnh rất quan trọng khi xem xét vấn đề."
  ]
 ],
 "-지 않도록": [
  [
   "오류가 누락되지 않도록 점검했다.",
   "Chúng tôi kiểm tra để tránh bỏ sót lỗi."
  ],
  [
   "오류가 반복되지 않도록 점검했다.",
   "Chúng tôi kiểm tra để tránh lặp lại lỗi."
  ],
  [
   "오류가 확산되지 않도록 점검했다.",
   "Chúng tôi kiểm tra để tránh lỗi lan rộng."
  ],
  [
   "오류가 재발하지 않도록 점검했다.",
   "Chúng tôi kiểm tra để tránh lỗi tái diễn."
  ],
  [
   "오류가 발생하지 않도록 점검했다.",
   "Chúng tôi kiểm tra để tránh phát sinh lỗi."
  ]
 ],
 "-(으)ㄹ 우려가 있다": [
  [
   "피해가 커질 우려가 있다.",
   "Có nguy cơ thiệt hại lớn hơn."
  ],
  [
   "피해가 늘어날 우려가 있다.",
   "Có nguy cơ thiệt hại gia tăng."
  ],
  [
   "피해가 확산될 우려가 있다.",
   "Có nguy cơ thiệt hại lan rộng."
  ],
  [
   "피해가 발생할 우려가 있다.",
   "Có nguy cơ thiệt hại phát sinh."
  ],
  [
   "피해가 반복될 우려가 있다.",
   "Có nguy cơ thiệt hại lặp lại."
  ]
 ],
 "-에 따른": [
  [
   "기후 변화에 따른 변화를 분석했다.",
   "Chúng tôi phân tích những thay đổi do biến đổi khí hậu."
  ],
  [
   "인구 감소에 따른 변화를 분석했다.",
   "Chúng tôi phân tích những thay đổi do suy giảm dân số."
  ],
  [
   "고령화에 따른 변화를 분석했다.",
   "Chúng tôi phân tích những thay đổi do già hóa dân số."
  ],
  [
   "도시화에 따른 변화를 분석했다.",
   "Chúng tôi phân tích những thay đổi do đô thị hóa."
  ],
  [
   "자동화에 따른 변화를 분석했다.",
   "Chúng tôi phân tích những thay đổi do tự động hóa."
  ]
 ],
 "-을/를 비롯한": [
  [
   "교사를 비롯한 참석자들이 의견을 냈다.",
   "Những người tham dự, trong đó có giáo viên, đã phát biểu ý kiến."
  ],
  [
   "학생을 비롯한 참석자들이 의견을 냈다.",
   "Những người tham dự, trong đó có học sinh, đã phát biểu ý kiến."
  ],
  [
   "학부모를 비롯한 참석자들이 의견을 냈다.",
   "Những người tham dự, trong đó có phụ huynh, đã phát biểu ý kiến."
  ],
  [
   "연구자를 비롯한 참석자들이 의견을 냈다.",
   "Những người tham dự, trong đó có nhà nghiên cứu, đã phát biểu ý kiến."
  ],
  [
   "전문가를 비롯한 참석자들이 의견을 냈다.",
   "Những người tham dự, trong đó có chuyên gia, đã phát biểu ý kiến."
  ]
 ],
 "-(으)ㄴ 데다가": [
  [
   "비용이 높은 데다가 시간도 부족하다.",
   "Đã tốn kém lại còn thiếu thời gian."
  ],
  [
   "일정이 촉박한 데다가 시간도 부족하다.",
   "Đã gấp về lịch trình lại còn thiếu thời gian."
  ],
  [
   "절차가 복잡한 데다가 시간도 부족하다.",
   "Đã phức tạp về thủ tục lại còn thiếu thời gian."
  ],
  [
   "인력이 부족한 데다가 시간도 부족하다.",
   "Đã thiếu nhân lực lại còn thiếu thời gian."
  ],
  [
   "위험이 큰 데다가 시간도 부족하다.",
   "Đã rủi ro cao lại còn thiếu thời gian."
  ]
 ],
 "-에 대비하다": [
  [
   "재난에 대비해 계획을 세웠다.",
   "Chúng tôi lập kế hoạch ứng phó với thiên tai."
  ],
  [
   "홍수에 대비해 계획을 세웠다.",
   "Chúng tôi lập kế hoạch ứng phó với lũ lụt."
  ],
  [
   "정전에 대비해 계획을 세웠다.",
   "Chúng tôi lập kế hoạch ứng phó với mất điện."
  ],
  [
   "가뭄에 대비해 계획을 세웠다.",
   "Chúng tôi lập kế hoạch ứng phó với hạn hán."
  ],
  [
   "폭설에 대비해 계획을 세웠다.",
   "Chúng tôi lập kế hoạch ứng phó với tuyết lớn."
  ]
 ],
 "-을/를 둘러싸고": [
  [
   "예산을 둘러싸고 논란이 일었다.",
   "Đã nổ ra tranh cãi quanh ngân sách."
  ],
  [
   "개혁을 둘러싸고 논란이 일었다.",
   "Đã nổ ra tranh cãi quanh cải cách."
  ],
  [
   "법안을 둘러싸고 논란이 일었다.",
   "Đã nổ ra tranh cãi quanh dự luật."
  ],
  [
   "정책을 둘러싸고 논란이 일었다.",
   "Đã nổ ra tranh cãi quanh chính sách."
  ],
  [
   "협정을 둘러싸고 논란이 일었다.",
   "Đã nổ ra tranh cãi quanh hiệp định."
  ]
 ],
 "-(으)ㄹ 전망이다": [
  [
   "내년에는 수요가 늘어날 전망이다.",
   "Dự báo năm tới nhu cầu sẽ tăng lên."
  ],
  [
   "내년에는 수요가 줄어들 전망이다.",
   "Dự báo năm tới nhu cầu sẽ giảm đi."
  ],
  [
   "내년에는 수요가 증가할 전망이다.",
   "Dự báo năm tới nhu cầu sẽ gia tăng."
  ],
  [
   "내년에는 수요가 감소할 전망이다.",
   "Dự báo năm tới nhu cầu sẽ sụt giảm."
  ],
  [
   "내년에는 수요가 회복될 전망이다.",
   "Dự báo năm tới nhu cầu sẽ phục hồi."
  ]
 ],
 "-을/를 감안하면": [
  [
   "비용을 감안하면 현실적인 대안이다.",
   "Xét đến chi phí, đây là phương án thực tế."
  ],
  [
   "기간을 감안하면 현실적인 대안이다.",
   "Xét đến thời hạn, đây là phương án thực tế."
  ],
  [
   "예산을 감안하면 현실적인 대안이다.",
   "Xét đến ngân sách, đây là phương án thực tế."
  ],
  [
   "인력을 감안하면 현실적인 대안이다.",
   "Xét đến nhân lực, đây là phương án thực tế."
  ],
  [
   "여건을 감안하면 현실적인 대안이다.",
   "Xét đến điều kiện, đây là phương án thực tế."
  ]
 ],
 "-뿐만 아니라": [
  [
   "가격뿐만 아니라 안전성도 중요하다.",
   "Ngoài giá cả, độ an toàn cũng quan trọng."
  ],
  [
   "품질뿐만 아니라 안전성도 중요하다.",
   "Ngoài chất lượng, độ an toàn cũng quan trọng."
  ],
  [
   "성능뿐만 아니라 안전성도 중요하다.",
   "Ngoài hiệu năng, độ an toàn cũng quan trọng."
  ],
  [
   "디자인뿐만 아니라 안전성도 중요하다.",
   "Ngoài thiết kế, độ an toàn cũng quan trọng."
  ],
  [
   "내구성뿐만 아니라 안전성도 중요하다.",
   "Ngoài độ bền, độ an toàn cũng quan trọng."
  ]
 ],
 "-(으)ㄴ/는 반면에": [
  [
   "이 방식은 저렴한 반면에 위험이 크다.",
   "Cách này tuy rẻ nhưng rủi ro cao."
  ],
  [
   "이 방식은 편리한 반면에 위험이 크다.",
   "Cách này tuy tiện lợi nhưng rủi ro cao."
  ],
  [
   "이 방식은 간단한 반면에 위험이 크다.",
   "Cách này tuy đơn giản nhưng rủi ro cao."
  ],
  [
   "이 방식은 효율적인 반면에 위험이 크다.",
   "Cách này tuy hiệu quả nhưng rủi ro cao."
  ],
  [
   "이 방식은 경제적인 반면에 위험이 크다.",
   "Cách này tuy tiết kiệm nhưng rủi ro cao."
  ]
 ],
 "-에서 알 수 있듯이": [
  [
   "표에서 알 수 있듯이 격차가 크다.",
   "Như có thể thấy từ bảng, chênh lệch rất lớn."
  ],
  [
   "그래프에서 알 수 있듯이 격차가 크다.",
   "Như có thể thấy từ biểu đồ, chênh lệch rất lớn."
  ],
  [
   "조사 결과에서 알 수 있듯이 격차가 크다.",
   "Như có thể thấy từ kết quả khảo sát, chênh lệch rất lớn."
  ],
  [
   "통계에서 알 수 있듯이 격차가 크다.",
   "Như có thể thấy từ thống kê, chênh lệch rất lớn."
  ],
  [
   "사례에서 알 수 있듯이 격차가 크다.",
   "Như có thể thấy từ ví dụ, chênh lệch rất lớn."
  ]
 ],
 "-다고 단정하다": [
  [
   "아직 안전하다고 단정할 수 없다.",
   "Chưa thể khẳng định là an toàn."
  ],
  [
   "아직 효과적이다고 단정할 수 없다.",
   "Chưa thể khẳng định là hiệu quả."
  ],
  [
   "아직 공정하다고 단정할 수 없다.",
   "Chưa thể khẳng định là công bằng."
  ],
  [
   "아직 충분하다고 단정할 수 없다.",
   "Chưa thể khẳng định là đầy đủ."
  ],
  [
   "아직 타당하다고 단정할 수 없다.",
   "Chưa thể khẳng định là thỏa đáng."
  ]
 ],
 "-(으)ㄹ 가능성이 있다": [
  [
   "격차가 확대될 가능성이 있다.",
   "Khoảng cách có thể mở rộng."
  ],
  [
   "격차가 심화될 가능성이 있다.",
   "Khoảng cách có thể trầm trọng thêm."
  ],
  [
   "격차가 줄어들 가능성이 있다.",
   "Khoảng cách có thể thu hẹp."
  ],
  [
   "격차가 커질 가능성이 있다.",
   "Khoảng cách có thể tăng lên."
  ],
  [
   "격차가 사라질 가능성이 있다.",
   "Khoảng cách có thể biến mất."
  ]
 ],
 "-을/를 전제로": [
  [
   "협력을 전제로 사업을 추진했다.",
   "Dự án được triển khai với tiền đề là có sự hợp tác."
  ],
  [
   "합의를 전제로 사업을 추진했다.",
   "Dự án được triển khai với tiền đề là có đồng thuận."
  ],
  [
   "참여를 전제로 사업을 추진했다.",
   "Dự án được triển khai với tiền đề là có sự tham gia."
  ],
  [
   "동의를 전제로 사업을 추진했다.",
   "Dự án được triển khai với tiền đề là có sự đồng ý."
  ],
  [
   "승인을 전제로 사업을 추진했다.",
   "Dự án được triển khai với tiền đề là có sự phê duyệt."
  ]
 ],
 "-기보다는": [
  [
   "비판하기보다는 대안을 찾아보자.",
   "Thay vì chỉ trích, hãy tìm giải pháp."
  ],
  [
   "회피하기보다는 대안을 찾아보자.",
   "Thay vì né tránh, hãy tìm giải pháp."
  ],
  [
   "포기하기보다는 대안을 찾아보자.",
   "Thay vì bỏ cuộc, hãy tìm giải pháp."
  ],
  [
   "불평하기보다는 대안을 찾아보자.",
   "Thay vì phàn nàn, hãy tìm giải pháp."
  ],
  [
   "망설이기보다는 대안을 찾아보자.",
   "Thay vì do dự, hãy tìm giải pháp."
  ]
 ],
 "-에 비추어 볼 때": [
  [
   "경험에 비추어 볼 때 타당하다.",
   "Xét theo kinh nghiệm thì điều này hợp lý."
  ],
  [
   "전례에 비추어 볼 때 타당하다.",
   "Xét theo tiền lệ thì điều này hợp lý."
  ],
  [
   "기록에 비추어 볼 때 타당하다.",
   "Xét theo hồ sơ thì điều này hợp lý."
  ],
  [
   "현실에 비추어 볼 때 타당하다.",
   "Xét theo thực tế thì điều này hợp lý."
  ],
  [
   "기준에 비추어 볼 때 타당하다.",
   "Xét theo tiêu chuẩn thì điều này hợp lý."
  ]
 ],
 "-라는 점에서": [
  [
   "첫 시도라는 점에서 의미가 있다.",
   "Điều này có ý nghĩa vì đây là lần thử đầu tiên."
  ],
  [
   "새로운 제도라는 점에서 의미가 있다.",
   "Điều này có ý nghĩa vì đây là chế độ mới."
  ],
  [
   "장기 과제라는 점에서 의미가 있다.",
   "Điều này có ý nghĩa vì đây là nhiệm vụ dài hạn."
  ],
  [
   "공동 연구라는 점에서 의미가 있다.",
   "Điều này có ý nghĩa vì đây là nghiên cứu chung."
  ],
  [
   "예비 조사라는 점에서 의미가 있다.",
   "Điều này có ý nghĩa vì đây là khảo sát sơ bộ."
  ]
 ],
 "-(으)ㄹ지라도": [
  [
   "어려울지라도 포기하지 않겠다.",
   "Dù khó khăn tôi cũng sẽ không bỏ cuộc."
  ],
  [
   "힘들지라도 포기하지 않겠다.",
   "Dù vất vả tôi cũng sẽ không bỏ cuộc."
  ],
  [
   "늦을지라도 포기하지 않겠다.",
   "Dù muộn tôi cũng sẽ không bỏ cuộc."
  ],
  [
   "손해를 볼지라도 포기하지 않겠다.",
   "Dù chịu thiệt tôi cũng sẽ không bỏ cuộc."
  ],
  [
   "실패할지라도 포기하지 않겠다.",
   "Dù thất bại tôi cũng sẽ không bỏ cuộc."
  ]
 ],
 "-에 관한": [
  [
   "교육에 관한 자료를 검토했다.",
   "Chúng tôi xem xét tài liệu về giáo dục."
  ],
  [
   "환경에 관한 자료를 검토했다.",
   "Chúng tôi xem xét tài liệu về môi trường."
  ],
  [
   "문화에 관한 자료를 검토했다.",
   "Chúng tôi xem xét tài liệu về văn hóa."
  ],
  [
   "인권에 관한 자료를 검토했다.",
   "Chúng tôi xem xét tài liệu về nhân quyền."
  ],
  [
   "복지에 관한 자료를 검토했다.",
   "Chúng tôi xem xét tài liệu về phúc lợi."
  ]
 ],
 "-을/를 바탕으로": [
  [
   "자료를 바탕으로 대안을 마련했다.",
   "Chúng tôi xây dựng phương án dựa trên tài liệu."
  ],
  [
   "통계를 바탕으로 대안을 마련했다.",
   "Chúng tôi xây dựng phương án dựa trên thống kê."
  ],
  [
   "경험을 바탕으로 대안을 마련했다.",
   "Chúng tôi xây dựng phương án dựa trên kinh nghiệm."
  ],
  [
   "사례를 바탕으로 대안을 마련했다.",
   "Chúng tôi xây dựng phương án dựa trên trường hợp thực tế."
  ],
  [
   "분석 결과를 바탕으로 대안을 마련했다.",
   "Chúng tôi xây dựng phương án dựa trên kết quả phân tích."
  ]
 ],
 "-(으)ㄴ 바에 따르면": [
  [
   "전문가가 밝힌 바에 따르면 피해가 크다.",
   "Theo tiết lộ của chuyên gia, thiệt hại rất lớn."
  ],
  [
   "정부가 발표한 바에 따르면 피해가 크다.",
   "Theo công bố của chính phủ, thiệt hại rất lớn."
  ],
  [
   "연구진이 조사한 바에 따르면 피해가 크다.",
   "Theo khảo sát của nhóm nghiên cứu, thiệt hại rất lớn."
  ],
  [
   "언론이 보도한 바에 따르면 피해가 크다.",
   "Theo tin báo chí, thiệt hại rất lớn."
  ],
  [
   "위원회가 확인한 바에 따르면 피해가 크다.",
   "Theo xác nhận của ủy ban, thiệt hại rất lớn."
  ]
 ],
 "-다고 보기 어렵다": [
  [
   "이 조치가 공정하다고 보기 어렵다.",
   "Khó có thể coi biện pháp này là công bằng."
  ],
  [
   "이 조치가 적절하다고 보기 어렵다.",
   "Khó có thể coi biện pháp này là phù hợp."
  ],
  [
   "이 조치가 합리적이다고 보기 어렵다.",
   "Khó có thể coi biện pháp này là hợp lý."
  ],
  [
   "이 조치가 효과적이다고 보기 어렵다.",
   "Khó có thể coi biện pháp này là hiệu quả."
  ],
  [
   "이 조치가 충분하다고 보기 어렵다.",
   "Khó có thể coi biện pháp này là đầy đủ."
  ]
 ],
 "-라는 근거": [
  [
   "이것이 최선의 대안이라는 근거가 없다.",
   "Không có căn cứ cho rằng đây là phương án tốt nhất."
  ],
  [
   "이것이 유일한 방법이라는 근거가 없다.",
   "Không có căn cứ cho rằng đây là cách duy nhất."
  ],
  [
   "이것이 사실이라는 근거가 없다.",
   "Không có căn cứ cho rằng đây là sự thật."
  ],
  [
   "이것이 원인이라는 근거가 없다.",
   "Không có căn cứ cho rằng đây là nguyên nhân."
  ],
  [
   "이것이 정답이라는 근거가 없다.",
   "Không có căn cứ cho rằng đây là đáp án đúng."
  ]
 ],
 "-(으)ㄴ/는 척하다": [
  [
   "그는 아는 척했다.",
   "Anh ấy giả vờ biết."
  ],
  [
   "그는 모르는 척했다.",
   "Anh ấy giả vờ không biết."
  ],
  [
   "그는 듣는 척했다.",
   "Anh ấy giả vờ lắng nghe."
  ],
  [
   "그는 자는 척했다.",
   "Anh ấy giả vờ ngủ."
  ],
  [
   "그는 괜찮은 척했다.",
   "Anh ấy giả vờ ổn."
  ]
 ],
 "-를 계기로": [
  [
   "이번 회의를 계기로 논의가 시작됐다.",
   "Cuộc họp này đã mở đầu cho cuộc thảo luận."
  ],
  [
   "이번 조사를 계기로 논의가 시작됐다.",
   "Cuộc khảo sát này đã mở đầu cho cuộc thảo luận."
  ],
  [
   "그 사건을 계기로 논의가 시작됐다.",
   "Sự việc đó đã mở đầu cho cuộc thảo luận."
  ],
  [
   "이번 발표를 계기로 논의가 시작됐다.",
   "Lần công bố này đã mở đầu cho cuộc thảo luận."
  ],
  [
   "그 대화를 계기로 논의가 시작됐다.",
   "Cuộc trò chuyện đó đã mở đầu cho cuộc thảo luận."
  ]
 ],
 "-(으)ㄴ/는 가운데": [
  [
   "논란이 계속되는 가운데 발표가 나왔다.",
   "Thông báo được đưa ra giữa lúc tranh cãi tiếp diễn."
  ],
  [
   "우려가 커지는 가운데 발표가 나왔다.",
   "Thông báo được đưa ra giữa lúc lo ngại gia tăng."
  ],
  [
   "의견이 엇갈리는 가운데 발표가 나왔다.",
   "Thông báo được đưa ra giữa lúc ý kiến trái chiều."
  ],
  [
   "긴장이 높아지는 가운데 발표가 나왔다.",
   "Thông báo được đưa ra giữa lúc căng thẳng gia tăng."
  ],
  [
   "협상이 진행되는 가운데 발표가 나왔다.",
   "Thông báo được đưa ra giữa lúc đàm phán đang diễn ra."
  ]
 ],
 "-에 입각하여": [
  [
   "원칙에 입각하여 판단해야 한다.",
   "Cần phán đoán dựa trên nguyên tắc."
  ],
  [
   "법률에 입각하여 판단해야 한다.",
   "Cần phán đoán dựa trên pháp luật."
  ],
  [
   "사실에 입각하여 판단해야 한다.",
   "Cần phán đoán dựa trên sự thật."
  ],
  [
   "증거에 입각하여 판단해야 한다.",
   "Cần phán đoán dựa trên bằng chứng."
  ],
  [
   "규정에 입각하여 판단해야 한다.",
   "Cần phán đoán dựa trên quy định."
  ]
 ],
 "-는 데 목적이 있다": [
  [
   "이 정책은 격차를 줄이는 데 목적이 있다.",
   "Chính sách này nhằm thu hẹp khoảng cách."
  ],
  [
   "이 정책은 참여를 늘리는 데 목적이 있다.",
   "Chính sách này nhằm tăng sự tham gia."
  ],
  [
   "이 정책은 권리를 보호하는 데 목적이 있다.",
   "Chính sách này nhằm bảo vệ quyền lợi."
  ],
  [
   "이 정책은 부담을 더는 데 목적이 있다.",
   "Chính sách này nhằm giảm gánh nặng."
  ],
  [
   "이 정책은 기회를 넓히는 데 목적이 있다.",
   "Chính sách này nhằm mở rộng cơ hội."
  ]
 ],
 "-(으)ㄴ 바 있다": [
  [
   "이 주제는 이미 검토한 바 있다.",
   "Chủ đề này đã từng được xem xét."
  ],
  [
   "이 주제는 이미 연구한 바 있다.",
   "Chủ đề này đã từng được nghiên cứu."
  ],
  [
   "이 주제는 이미 조사한 바 있다.",
   "Chủ đề này đã từng được khảo sát."
  ],
  [
   "이 주제는 이미 논의한 바 있다.",
   "Chủ đề này đã từng được thảo luận."
  ],
  [
   "이 주제는 이미 분석한 바 있다.",
   "Chủ đề này đã từng được phân tích."
  ]
 ],
 "-에 비추어": [
  [
   "관행에 비추어 결정했다.",
   "Quyết định được đưa ra dựa trên thông lệ."
  ],
  [
   "전례에 비추어 결정했다.",
   "Quyết định được đưa ra dựa trên tiền lệ."
  ],
  [
   "기준에 비추어 결정했다.",
   "Quyết định được đưa ra dựa trên tiêu chuẩn."
  ],
  [
   "법규에 비추어 결정했다.",
   "Quyết định được đưa ra dựa trên quy định pháp luật."
  ],
  [
   "상황에 비추어 결정했다.",
   "Quyết định được đưa ra dựa trên tình hình."
  ]
 ],
 "-과/와 맞물리다": [
  [
   "이 변화는 고령화와 맞물려 있다.",
   "Thay đổi này gắn liền với già hóa dân số."
  ],
  [
   "이 변화는 인구 감소와 맞물려 있다.",
   "Thay đổi này gắn liền với suy giảm dân số."
  ],
  [
   "이 변화는 경기 침체와 맞물려 있다.",
   "Thay đổi này gắn liền với suy thoái kinh tế."
  ],
  [
   "이 변화는 도시화와 맞물려 있다.",
   "Thay đổi này gắn liền với đô thị hóa."
  ],
  [
   "이 변화는 기술 발전과 맞물려 있다.",
   "Thay đổi này gắn liền với tiến bộ công nghệ."
  ]
 ],
 "-(으)ㄹ 법하다": [
  [
   "그 이야기를 들으면 놀랄 법하다.",
   "Nghe chuyện đó thì ngạc nhiên cũng dễ hiểu."
  ],
  [
   "그 이야기를 들으면 당황할 법하다.",
   "Nghe chuyện đó thì bối rối cũng dễ hiểu."
  ],
  [
   "그 이야기를 들으면 걱정할 법하다.",
   "Nghe chuyện đó thì lo lắng cũng dễ hiểu."
  ],
  [
   "그 이야기를 들으면 의심할 법하다.",
   "Nghe chuyện đó thì nghi ngờ cũng dễ hiểu."
  ],
  [
   "그 이야기를 들으면 화가 날 법하다.",
   "Nghe chuyện đó thì tức giận cũng dễ hiểu."
  ]
 ],
 "-을/를 매개로": [
  [
   "음악을 매개로 서로 소통했다.",
   "Chúng tôi giao lưu thông qua âm nhạc."
  ],
  [
   "영화를 매개로 서로 소통했다.",
   "Chúng tôi giao lưu thông qua điện ảnh."
  ],
  [
   "문학을 매개로 서로 소통했다.",
   "Chúng tôi giao lưu thông qua văn học."
  ],
  [
   "스포츠를 매개로 서로 소통했다.",
   "Chúng tôi giao lưu thông qua thể thao."
  ],
  [
   "예술을 매개로 서로 소통했다.",
   "Chúng tôi giao lưu thông qua nghệ thuật."
  ]
 ],
 "-을/를 존중하되": [
  [
   "의견을 존중하되 원칙은 지켜야 한다.",
   "Cần tôn trọng ý kiến nhưng vẫn phải giữ nguyên tắc."
  ],
  [
   "선택을 존중하되 원칙은 지켜야 한다.",
   "Cần tôn trọng lựa chọn nhưng vẫn phải giữ nguyên tắc."
  ],
  [
   "전통을 존중하되 원칙은 지켜야 한다.",
   "Cần tôn trọng truyền thống nhưng vẫn phải giữ nguyên tắc."
  ],
  [
   "입장을 존중하되 원칙은 지켜야 한다.",
   "Cần tôn trọng lập trường nhưng vẫn phải giữ nguyên tắc."
  ],
  [
   "개성을 존중하되 원칙은 지켜야 한다.",
   "Cần tôn trọng cá tính nhưng vẫn phải giữ nguyên tắc."
  ]
 ],
 "-(으)ㄴ 이상": [
  [
   "이미 약속한 이상 책임을 져야 한다.",
   "Một khi đã hứa thì phải chịu trách nhiệm."
  ],
  [
   "이미 결정한 이상 책임을 져야 한다.",
   "Một khi đã quyết định thì phải chịu trách nhiệm."
  ],
  [
   "이미 시작한 이상 책임을 져야 한다.",
   "Một khi đã bắt đầu thì phải chịu trách nhiệm."
  ],
  [
   "이미 동의한 이상 책임을 져야 한다.",
   "Một khi đã đồng ý thì phải chịu trách nhiệm."
  ],
  [
   "이미 수락한 이상 책임을 져야 한다.",
   "Một khi đã chấp nhận thì phải chịu trách nhiệm."
  ]
 ],
 "-라고 해서": [
  [
   "전문가라고 해서 항상 옳은 것은 아니다.",
   "Đâu phải cứ là chuyên gia thì luôn đúng."
  ],
  [
   "지도자라고 해서 항상 옳은 것은 아니다.",
   "Đâu phải cứ là lãnh đạo thì luôn đúng."
  ],
  [
   "교사라고 해서 항상 옳은 것은 아니다.",
   "Đâu phải cứ là giáo viên thì luôn đúng."
  ],
  [
   "의사라고 해서 항상 옳은 것은 아니다.",
   "Đâu phải cứ là bác sĩ thì luôn đúng."
  ],
  [
   "학자라고 해서 항상 옳은 것은 아니다.",
   "Đâu phải cứ là học giả thì luôn đúng."
  ]
 ],
 "-을/를 뒷받침하다": [
  [
   "자료가 이 주장을 뒷받침한다.",
   "Dữ liệu củng cố luận điểm này."
  ],
  [
   "자료가 이 가설을 뒷받침한다.",
   "Dữ liệu củng cố giả thuyết này."
  ],
  [
   "자료가 이 결론을 뒷받침한다.",
   "Dữ liệu củng cố kết luận này."
  ],
  [
   "자료가 이 설명을 뒷받침한다.",
   "Dữ liệu củng cố lời giải thích này."
  ],
  [
   "자료가 이 예측을 뒷받침한다.",
   "Dữ liệu củng cố dự đoán này."
  ]
 ],
 "-(으)ㄴ다고 해서": [
  [
   "많이 읽는다고 해서 바로 실력이 느는 것은 아니다.",
   "Đâu phải cứ đọc nhiều là năng lực tăng ngay."
  ],
  [
   "오래 공부한다고 해서 바로 실력이 느는 것은 아니다.",
   "Đâu phải cứ học lâu là năng lực tăng ngay."
  ],
  [
   "자주 듣는다고 해서 바로 실력이 느는 것은 아니다.",
   "Đâu phải cứ nghe thường xuyên là năng lực tăng ngay."
  ],
  [
   "많이 외운다고 해서 바로 실력이 느는 것은 아니다.",
   "Đâu phải cứ học thuộc nhiều là năng lực tăng ngay."
  ],
  [
   "책을 산다고 해서 바로 실력이 느는 것은 아니다.",
   "Đâu phải cứ mua sách là năng lực tăng ngay."
  ]
 ],
 "-을/를 조건으로": [
  [
   "참여를 조건으로 지원하기로 했다.",
   "Chúng tôi quyết định hỗ trợ với điều kiện phải tham gia."
  ],
  [
   "공개를 조건으로 지원하기로 했다.",
   "Chúng tôi quyết định hỗ trợ với điều kiện phải công khai."
  ],
  [
   "반환을 조건으로 지원하기로 했다.",
   "Chúng tôi quyết định hỗ trợ với điều kiện phải hoàn trả."
  ],
  [
   "복귀를 조건으로 지원하기로 했다.",
   "Chúng tôi quyết định hỗ trợ với điều kiện phải quay lại."
  ],
  [
   "협조를 조건으로 지원하기로 했다.",
   "Chúng tôi quyết định hỗ trợ với điều kiện phải hợp tác."
  ]
 ],
 "-을/를 감수하다": [
  [
   "위험을 감수하고 도전했다.",
   "Tôi chấp nhận rủi ro để thử sức."
  ],
  [
   "손해를 감수하고 도전했다.",
   "Tôi chấp nhận thiệt hại để thử sức."
  ],
  [
   "불편을 감수하고 도전했다.",
   "Tôi chấp nhận bất tiện để thử sức."
  ],
  [
   "비용을 감수하고 도전했다.",
   "Tôi chấp nhận chi phí để thử sức."
  ],
  [
   "비판을 감수하고 도전했다.",
   "Tôi chấp nhận chỉ trích để thử sức."
  ]
 ],
 "-(으)ㄹ망정": [
  [
   "실패할망정 양심은 지키겠다.",
   "Thà thất bại chứ tôi vẫn giữ lương tâm."
  ],
  [
   "손해를 볼망정 양심은 지키겠다.",
   "Thà chịu thiệt chứ tôi vẫn giữ lương tâm."
  ],
  [
   "비난을 받을망정 양심은 지키겠다.",
   "Thà bị chỉ trích chứ tôi vẫn giữ lương tâm."
  ],
  [
   "혼자 남을망정 양심은 지키겠다.",
   "Thà còn lại một mình chứ tôi vẫn giữ lương tâm."
  ],
  [
   "일을 그만둘망정 양심은 지키겠다.",
   "Thà nghỉ việc chứ tôi vẫn giữ lương tâm."
  ]
 ],
 "-에 지나지 않다": [
  [
   "그것은 추정에 지나지 않는다.",
   "Đó chẳng qua là ước tính."
  ],
  [
   "그것은 가정에 지나지 않는다.",
   "Đó chẳng qua là giả định."
  ],
  [
   "그것은 소문에 지나지 않는다.",
   "Đó chẳng qua là tin đồn."
  ],
  [
   "그것은 변명에 지나지 않는다.",
   "Đó chẳng qua là lời biện hộ."
  ],
  [
   "그것은 가설에 지나지 않는다.",
   "Đó chẳng qua là giả thuyết."
  ]
 ],
 "-을/를 혼동하다": [
  [
   "원인과 결과를 혼동하지 말자.",
   "Đừng nhầm lẫn nguyên nhân và kết quả."
  ],
  [
   "사실과 의견을 혼동하지 말자.",
   "Đừng nhầm lẫn sự thật và ý kiến."
  ],
  [
   "수단과 목적을 혼동하지 말자.",
   "Đừng nhầm lẫn phương tiện và mục đích."
  ],
  [
   "권리와 의무를 혼동하지 말자.",
   "Đừng nhầm lẫn quyền và nghĩa vụ."
  ],
  [
   "상관관계와 인과관계를 혼동하지 말자.",
   "Đừng nhầm lẫn tương quan và quan hệ nhân quả."
  ]
 ],
 "-(으)ㄴ들": [
  [
   "이제 와서 후회한들 무슨 소용이 있겠는가?",
   "Đến giờ có hối hận thì ích gì?"
  ],
  [
   "이제 와서 항의한들 무슨 소용이 있겠는가?",
   "Đến giờ có phản đối thì ích gì?"
  ],
  [
   "이제 와서 변명한들 무슨 소용이 있겠는가?",
   "Đến giờ có biện minh thì ích gì?"
  ],
  [
   "이제 와서 사과한들 무슨 소용이 있겠는가?",
   "Đến giờ có xin lỗi thì ích gì?"
  ],
  [
   "이제 와서 설명한들 무슨 소용이 있겠는가?",
   "Đến giờ có giải thích thì ích gì?"
  ]
 ],
 "-를 명분으로": [
  [
   "안보를 명분으로 규제를 강화했다.",
   "Họ siết chặt quy định với lý do an ninh."
  ],
  [
   "질서 유지를 명분으로 규제를 강화했다.",
   "Họ siết chặt quy định với lý do duy trì trật tự."
  ],
  [
   "효율화를 명분으로 규제를 강화했다.",
   "Họ siết chặt quy định với lý do nâng cao hiệu quả."
  ],
  [
   "비용 절감을 명분으로 규제를 강화했다.",
   "Họ siết chặt quy định với lý do cắt giảm chi phí."
  ],
  [
   "안전 확보를 명분으로 규제를 강화했다.",
   "Họ siết chặt quy định với lý do bảo đảm an toàn."
  ]
 ],
 "-을/를 전제하다": [
  [
   "이 제도는 신뢰를 전제한다.",
   "Chế độ này đòi hỏi phải có lòng tin."
  ],
  [
   "이 제도는 합의를 전제한다.",
   "Chế độ này đòi hỏi phải có đồng thuận."
  ],
  [
   "이 제도는 협력을 전제한다.",
   "Chế độ này đòi hỏi phải có hợp tác."
  ],
  [
   "이 제도는 동의를 전제한다.",
   "Chế độ này đòi hỏi phải có sự đồng ý."
  ],
  [
   "이 제도는 참여를 전제한다.",
   "Chế độ này đòi hỏi phải có sự tham gia."
  ]
 ],
 "-기 십상이다": [
  [
   "서두르면 넘어지기 십상이다.",
   "Vội vàng thì rất dễ ngã."
  ],
  [
   "서두르면 실수하기 십상이다.",
   "Vội vàng thì rất dễ mắc lỗi."
  ],
  [
   "서두르면 길을 잃기 십상이다.",
   "Vội vàng thì rất dễ lạc đường."
  ],
  [
   "서두르면 다치기 십상이다.",
   "Vội vàng thì rất dễ bị thương."
  ],
  [
   "서두르면 중심을 잃기 십상이다.",
   "Vội vàng thì rất dễ mất thăng bằng."
  ]
 ],
 "-다시피 하다": [
  [
   "요즘은 회사에서 살다시피 한다.",
   "Dạo này tôi gần như sống luôn ở công ty."
  ],
  [
   "요즘은 회사에서 밤을 새우다시피 한다.",
   "Dạo này tôi gần như thức trắng đêm ở công ty."
  ],
  [
   "요즘은 회사에서 매일 출근하다시피 한다.",
   "Dạo này tôi gần như ngày nào cũng đi làm ở công ty."
  ],
  [
   "요즘은 회사에서 끼니를 거르다시피 한다.",
   "Dạo này tôi gần như bỏ bữa ở công ty."
  ],
  [
   "요즘은 회사에서 잠을 못 자다시피 한다.",
   "Dạo này tôi gần như không ngủ được ở công ty."
  ]
 ],
 "-을/를 계기로": [
  [
   "이번 사건을 계기로 규정을 바꿨다.",
   "Sau sự việc lần này, chúng tôi đã đổi quy định."
  ],
  [
   "이번 사고를 계기로 규정을 바꿨다.",
   "Sau tai nạn lần này, chúng tôi đã đổi quy định."
  ],
  [
   "이번 회의를 계기로 규정을 바꿨다.",
   "Sau cuộc họp lần này, chúng tôi đã đổi quy định."
  ],
  [
   "이번 발표를 계기로 규정을 바꿨다.",
   "Sau buổi công bố lần này, chúng tôi đã đổi quy định."
  ],
  [
   "이번 조사를 계기로 규정을 바꿨다.",
   "Sau cuộc khảo sát lần này, chúng tôi đã đổi quy định."
  ]
 ],
 "-에 대비하여": [
  [
   "정전에 대비하여 훈련을 실시했다.",
   "Chúng tôi diễn tập để ứng phó với mất điện."
  ],
  [
   "폭설에 대비하여 훈련을 실시했다.",
   "Chúng tôi diễn tập để ứng phó với tuyết lớn."
  ],
  [
   "홍수에 대비하여 훈련을 실시했다.",
   "Chúng tôi diễn tập để ứng phó với lũ lụt."
  ],
  [
   "재난에 대비하여 훈련을 실시했다.",
   "Chúng tôi diễn tập để ứng phó với thiên tai."
  ],
  [
   "화재에 대비하여 훈련을 실시했다.",
   "Chúng tôi diễn tập để ứng phó với hỏa hoạn."
  ]
 ],
 "-(으)ㄴ/는 데 그치다": [
  [
   "보고서는 문제를 소개하는 데 그쳤다.",
   "Báo cáo chỉ dừng ở việc giới thiệu vấn đề."
  ],
  [
   "보고서는 문제를 나열하는 데 그쳤다.",
   "Báo cáo chỉ dừng ở việc liệt kê vấn đề."
  ],
  [
   "보고서는 문제를 설명하는 데 그쳤다.",
   "Báo cáo chỉ dừng ở việc giải thích vấn đề."
  ],
  [
   "보고서는 문제를 요약하는 데 그쳤다.",
   "Báo cáo chỉ dừng ở việc tóm tắt vấn đề."
  ],
  [
   "보고서는 문제를 지적하는 데 그쳤다.",
   "Báo cáo chỉ dừng ở việc chỉ ra vấn đề."
  ]
 ],
 "-에 투영되다": [
  [
   "작가의 경험이 소설에 투영되었다.",
   "Trải nghiệm của tác giả được phản ánh trong tiểu thuyết."
  ],
  [
   "작가의 경험이 시에 투영되었다.",
   "Trải nghiệm của tác giả được phản ánh trong bài thơ."
  ],
  [
   "작가의 경험이 영화에 투영되었다.",
   "Trải nghiệm của tác giả được phản ánh trong phim."
  ],
  [
   "작가의 경험이 작품에 투영되었다.",
   "Trải nghiệm của tác giả được phản ánh trong tác phẩm."
  ],
  [
   "작가의 경험이 그림에 투영되었다.",
   "Trải nghiệm của tác giả được phản ánh trong bức tranh."
  ]
 ],
 "-을/를 드러내다": [
  [
   "이 사례는 제도의 한계를 드러낸다.",
   "Ví dụ này cho thấy hạn chế của chế độ."
  ],
  [
   "이 사례는 제도의 모순을 드러낸다.",
   "Ví dụ này cho thấy mâu thuẫn của chế độ."
  ],
  [
   "이 사례는 제도의 문제점을 드러낸다.",
   "Ví dụ này cho thấy vấn đề của chế độ."
  ],
  [
   "이 사례는 제도 간의 차이를 드러낸다.",
   "Ví dụ này cho thấy khác biệt giữa các chế độ."
  ],
  [
   "이 사례는 제도의 불균형을 드러낸다.",
   "Ví dụ này cho thấy sự mất cân đối của chế độ."
  ]
 ],
 "-(으)ㄴ 듯이": [
  [
   "모두가 약속한 듯이 동시에 움직였다.",
   "Mọi người cùng di chuyển như thể đã hẹn trước."
  ],
  [
   "모두가 기다린 듯이 동시에 움직였다.",
   "Mọi người cùng di chuyển như thể đã chờ sẵn."
  ],
  [
   "모두가 준비한 듯이 동시에 움직였다.",
   "Mọi người cùng di chuyển như thể đã chuẩn bị."
  ],
  [
   "모두가 연습한 듯이 동시에 움직였다.",
   "Mọi người cùng di chuyển như thể đã tập trước."
  ],
  [
   "모두가 미리 계획한 듯이 동시에 움직였다.",
   "Mọi người cùng di chuyển như thể đã lên kế hoạch trước."
  ]
 ],
 "-에 근거하다": [
  [
   "사실에 근거하여 판단했다.",
   "Phán đoán được đưa ra dựa trên sự thật."
  ],
  [
   "자료에 근거하여 판단했다.",
   "Phán đoán được đưa ra dựa trên tài liệu."
  ],
  [
   "통계에 근거하여 판단했다.",
   "Phán đoán được đưa ra dựa trên thống kê."
  ],
  [
   "증거에 근거하여 판단했다.",
   "Phán đoán được đưa ra dựa trên bằng chứng."
  ],
  [
   "법률에 근거하여 판단했다.",
   "Phán đoán được đưa ra dựa trên pháp luật."
  ]
 ],
 "-과/와 상충하다": [
  [
   "이 결정은 원칙과 상충한다.",
   "Quyết định này mâu thuẫn với nguyên tắc."
  ],
  [
   "이 결정은 규정과 상충한다.",
   "Quyết định này mâu thuẫn với quy định."
  ],
  [
   "이 결정은 법률과 상충한다.",
   "Quyết định này mâu thuẫn với pháp luật."
  ],
  [
   "이 결정은 기존 정책과 상충한다.",
   "Quyết định này mâu thuẫn với chính sách hiện hành."
  ],
  [
   "이 결정은 현실과 상충한다.",
   "Quyết định này mâu thuẫn với thực tế."
  ]
 ],
 "-(으)ㄹ지언정": [
  [
   "질지언정 물러서지 않겠다.",
   "Thà thua chứ tôi không lùi bước."
  ],
  [
   "실패할지언정 물러서지 않겠다.",
   "Thà thất bại chứ tôi không lùi bước."
  ],
  [
   "손해를 볼지언정 물러서지 않겠다.",
   "Thà chịu thiệt chứ tôi không lùi bước."
  ],
  [
   "비난받을지언정 물러서지 않겠다.",
   "Thà bị chỉ trích chứ tôi không lùi bước."
  ],
  [
   "혼자 남을지언정 물러서지 않겠다.",
   "Thà còn lại một mình chứ tôi không lùi bước."
  ]
 ],
 "-은/는커녕": [
  [
   "여행은커녕 쉴 시간도 없다.",
   "Còn chẳng có thời gian nghỉ, nói gì đến du lịch."
  ],
  [
   "외식은커녕 쉴 시간도 없다.",
   "Còn chẳng có thời gian nghỉ, nói gì đến ăn ngoài."
  ],
  [
   "휴가는커녕 쉴 시간도 없다.",
   "Còn chẳng có thời gian nghỉ, nói gì đến nghỉ phép."
  ],
  [
   "산책은커녕 쉴 시간도 없다.",
   "Còn chẳng có thời gian nghỉ, nói gì đến đi dạo."
  ],
  [
   "운동은커녕 쉴 시간도 없다.",
   "Còn chẳng có thời gian nghỉ, nói gì đến tập thể dục."
  ]
 ],
 "-에 달려 있다": [
  [
   "성패는 우리의 준비에 달려 있다.",
   "Thành bại phụ thuộc vào sự chuẩn bị của chúng ta."
  ],
  [
   "성패는 우리의 실행력에 달려 있다.",
   "Thành bại phụ thuộc vào năng lực thực hiện của chúng ta."
  ],
  [
   "성패는 우리의 협력에 달려 있다.",
   "Thành bại phụ thuộc vào sự hợp tác của chúng ta."
  ],
  [
   "성패는 우리의 노력에 달려 있다.",
   "Thành bại phụ thuộc vào nỗ lực của chúng ta."
  ],
  [
   "성패는 우리의 판단에 달려 있다.",
   "Thành bại phụ thuộc vào phán đoán của chúng ta."
  ]
 ],
 "-기 나름이다": [
  [
   "그건 생각하기 나름이다.",
   "Điều đó tùy vào cách suy nghĩ."
  ],
  [
   "그건 해석하기 나름이다.",
   "Điều đó tùy vào cách diễn giải."
  ],
  [
   "그건 받아들이기 나름이다.",
   "Điều đó tùy vào cách tiếp nhận."
  ],
  [
   "그건 활용하기 나름이다.",
   "Điều đó tùy vào cách vận dụng."
  ],
  [
   "그건 사용하기 나름이다.",
   "Điều đó tùy vào cách sử dụng."
  ]
 ],
 "-을/를 전제로 하다": [
  [
   "이 계획은 주민의 신뢰를 전제로 한다.",
   "Kế hoạch này dựa trên tiền đề là có lòng tin của cư dân."
  ],
  [
   "이 계획은 주민의 협력을 전제로 한다.",
   "Kế hoạch này dựa trên tiền đề là có hợp tác của cư dân."
  ],
  [
   "이 계획은 주민의 참여를 전제로 한다.",
   "Kế hoạch này dựa trên tiền đề là có sự tham gia của cư dân."
  ],
  [
   "이 계획은 주민의 합의를 전제로 한다.",
   "Kế hoạch này dựa trên tiền đề là có đồng thuận của cư dân."
  ],
  [
   "이 계획은 주민의 동의를 전제로 한다.",
   "Kế hoạch này dựa trên tiền đề là có sự đồng ý của cư dân."
  ]
 ],
 "-을/를 간과하다": [
  [
   "위험을 간과해서는 안 된다.",
   "Không được bỏ qua rủi ro."
  ],
  [
   "부작용을 간과해서는 안 된다.",
   "Không được bỏ qua tác dụng phụ."
  ],
  [
   "차이를 간과해서는 안 된다.",
   "Không được bỏ qua khác biệt."
  ],
  [
   "한계를 간과해서는 안 된다.",
   "Không được bỏ qua hạn chế."
  ],
  [
   "비용을 간과해서는 안 된다.",
   "Không được bỏ qua chi phí."
  ]
 ],
 "-(으)ㄹ 뿐더러": [
  [
   "이 방식은 편리할뿐더러 안전하다.",
   "Cách này vừa tiện lợi vừa an toàn."
  ],
  [
   "이 방식은 저렴할뿐더러 안전하다.",
   "Cách này vừa rẻ vừa an toàn."
  ],
  [
   "이 방식은 간단할뿐더러 안전하다.",
   "Cách này vừa đơn giản vừa an toàn."
  ],
  [
   "이 방식은 효율적일뿐더러 안전하다.",
   "Cách này vừa hiệu quả vừa an toàn."
  ],
  [
   "이 방식은 실용적일뿐더러 안전하다.",
   "Cách này vừa thiết thực vừa an toàn."
  ]
 ],
 "-음을 인정하다": [
  [
   "자신이 잘못했음을 인정했다.",
   "Người đó thừa nhận mình đã làm sai."
  ],
  [
   "자신이 실수했음을 인정했다.",
   "Người đó thừa nhận mình đã mắc lỗi."
  ],
  [
   "자신이 부족했음을 인정했다.",
   "Người đó thừa nhận mình đã còn thiếu sót."
  ],
  [
   "자신이 성급했음을 인정했다.",
   "Người đó thừa nhận mình đã vội vàng."
  ],
  [
   "자신이 틀렸음을 인정했다.",
   "Người đó thừa nhận mình đã sai."
  ]
 ],
 "-을/를 토대로": [
  [
   "자료를 토대로 보고서를 작성했다.",
   "Chúng tôi viết báo cáo dựa trên tài liệu."
  ],
  [
   "연구를 토대로 보고서를 작성했다.",
   "Chúng tôi viết báo cáo dựa trên nghiên cứu."
  ],
  [
   "통계를 토대로 보고서를 작성했다.",
   "Chúng tôi viết báo cáo dựa trên thống kê."
  ],
  [
   "기록을 토대로 보고서를 작성했다.",
   "Chúng tôi viết báo cáo dựa trên hồ sơ."
  ],
  [
   "경험을 토대로 보고서를 작성했다.",
   "Chúng tôi viết báo cáo dựa trên kinh nghiệm."
  ]
 ],
 "-에 반하여": [
  [
   "규정에 반하여 행동했다.",
   "Họ đã hành động trái với quy định."
  ],
  [
   "원칙에 반하여 행동했다.",
   "Họ đã hành động trái với nguyên tắc."
  ],
  [
   "법률에 반하여 행동했다.",
   "Họ đã hành động trái với pháp luật."
  ],
  [
   "상식에 반하여 행동했다.",
   "Họ đã hành động trái với lẽ thường."
  ],
  [
   "합의 내용에 반하여 행동했다.",
   "Họ đã hành động trái với nội dung thỏa thuận."
  ]
 ],
 "-음을 시사하다": [
  [
   "이 결과는 한계가 있음을 시사한다.",
   "Kết quả này cho thấy có hạn chế."
  ],
  [
   "이 결과는 개선이 필요함을 시사한다.",
   "Kết quả này cho thấy cần cải thiện."
  ],
  [
   "이 결과는 문제가 있음을 시사한다.",
   "Kết quả này cho thấy có vấn đề."
  ],
  [
   "이 결과는 위험이 큼을 시사한다.",
   "Kết quả này cho thấy rủi ro lớn."
  ],
  [
   "이 결과는 효과가 있음을 시사한다.",
   "Kết quả này cho thấy có hiệu quả."
  ]
 ],
 "-(으)ㅁ을 보여 주다": [
  [
   "자료는 격차가 큼을 보여 준다.",
   "Dữ liệu cho thấy chênh lệch lớn."
  ],
  [
   "자료는 효과가 있음을 보여 준다.",
   "Dữ liệu cho thấy có hiệu quả."
  ],
  [
   "자료는 한계가 있음을 보여 준다.",
   "Dữ liệu cho thấy có giới hạn."
  ],
  [
   "자료는 차이가 없음을 보여 준다.",
   "Dữ liệu cho thấy không có khác biệt."
  ],
  [
   "자료는 위험이 높음을 보여 준다.",
   "Dữ liệu cho thấy rủi ro cao."
  ]
 ]
};
function renderGrammar(d){
  $('lessonGrammar').addEventListener('click',e=>{
    const b=e.target.closest('[data-read-example]');
    if(b)speak(b.dataset.readExample);
  });
  const core=d.grammar.filter(x=>x.stage!=='Ôn bài trước').length;
  $('lessonGrammar').innerHTML=`<div class="mr-sc-summary">${core} điểm ngữ pháp bài ${d.bai}${d.grammar.length>core?" + "+(d.grammar.length-core)+" cấu trúc ôn từ bài trước":""}. Các ví dụ minh họa cần được ôn với từ trong bài.</div><div class="mr-sc-grammar-list">${d.grammar.map(g=>`<article class="mr-sc-grammar-card"><div class="mr-sc-grammar-head"><strong class="mr-sc-formula" lang="ko">${esc(g.formula)}</strong><span>${esc(g.stage||'Trọng tâm')}</span></div><p><b>Ý nghĩa:</b> ${esc(g.meaning)}</p><p><b>Cách dùng:</b> ${esc(g.usage)}</p><p class="mr-sc-example"><b>Ví dụ:</b> ${lessonExampleMarkup(g.example)}</p><details class="leeMore"><summary>5 ví dụ luyện thêm</summary><ol>${(extraExamples[g.formula]||[]).map(([sentence,translation])=>`<li><span lang="ko">${esc(sentence)}</span><button type="button" data-read-example="${esc(sentence)}" aria-label="Nghe câu ${esc(sentence)}">🔊</button><details><summary>Xem nghĩa</summary><span lang="vi">${esc(translation)}</span></details></li>`).join('')}</ol></details>${g.reviewFrom?`<p class="mr-v6-review">Ôn từ ${esc(g.reviewFrom)}</p>`:''}</article>`).join('')}</div>`;
}
const symbols = Object.fromEntries(`한국🇰🇷 베트남🇻🇳 일본🇯🇵 중국🇨🇳 미국🇺🇸 영국🇬🇧 필리핀🇵🇭 독일🇩🇪 프랑스🇫🇷 호주🇦🇺 러시아🇷🇺 인도🇮🇳 인도네시아🇮🇩 말레이시아🇲🇾 태국🇹🇭 몽골🇲🇳 학생🧑‍🎓 대학교🏛️ 대학생🎓 학교🏫 병원🏥 은행🏦 사람👤 보기🔍 이👇 그👉 저👈 이름🏷️ 성함🏷️ 이메일📧 전화☎️ 제🙋 주소📍 회사원🧑‍💼 직업💼 주부🏠 선생님🧑‍🏫 공무원🏢 의사🧑‍⚕️ 약사💊 운전기사🚕 은행원🏦 학번🔢 학생증🪪 국적🌏 아니요🙅 네🙆 책📕 공책📓 연필✏️ 볼펜🖊️ 책상🗄️ 의자🪑 컴퓨터💻 시계🕰️ 사전📖 가방🎒 우산🌂 문🚪 창문🪟 안경👓 도서관📚 교실🏫 기숙사🛏️ 식당🍽️ 집🏠 차🍵 물💧 빵🍞 우유🥛 사과🍎 바나나🍌 커피☕ 밥🍚 김밥🍙 라면🍜 영화🎬 버스🚌 택시🚕 기차🚆 지하철🚇 자전거🚲 비행기✈️ 주방🍳 읽다📖 쓰다✍️ 먹다🥢 마시다🥤 듣다🎧 가다🚶 오다👣 자다😴 보다👀 공부하다📚 운동하다🏃 사다🛍️ 친구🫂 가족👨‍👩‍👧 아버지👨 어머니👩 규칙📋 공용👥 관리자🧑‍💼 조용하다🤫 정리하다🧹 초대하다💌 사용하다🛠️`.split(' ').map(s=>s.match(/^([가-힣]+)(.+)$/).slice(1)));
const themes = [
 [/안녕|반갑|뵙|chào/i,'👋'],[/국어|학과|영어|말|ngôn ngữ/,'💬'],[/시간|시각|giờ|phút/,'🕒'],[/음식|món ăn|nấu/,'🍲'],[/mua|bán|giá cả|chi phí|tiền/,'💰'],[/ngày|tháng|lịch|tuần/,'📅'],[/학교|học|đào tạo|giáo dục/,'🎓'],[/công việc|làm việc|việc làm/,'💼'],[/quy định|pháp luật|quyền/,'⚖️'],[/đánh giá|thống kê|dữ liệu|phân tích|số liệu/,'📊'],[/thông tin|báo cáo|tài liệu/,'📑'],[/trao đổi|thảo luận|ý kiến|nói/,'💬'],[/môi trường|khí hậu/,'🌱'],[/sức khỏe|bệnh/,'🩺'],[/điện thoại|gọi/,'📱'],[/kế hoạch|dự định|mục tiêu/,'🎯'],[/xe|đường|giao thông/,'🚦'],[/công nghệ|mạng/,'💻'],[/người|nhân viên/,'👥']
];
const topics='🌍 🏫 🌅 📆 ⏰ 🎨 🛍️ 🍱 🏡 👪 🌤️ ☎️ 🎂 🎸 🚇 🤝 📅 🛒 🏥 ✉️ 🚌 📱 🎬 🏖️ 🪞 🧳 🏞️ 🌆 🎯 🇰🇷 🛏️ 🗓️ 🩺 🏘️ 📦 🚦 🧾 💌 📷 📚 ⚖️ 🔄 💬 📰 🎤 🎧 👥 🤝 ⭐ 🕊️ 🏢 🧰 🧘 🌱 🌐 📝 🛍️ ⚙️ 📊 🎙️ 💻 🔎 ⚖️ 🚆 🏛️ 🤖 🌡️ 👴 ♻️ 📈 🤝 🎓 🎤 🧐 🌏 🔬 📑 🌐 📊 🤝 🧩 🔬 💬 📢 📖 🎓 🧭 💻 🪜 🎙️'.split(' ');
function visualCue(ko,vi,icon,topic){
 const cues=[
 [/mặt trời|nắng/,'☀️'],[/tuyết/,'❄️'],[/mưa/,'🌧️'],[/gió/,'🌬️'],[/lạnh/,'🥶'],[/nóng/,'🥵'],[/hoa quả|trái cây/,'🍎'],[/bánh/,'🍰'],[/mì/,'🍜'],[/rau/,'🥬'],[/thịt/,'🥩'],[/cá |con cá/,'🐟'],[/ áo/,'👕'],[/quần/,'👖'],[/giày/,'👟'],[/mũ/,'🧢'],[/tàu/,'🚆'],[/ô tô/,'🚙'],[/máy bay/,'✈️'],[/du lịch/,'🧳'],[/hộ chiếu/,'🛂'],[/sân bay/,'🛫'],[/bưu điện|gửi/,'📮'],[/địa chỉ|vị trí/,'📍'],[/bản đồ/,'🗺️'],[/nhà ở|phòng ở|nhà trọ/,'🏠'],[/phòng/,'🚪'],[/giường/,'🛏️'],[/chợ/,'🛒'],[/cửa hàng/,'🏪'],[/công ty/,'🏢'],[/ngân hàng/,'🏦'],[/bác sĩ/,'🧑‍⚕️'],[/thuốc/,'💊'],[/đau/,'🤕'],[/chạy/,'🏃'],[/bơi/,'🏊'],[/đi bộ/,'🚶'],[/ngủ/,'😴'],[/nghỉ/,'🛋️'],[/nghe nhạc|âm nhạc/,'🎶'],[/hát/,'🎤'],[/chụp ảnh/,'📷'],[/phim/,'🎬'],[/bóng đá/,'⚽'],[/vui|cười/,'😄'],[/buồn/,'😢'],[/lo lắng/,'😟'],[/yêu thích|tình yêu/,'❤️'],[/sinh nhật/,'🎂'],[/quà/,'🎁'],[/bạn bè/,'🫂'],[/gia đình/,'👪'],[/trẻ em/,'🧒'],[/giáo viên/,'🧑‍🏫'],[/sinh viên/,'🧑‍🎓'],[/thi cử|kỳ thi/,'📝'],[/sách /,'📚'],[/đọc/,'📖'],[/viết/,'✍️'],[/nghe/,'🎧'],[/hỏi/,'❓'],[/trả lời/,'💬'],[/tìm|nghiên cứu/,'🔬'],[/tăng/,'📈'],[/giảm/,'📉'],[/so sánh|công bằng/,'⚖️'],[/xung đột|tranh cãi/,'⚡'],[/hợp tác|thỏa thuận|đồng ý/,'🤝'],[/phát triển|tiến bộ/,'🌱'],[/thay đổi/,'🔄'],[/kết nối/,'🔗'],[/bảo vệ|an toàn/,'🛡️'],[/nguy cơ|rủi ro|cảnh báo/,'⚠️'],[/chiến lược/,'♟️'],[/giải pháp|ý tưởng/,'💡'],[/thất bại/,'❌'],[/thành công/,'🏆'],[/văn hóa/,'🏛️'],[/quản lý/,'📋'],[/toàn cầu|thế giới/,'🌍'],[/chính sách|chính phủ/,'🏛️'],[/nhóm/,'👥'],[/kết quả/,'📊'],[/tài liệu|đơn từ/,'📄'],[/kiểm tra|xác nhận/,'✅'],[/cấm/,'🚫'],[/bắt đầu/,'▶️'],[/kết thúc/,'🏁'],[/trước/,'⬅️'],[/sau/,'➡️']
 ];
 const symbol=symbols[ko.split('=')[0].trim()]||cues.find(([r])=>r.test(' '+vi.toLowerCase()+' '))?.[1]||icon;
 const hue=Array.from(ko).reduce((h,x)=>(h*31+x.codePointAt(0))%360,0);
 const code=[...(symbol||topic)].map(c=>c.codePointAt(0));
 const flag=code.length===2&&code.every(x=>x>=127462&&x<=127487);
 const glyph=flag?'<img width="94" height="68" style="object-fit:contain" alt="'+esc(symbol||topic)+'" src="https://flagcdn.com/w160/'+code.map(c=>String.fromCharCode(c-127462+97)).join('')+'.png">':esc(symbol||topic);
 return '<span role="img" aria-label="'+(symbol?'Gợi ý bằng hình':'Chủ đề bài')+'" style="display:grid;place-items:center;width:132px;height:112px;border-radius:41% 59% 51% 49%;background:hsl('+hue+' 82% 90%)">'+glyph+'</span>';
}
function renderVocab(d){
 const box=$('lessonVocab'), hint=$('lessonVocabHint');
 const cards=d.vocab.filter(([ko,vi])=>ko&&vi);
 const n=cards.length,key='mrlee.deck.v1.'+d.cap+'.'+d.bai;
 $('lessonVocabHeading').textContent='Bài '+d.bai+' · '+d.title;
 if(!n){hint.textContent='Chưa có từ vựng.';return}
 let done=0,save=true;
 try{const k=Number(localStorage.getItem(key));if(Number.isInteger(k)&&k>=0&&k<=n)done=k}catch{save=false}
 let i=Math.min(done,n-1), flipped=false;
let review=null;
 function reviewBatch(){
 const start=Math.floor((done-1)/10)*10;
 const group=cards.slice(start,done);
 const shuffle=list=>{for(let j=list.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[list[j],list[k]]=[list[k],list[j]]}return list};
 const queue=shuffle([...group]),total=queue.length;
 let tries=0;
 function ask(){
 if(!queue.length){review=null;draw();box.querySelector('[role=status]').textContent='✓ Đã ôn '+total+' từ trong '+tries+' lượt.'+(done===n?' Hoàn thành bài!':'');return}
 const [word,answer]=queue[0];
 const others=[...new Set([...group,...cards].map(x=>x[1]).filter(v=>v!==answer))];
 const options=shuffle([answer,...shuffle(others.slice(0,Math.max(3,group.length))).slice(0,3)]);
 box.innerHTML='<div class="leeDeck"><h4>Ôn nhanh · '+(total-queue.length+1)+' / '+total+'</h4><p>Chọn nghĩa đúng của <strong lang="ko">'+esc(word)+'</strong></p>'+options.map((v,k)=>'<button type="button" data-choice="'+k+'" style="display:block;width:100%;margin-bottom:8px;white-space:normal">'+esc(v)+'</button>').join('')+'<p role="status"></p></div>';
 review=b=>{
 if(!b.hasAttribute('data-choice'))return;
 tries++;
 if(options[Number(b.dataset.choice)]!==answer){b.disabled=true;box.querySelector('[role=status]').textContent='Chưa đúng. Hãy chọn lại nhé.';return}
 queue.shift();ask();
 };
 }
 ask();
 }
 function draw(){
 const [ko,vi]=cards[i], icon=symbols[ko.split('=')[0].trim()]||themes.find(([r])=>r.test(ko+' '+vi))?.[1];
 const picture=icon||topics[(d.cap-1)*15+d.bai-1]||'📚';
 hint.textContent='Lật thẻ để xem nghĩa. Chọn “Đã thuộc” để mở từ tiếp theo.'+(save?'':' Không thể lưu tiến độ trên thiết bị này.');
 box.innerHTML=`<div class="leeDeck" data-no-tts data-no-audio-plus><div class="leeRow"><span>Thẻ ${i+1} / ${n}</span><span>${done===n?'✓ Hoàn thành':done+' từ đã thuộc'}</span></div>
 <progress value="${done}" max="${n}" aria-label="Số từ đã thuộc"></progress>
 <button class="leeFace" type="button" data-act="flip" aria-pressed="${flipped}">
 ${visualCue(ko,vi,icon,picture)}
 <strong class="mr-sc-vocab-word" lang="ko">${esc(ko)}</strong>
 <span>${flipped?esc(vi):'Chạm để xem nghĩa'}</span>
 <small>${flipped?'Lật lại':'↻'}</small></button>
 <div class="leeRow"><button data-act="prev" ${!i?'disabled':''}>← Ôn lại</button>
 <button data-act="listen">🔊 Nghe 0,85×</button>
 <button class="leeNext" data-act="next" ${i===done&&!flipped?'disabled':''}>${i<done?(i===n-1?'Ôn từ đầu':'Tiếp →'):(i===n-1?'Đã thuộc ✓':'Đã thuộc →')}</button></div>
 <div role="status">${i===done&&!flipped?'🔒 Lật thẻ trước khi xác nhận đã thuộc.':done===n?'Bạn đã học hết từ vựng bài này.':''}</div></div>`;
 }
 box.onclick=e=>{
 if(review){const choice=e.target.closest('[data-choice]');if(choice&&!choice.disabled)review(choice);return}
 const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
 const a=b.dataset.act;
 if(a==='listen'){
 const status=box.querySelector('[role=status]');
 if(!window.speechSynthesis){status.textContent='Trình duyệt chưa hỗ trợ đọc tiếng Hàn.';return}
 speechSynthesis.cancel();
 const u=new SpeechSynthesisUtterance(cards[i][0].replace(/[=~\/·]+/g,', ').replace(/^, /,''));
 u.lang='ko-KR';u.rate=.85;
 u.onerror=ev=>{if(!['canceled','interrupted'].includes(ev.error))status.textContent='Không phát được. Hãy kiểm tra giọng tiếng Hàn trên thiết bị.'};
 speechSynthesis.speak(u);return;
 }
 window.speechSynthesis?.cancel();
 if(a==='flip')flipped=!flipped;
 else{
 if(a==='prev'){if(!i)return;i--}
 else if(i<done)i=(i+1)%n;
 else{
 if(!flipped)return;
 done=i+1;
 try{localStorage.setItem(key,String(done))}catch{save=false}
 if(done<n)i++;
 flipped=false;if(done%10===0||done===n){reviewBatch();return}
 }
 flipped=false;
 }
 draw();box.querySelector('.leeFace').focus({preventScroll:true});
 };
 draw();
}
let recorder=null,parts=[],activeAudio=null;
async function toggleRecord(btn,play){
  if(recorder&&recorder.state==='recording'){
    recorder.stop();btn.textContent='🎙️ Ghi âm';return;
  }
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){alert('Trình duyệt không hỗ trợ ghi âm hoặc chưa cấp quyền micro (yêu cầu HTTPS).');return;}
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    recorder=new MediaRecorder(stream);parts=[];play.hidden=true;
    recorder.ondataavailable=e=>{if(e.data?.size)parts.push(e.data);};
    recorder.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(activeAudio)URL.revokeObjectURL(activeAudio);activeAudio=URL.createObjectURL(new Blob(parts,{type:recorder.mimeType||'audio/webm'}));play.src=activeAudio;play.hidden=false;};
    recorder.start();btn.textContent='⏹ Dừng ghi âm';
  }catch(err){alert(`Không thể sử dụng micro: ${err?.message||'Vui lòng cấp quyền.'}`);}
}
function renderSpeaking(d,samples){
  // Compact lesson speaking cards: one real MP3 player + browser TTS fallback +
  // optional local recording. The global listening enhancer opts out only here
  // to avoid duplicating speed/play/replay controls next to native audio.
  const host=$('lessonSpeak');
  host.innerHTML=`<div class="mr-v5-speaking-list">${samples.map((s,i)=>`
    <article class="mr-v5-speaking-card mr-v5-speaking" data-no-audio-plus data-no-tts>
      <div class="mr-v5-sentence">
        <div class="mr-v5-sentence-meta"><span class="mr-v5-sentence-number">Câu ${i+1}</span>
          <small>${esc(s.sourceLabel)}</small></div>
        <p class="mr-v5-sentence-ko mr-new-korean" lang="ko">${esc(s.ko)}</p>
        <p class="mr-v5-sentence-vi" lang="vi">${esc(s.vi)}</p>
      </div>
      <div class="mr-v5-speak-tools">
        <div class="mr-v5-audio-group">
          <span class="mr-v5-tool-label">🎧 Nghe mẫu tiếng Hàn</span>
          <audio controls preload="metadata" class="mr-v5-audio-main"
            data-mrlee-pro-file="${i}" src="${esc(s.audio)}"
            aria-label="MP3 câu nghe ${i+1}"></audio>
          <span class="mr-v5-audio-error" data-mrlee-pro-error="${i}" role="status"></span>
        </div>
        <div class="mr-v5-actions">
          <button class="mr-new-btn mr-v5-fallback" data-play="${i}" type="button"
            aria-label="Nghe giọng trình duyệt câu ${i+1}">🗣️ Giọng dự phòng</button>
          <button class="mr-new-btn mr-v5-record" data-record="${i}" type="button"
            aria-label="Ghi âm câu ${i+1}">🎙️ Ghi âm</button>
        </div>
        <audio data-audio="${i}" controls hidden class="mr-v5-recording"
          aria-label="Nghe lại bản ghi âm câu ${i+1}"></audio>
      </div>
    </article>`).join('')}</div>`;
  host.querySelectorAll('[data-mrlee-pro-file]').forEach(a=>{
    a.addEventListener('error',()=>{
      const status=host.querySelector(`[data-mrlee-pro-error="${a.dataset.mrleeProFile}"]`);
      if(status)status.textContent='MP3 chưa tải được. Có thể dùng giọng dự phòng.';
    });
  });
  // Delegation preserves all ten TTS and recording actions even as UI changes.
  host.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.hasAttribute('data-play'))speak(samples[Number(button.dataset.play)].ko);
    if(button.hasAttribute('data-record')){
      const player=host.querySelector(`[data-audio="${button.dataset.record}"]`);
      toggleRecord(button,player);
    }
  });
  $('lessonSpeakingLink').href=`luyen-noi-tinh-diem.html?task=${encodeURIComponent(findRoadmap(d.cap,d.bai).id)}`;
}
function renderQuiz(d,questions){
  const key=`mrlee.v6.quiz.${d.cap}.${d.bai}`;
  const container=$('lessonQuestion'),answers=$('lessonAnswers'),feedback=$('lessonFeedback'),next=$('lessonNext');
  const heading=document.createElement('p');heading.className='mr-new-quizhead';container.before(heading);
  let qi=0,correct=0,answered=false,run=0;
  try{run=Number(localStorage.getItem(`mrlee.v6.run.${d.cap}.${d.bai}`)||0);}catch{}
  let activeQuestions=questions;
  $('lessonPracticeHint').textContent='4 trắc nghiệm từ vựng + 2 viết từ tiếng Hàn + 2 hiểu câu mẫu + 2 ngữ pháp. Mỗi lượt luyện sẽ lấy bộ từ khác; không dùng nội dung bài sau.';
  const draw=()=>{
    if(qi===10){
      container.textContent='Đã hoàn thành!';answers.innerHTML='';heading.textContent='Hoàn thành 10/10 câu';feedback.className='mr-new-feedback';feedback.textContent=`Bạn đúng ${correct}/10 câu (${correct*10}%).`;
      next.disabled=false;next.textContent='Làm lại';next.onclick=()=>{qi=0;correct=0;run++;try{localStorage.setItem(`mrlee.v6.run.${d.cap}.${d.bai}`,String(run));}catch{}activeQuestions=buildQuestions(d,run);draw();};
      try{localStorage.setItem(key,String(Math.max(correct,Number(localStorage.getItem(key)||0))));}catch{}
      return;
    }
    answered=false;const q=activeQuestions[qi];heading.textContent=`Bài ${d.bai} · Câu ${qi+1}/10 · ${q.label} · Đúng ${correct}`;container.textContent=q.prompt;
    answers.replaceChildren();feedback.textContent='';feedback.className='';next.disabled=true;next.textContent='Câu tiếp theo →';next.onclick=()=>{qi++;draw();};
    const grade=value=>{if(answered||!String(value).trim())return;answered=true;const ok=normalize(value)===normalize(q.correct);if(ok)correct++;answers.querySelectorAll('button,input').forEach(el=>el.disabled=true);feedback.textContent=(ok?'✓ Đúng. ':'✗ Chưa chính xác. ')+`Đáp án: ${q.correct}. ${q.help}`;feedback.className=`mr-new-feedback${ok?'':' error'}`;next.disabled=false;};
    if(q.type==='choice')q.options.forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.className='mr-new-btn';b.textContent=`${String.fromCharCode(65+i)}. ${x}`;b.onclick=()=>grade(x);answers.append(b);});
    else{const inp=document.createElement('input');inp.className='mr-new-input';inp.lang='ko';inp.placeholder='Nhập từ tiếng Hàn';const b=document.createElement('button');b.type='button';b.className='mr-new-btn primary';b.textContent='Kiểm tra';b.onclick=()=>grade(inp.value);inp.onkeydown=e=>{if(e.key==='Enter')grade(inp.value);};answers.append(inp,b);}
  };draw();
}
function renderWorkbook(d,units){
  const target=$('lessonWorkbook');
  if(!target)return;
  const profile=(()=>{try{return localStorage.getItem('MRLEE.PRO.PROFILE')||'hocvien-001'}catch{return 'hocvien-001'}})();
  let progress={};try{progress=JSON.parse(localStorage.getItem(`MRLEE.PRO.WORKBOOK.${profile}.${d.cap}.${d.bai}`)||'{}')}catch{}
  target.innerHTML=units.map((ex,i)=>{
    const done=progress[ex.id];
    const url=`mrlee-bai-tap-pro.html?cap=${d.cap}&bai=${d.bai}&tap=${i+1}`;
    return `<a class="mr-new-btn" href="${url}" style="display:block;text-align:left;padding:12px;min-width:170px;max-width:100%;white-space:normal">${i+1}. ${esc(ex.title)}<br><small>${ex.questions.length} câu · ${done?`Điểm tốt nhất ${done.best}/6`:'Chưa làm'}</small></a>`;
  }).join('');
}

function showLesson(){
  const d=findData(cap,bai),u=findRoadmap(cap,bai);
  if(!d||!u){$('lessonIntro').textContent='Bài học không tồn tại. Vui lòng chọn bài hợp lệ.';return;}
  const samples=lessonSentences(d),units=PRO_LESSONS[`${d.cap}-${String(d.bai).padStart(2,'0')}`]?.exercises||[];
  if(samples.length!==10||units.length!==15||units.some(x=>x.questions.length!==6)){$('lessonIntro').textContent='Thiếu dữ liệu 10 câu nghe hoặc 15 bộ × 6 câu.';return;}
  // Kiểm tra chủ động trước khi hiển thị nội dung cho học viên.
  if(samples.some(x=>x.sourceOrdinal>d.ordinal)){throw Error('Phát hiện nội dung vượt bài.');}
  document.title=`${levelName} · Bài ${bai}: ${u.title} | Tiếng Hàn Mr Lee`;
  $('lessonTitle').textContent=`${levelName} · Bài ${bai}: ${u.title}`;
  $('lessonIntro').textContent=u.goal;
  import('./learning-tracker.js').then(({recordEvent}) => recordEvent('lesson', `Cấp ${cap} · Bài ${bai}`, u.title)).catch(error => console.warn('Lịch sử học:', error.code));
  $('lessonContent').classList.remove('mr-new-hidden');$('lessonCards').classList.add('mr-new-hidden');
  $('lessonTip').textContent=LEVEL_TIPS[cap];renderGrammar(d);renderVocab(d);renderSpeaking(d,samples);renderWorkbook(d,units);
  $('lessonContentNote').textContent=cap<=2?'Từ vựng và ngữ pháp dựa trên văn bản giáo trình Mr Lee cung cấp; các mục đang tiếp tục được hiệu đính.':'Nội dung Trung–Cao cấp: từ trọng tâm theo chủ đề và từ mở rộng theo cấp; biên soạn độc lập theo khung 6 cấp. Ví dụ, sắc thái từ và bài tập cần giáo viên thẩm định trước khi sử dụng chính thức.';
  const earned=$('lessonEarned');if(earned)earned.textContent='⭐ Bài học này có 15 bộ Workbook, mỗi bộ đạt 4–6/6 nhận 4–6 điểm Spark. Qua 2 bộ đạt khác nhau, thưởng +3 điểm hoàn thành bài trong tuần. Chỉ cộng khi máy chủ chấm và không cộng lặp.';
  $('lessonReturn').href=`hoc-theo-bai.html?cap=${cap}`;
  $('lessonOldLink').href=u.lessonUrl||'lo-trinh-1-6.html';
  const next=bai<15?{cap,bai:bai+1}:cap<6?{cap:cap+1,bai:1}:null;
  if(next){$('lessonNextLesson').href=`hoc-theo-bai.html?cap=${next.cap}&bai=${next.bai}`;}else{$('lessonNextLesson').textContent='Hoàn thành 6 cấp';$('lessonNextLesson').href='hoc-tieng-han.html';}
}
$('levelButtons').innerHTML=LEVELS.map(l=>`<a class="mr-new-btn ${l.level===cap?'primary':''}" href="hoc-theo-bai.html?cap=${l.level}">${esc(l.name)}</a>`).join('');
listLessons();if(bai)showLesson();
// Xuất cho kiểm thử tự động về thứ tự bài và giới hạn dữ liệu.
export { lessonSentences, lessonVocabulary, buildQuestions, findData };
