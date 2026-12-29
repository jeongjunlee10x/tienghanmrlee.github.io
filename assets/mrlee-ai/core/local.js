// Exact phrases and published lesson vocabulary only. Never invent a translation
// for arbitrary prose; the online model is used only when necessary.
const common=[
 ['안녕하세요','Xin chào (lịch sự).'],['안녕','Chào (thân mật).'],
 ['감사합니다','Cảm ơn (trang trọng).'],['고맙습니다','Cảm ơn (lịch sự).'],
 ['죄송합니다','Xin lỗi (trang trọng).'],['미안합니다','Xin lỗi (lịch sự).'],
 ['안녕히 가세요','Tạm biệt (nói với người rời đi).'],
 ['안녕히 계세요','Tạm biệt (nói với người ở lại).'],
 ['괜찮아요','Không sao / ổn ạ.'],['네','Vâng / có.'],['아니요','Không ạ.'],
 ['만나서 반갑습니다','Rất vui được gặp bạn.'],['잘 지냈어요?','Bạn vẫn khỏe chứ?'],
 ['잘 먹겠습니다','Tôi xin phép ăn / cảm ơn vì bữa ăn (trước khi ăn).'],
 ['잘 먹었습니다','Cảm ơn vì bữa ăn (sau khi ăn).'],['얼마예요?','Bao nhiêu tiền?'],
 ['화장실이 어디예요?','Nhà vệ sinh ở đâu?'],['이해했어요','Tôi đã hiểu.'],
 ['모르겠어요','Tôi không biết / chưa hiểu.'],['다시 말해 주세요','Xin hãy nói lại.'],
 ['한국어를 공부합니다','Tôi học tiếng Hàn.'],['저는 학생입니다','Tôi là học sinh/sinh viên.'],
 ['학교에 갑니다','Tôi đi đến trường.'],['사랑해요','Tôi yêu bạn.']
].map(([ko,vi])=>({ko,vi,source:'Mẫu câu cơ bản MR LEE'}));
const norm=s=>String(s||'').normalize('NFC').toLowerCase().replace(/[?!！。.!]+$/g,'').replace(/\s+/g,' ').trim();
const strip=s=>norm(s).replace(/^(?:dịch(?: sang tiếng (?:hàn|việt))?|nghĩa của|từ vựng|giải nghĩa)\s*[:：]?\s*/i,'').replace(/\s+(?:nghĩa là gì|là gì|tiếng (?:hàn|việt)(?: là gì)?|giải thích ngắn gọn)[?!. ]*$/i,'').replace(/^["“']|["”']$/g,'').trim();
const render=items=>({answer:items.map(x=>x.ko+' — '+x.vi+'\nNguồn: '+x.source).join('\n\n'),korean:items[0]?.ko||'',source:'local'});
let lessonIndex;
async function lessons(){
 if(!lessonIndex)lessonIndex=Promise.all([import('../../../mrlee-sc-lesson-data.js'),import('../../../mrlee-advanced-lesson-data.js')]).then(([s,a])=>{
  const rows=[];for(const l of [...s.SC_LESSONS,...a.ADVANCED_LESSONS]){
   const source='Giáo trình MR LEE · Cấp '+l.cap+' · Bài '+l.bai+' · '+(l.title||'');
   for(const v of l.vocab||[])if(Array.isArray(v)&&v[0]&&v[1])rows.push({ko:String(v[0]),vi:String(v[1]),source});
   for(const g of l.grammar||[])if(g.formula&&g.meaning)rows.push({ko:String(g.formula),vi:[g.meaning,g.usage,g.example].filter(Boolean).join(' · '),source});
  }return rows;
 }).catch(()=>[]);
 return lessonIndex;
}
// A narrow, verified answer for a common elementary question. Restrict the
// match to explicit comparisons, not translations or exercises with other text.
function basicParticleComparison(mode,text){
 if(!['tutor','grammar','lookup'].includes(mode))return null;
 const question=norm(text);
 if(!/^(?:phân biệt|so sánh|sự khác biệt giữa)\s+(?:은\s*[/·,]\s*는|이\s*[/·,]\s*가)\s+(?:và|với)\s+(?:은\s*[/·,]\s*는|이\s*[/·,]\s*가)(?:\s+(?:bằng|với|kèm|cho)\s+(?:(?:hai|2|một|1)\s+)?ví dụ(?:\s+tiếng hàn)?|\s+như thế nào)?$/.test(question)||!question.includes('은')||!question.includes('이'))return null;
 return {answer:'은/는 và 이/가\n\n• 은/는: đánh dấu chủ đề của câu, thường để nói về điều đã biết hoặc đối chiếu. Có 받침 dùng 은 (책은, 학생은); không có 받침 dùng 는 (저는, 학교는).\n• 이/가: đánh dấu chủ ngữ, thường dùng khi xác định ai/cái gì thực hiện hành động hoặc đưa thông tin mới. Có 받침 dùng 이 (책이, 학생이); không có 받침 dùng 가 (학교가).\n\nVí dụ 1: 누가 왔어요? 민수가 왔어요. — Ai đã đến? Minsu đã đến. 가 xác định chủ ngữ được hỏi.\nVí dụ 2: 민수는 한국어를 공부해요. — Còn Minsu thì học tiếng Hàn. 는 đặt Minsu làm chủ đề.\n\nLưu ý: Sự khác nhau giữa hai nhóm là chức năng và ngữ cảnh, không đơn giản là điều đã biết/mới. Cả hai nhóm đều có dạng dành cho từ có và không có 받침.\nNguồn: kiến thức ngữ pháp tiếng Hàn cơ bản MR LEE.',korean:'누가 왔어요? 민수가 왔어요. 민수는 한국어를 공부해요.',source:'local'};
}
export async function localAnswer(mode,text){
 const verified=basicParticleComparison(mode,text);if(verified)return verified;
 if(!['lookup','translate','vocabulary','grammar','tutor'].includes(mode))return null;
 const explicit=mode!=='tutor'&&mode!=='grammar'||/nghĩa là gì|là gì|^dịch|^giải nghĩa/i.test(text);
 if(!explicit)return null;
 // A short explanatory suffix after the actual term is OK, but unrelated
 // instructions are never silently discarded to produce a misleading answer.
 const candidate=strip(text.replace(/\s*[.!?]\s*Giải thích ngắn gọn[.!?]?\s*$/i,''));
 if(!candidate||candidate.length>90)return mode==='lookup'?{answer:'Hãy nhập một từ hoặc mẫu câu ngắn để tra cứu giáo trình.',korean:'',source:'local'}:null;
 let exact=common.filter(x=>norm(x.ko)===candidate||norm(x.vi.replace(/\s*\(.+\)\.?$/,''))===candidate);
 if(exact.length)return render(exact.slice(0,4));
 const rows=await lessons();
 exact=rows.filter(x=>norm(x.ko)===candidate||norm(x.vi)===candidate);
 if(exact.length)return render(exact.slice(0,4));
 if(mode!=='lookup')return null;
 const matches=rows.filter(x=>norm(x.ko).includes(candidate)||norm(x.vi).includes(candidate)).slice(0,6);
 return matches.length?{...render(matches),answer:'Các mục liên quan trong giáo trình (không phải đáp án AI suy diễn):\n\n'+render(matches).answer}:{answer:'Không tìm thấy từ hoặc mẫu câu phù hợp. Thử từ khóa ngắn hơn, hoặc chọn Trợ giảng AI để hỏi câu tự do.',korean:'',source:'local'};
}
