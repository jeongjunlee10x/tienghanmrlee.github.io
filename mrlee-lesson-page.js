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
function speak(ko){window.LeeListen.say(ko)}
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
// Exact, lesson-specific filenames from MRLEE_AUDIO/catalog.json.
const vocabularyFiles={
 "L101A05": "v0001_9d02a0925.mp3",
 "L101A06": "v0002_7060b8182.mp3",
 "L101A07": "v0003_67cf5a9cc.mp3",
 "L101A08": "v0004_b97ca5219.mp3",
 "L101A09": "v0005_a899358be.mp3",
 "L101A10": "v0006_285211dc8.mp3",
 "L102A05": "v0001_76e35a6c0.mp3",
 "L102A06": "v0002_f28d0ebbd.mp3",
 "L102A07": "v0003_336e4ea72.mp3",
 "L102A08": "v0004_b4eae93cc.mp3",
 "L102A09": "v0005_4d708cc32.mp3",
 "L102A10": "v0006_b2e974cc1.mp3",
 "L103A05": "v0001_07b0053aa.mp3",
 "L103A06": "v0002_fbe22f82a.mp3",
 "L103A07": "v0003_d6d79a546.mp3",
 "L103A08": "v0004_1363c5613.mp3",
 "L103A09": "v0005_1aad04289.mp3",
 "L103A10": "v0006_0df40933b.mp3",
 "L104A03": "v0001_2f04e2df9.mp3",
 "L104A04": "v0002_277ee3bba.mp3",
 "L104A05": "v0003_a31c4e6b5.mp3",
 "L104A06": "v0004_d4227fa55.mp3",
 "L104A07": "v0005_96d9581bf.mp3",
 "L104A08": "v0007_a29dda1c4.mp3",
 "L104A09": "v0008_f2939e312.mp3",
 "L104A10": "v0009_8a2f623b7.mp3",
 "L105A04": "v0001_1a142cb51.mp3",
 "L105A05": "v0002_76664d8bb.mp3",
 "L105A06": "v0003_0931a2331.mp3",
 "L105A07": "v0004_87c82438a.mp3",
 "L105A08": "v0005_684bcfc4d.mp3",
 "L105A09": "v0006_4fa104423.mp3",
 "L105A10": "v0007_29afdd7e5.mp3",
 "L106A04": "v0001_1fe065cef.mp3",
 "L106A05": "v0002_2d574ee21.mp3",
 "L106A06": "v0003_9e601493a.mp3",
 "L106A07": "v0004_e49f73ba5.mp3",
 "L106A08": "v0005_34b5bf9fa.mp3",
 "L106A09": "v0006_1fe020bb9.mp3",
 "L106A10": "v0007_4340cff84.mp3",
 "L107A03": "v0001_aeb25cc3e.mp3",
 "L107A04": "v0002_0b5070350.mp3",
 "L107A05": "v0003_1f248441e.mp3",
 "L107A06": "v0004_00cc04bc2.mp3",
 "L107A07": "v0006_5bce475cc.mp3",
 "L107A08": "v0007_8ff81419a.mp3",
 "L107A09": "v0008_082482602.mp3",
 "L107A10": "v0009_863c3e148.mp3",
 "L108A04": "v0001_f1f9e3468.mp3",
 "L108A05": "v0002_da2ab70d8.mp3",
 "L108A06": "v0003_2a4ddf73c.mp3",
 "L108A07": "v0004_11aabe940.mp3",
 "L108A08": "v0005_d1f9960d9.mp3",
 "L108A09": "v0006_f033b5358.mp3",
 "L108A10": "v0007_a7ffdb734.mp3",
 "L109A04": "v0001_760b857fa.mp3",
 "L109A05": "v0003_6c3b62e01.mp3",
 "L109A06": "v0006_1bb472a81.mp3",
 "L109A07": "v0008_aca7b2cc2.mp3",
 "L109A08": "v0009_13ebdf7f0.mp3",
 "L109A09": "v0010_ea78bff77.mp3",
 "L109A10": "v0011_d949196c1.mp3",
 "L110A03": "v0001_7cfc4c768.mp3",
 "L110A04": "v0002_4dc225fff.mp3",
 "L110A05": "v0003_f2eac7895.mp3",
 "L110A06": "v0004_6d5b39858.mp3",
 "L110A07": "v0005_359fa7619.mp3",
 "L110A08": "v0006_17936c55c.mp3",
 "L110A09": "v0007_a96931dfc.mp3",
 "L110A10": "v0008_9c7974bc9.mp3",
 "L111A04": "v0001_4afba637b.mp3",
 "L111A05": "v0002_a08e65355.mp3",
 "L111A06": "v0003_2c7f00d5e.mp3",
 "L111A07": "v0004_54c69c5fe.mp3",
 "L111A08": "v0005_2c70fa239.mp3",
 "L111A09": "v0006_a828dc278.mp3",
 "L111A10": "v0007_9ddd9daf6.mp3",
 "L112A04": "v0001_19918a1fc.mp3",
 "L112A05": "v0002_096026916.mp3",
 "L112A06": "v0003_c46163393.mp3",
 "L112A07": "v0004_e6d0092ff.mp3",
 "L112A08": "v0005_dc55b517d.mp3",
 "L112A09": "v0006_8492bb41b.mp3",
 "L112A10": "v0007_a5b5c5594.mp3",
 "L113A04": "v0001_41c15cbdd.mp3",
 "L113A05": "v0002_96f6199bb.mp3",
 "L113A06": "v0003_5c94f4637.mp3",
 "L113A07": "v0004_deb1053a5.mp3",
 "L113A08": "v0005_d4854dead.mp3",
 "L113A09": "v0006_7d337725d.mp3",
 "L113A10": "v0007_066d2c7f5.mp3",
 "L114A03": "v0001_3c6193a55.mp3",
 "L114A04": "v0002_493a52c6d.mp3",
 "L114A05": "v0003_47bf81fa3.mp3",
 "L114A06": "v0004_4cc15881c.mp3",
 "L114A07": "v0005_df7ea38ce.mp3",
 "L114A08": "v0006_1b212570a.mp3",
 "L114A09": "v0007_f790b5d7c.mp3",
 "L114A10": "v0008_98227eaa4.mp3",
 "L115A04": "v0001_096952519.mp3",
 "L115A05": "v0002_17a75d243.mp3",
 "L115A06": "v0003_286e2c354.mp3",
 "L115A07": "v0004_e113e804f.mp3",
 "L115A08": "v0005_63dbd971c.mp3",
 "L115A09": "v0006_36ee765fc.mp3",
 "L115A10": "v0007_363a66a2e.mp3",
 "L201A04": "v0001_dc4265986.mp3",
 "L201A05": "v0002_d13935cfb.mp3",
 "L201A06": "v0003_9b5445e2b.mp3",
 "L201A07": "v0004_c7a154e37.mp3",
 "L201A08": "v0005_1cc7c5f1f.mp3",
 "L201A09": "v0006_531f1a7e4.mp3",
 "L201A10": "v0007_d6c8ec04b.mp3",
 "L202A05": "v0001_9e7d036cd.mp3",
 "L202A06": "v0002_9580902ec.mp3",
 "L202A07": "v0003_30b67c597.mp3",
 "L202A08": "v0004_cda4f7774.mp3",
 "L202A09": "v0005_1e6ef73f8.mp3",
 "L202A10": "v0008_db4bb1b4e.mp3",
 "L203A04": "v0001_36a4aa886.mp3",
 "L203A05": "v0002_e5de77f23.mp3",
 "L203A06": "v0003_0ba8e15ec.mp3",
 "L203A07": "v0004_2702139a0.mp3",
 "L203A08": "v0005_2bbb0ef11.mp3",
 "L203A09": "v0006_d4cde7542.mp3",
 "L203A10": "v0007_17dff7b79.mp3",
 "L204A04": "v0001_a02d48cef.mp3",
 "L204A05": "v0002_01f9fe923.mp3",
 "L204A06": "v0003_ab1901b6e.mp3",
 "L204A07": "v0004_2808bec23.mp3",
 "L204A08": "v0005_3dc06347a.mp3",
 "L204A09": "v0006_88258a302.mp3",
 "L204A10": "v0007_351123f5a.mp3",
 "L205A04": "v0001_e4a844ecb.mp3",
 "L205A05": "v0002_c2ee82dcd.mp3",
 "L205A06": "v0003_84d443cc6.mp3",
 "L205A07": "v0004_a91c0d38c.mp3",
 "L205A08": "v0005_2959e4296.mp3",
 "L205A09": "v0006_1f9d525c4.mp3",
 "L205A10": "v0007_42e78efc5.mp3",
 "L206A03": "v0001_5f5d0c58f.mp3",
 "L206A04": "v0002_1948175b9.mp3",
 "L206A05": "v0003_0461a0785.mp3",
 "L206A06": "v0004_c72ebcaa1.mp3",
 "L206A07": "v0005_8e91b3cad.mp3",
 "L206A08": "v0006_af7f37cc6.mp3",
 "L206A09": "v0007_5a981e869.mp3",
 "L206A10": "v0008_86cd44b0b.mp3",
 "L207A04": "v0001_dae73d68c.mp3",
 "L207A05": "v0002_3a76c6cb1.mp3",
 "L207A06": "v0003_21a25e04f.mp3",
 "L207A07": "v0004_217bca51a.mp3",
 "L207A08": "v0005_50604a75d.mp3",
 "L207A09": "v0006_e2d83ff05.mp3",
 "L207A10": "v0007_d3e984eed.mp3",
 "L208A03": "v0001_612814818.mp3",
 "L208A04": "v0002_ddf3475e8.mp3",
 "L208A05": "v0004_d6d37179a.mp3",
 "L208A06": "v0005_020cd2a64.mp3",
 "L208A07": "v0006_ef542dedc.mp3",
 "L208A08": "v0008_76d6d75e6.mp3",
 "L208A09": "v0009_94228bfda.mp3",
 "L208A10": "v0010_e411c7282.mp3",
 "L209A04": "v0002_1a7f00218.mp3",
 "L209A05": "v0003_c9f748413.mp3",
 "L209A06": "v0004_f8de01b40.mp3",
 "L209A07": "v0005_cb2c8fb2f.mp3",
 "L209A08": "v0006_74eea2047.mp3",
 "L209A09": "v0007_470ae0ae5.mp3",
 "L209A10": "v0008_e339a22d5.mp3",
 "L210A03": "v0001_5ff802b58.mp3",
 "L210A04": "v0002_1dc911d38.mp3",
 "L210A05": "v0003_1575d9bd7.mp3",
 "L210A06": "v0004_33cd7005b.mp3",
 "L210A07": "v0005_cf929fac4.mp3",
 "L210A08": "v0006_e9c024249.mp3",
 "L210A09": "v0007_6f2387b29.mp3",
 "L210A10": "v0008_c7e41611e.mp3",
 "L211A04": "v0001_fc61a6c59.mp3",
 "L211A05": "v0002_9817ce7fc.mp3",
 "L211A06": "v0003_88263b3db.mp3",
 "L211A07": "v0004_1a0d41c6b.mp3",
 "L211A08": "v0005_ba8ba9cd1.mp3",
 "L211A09": "v0006_dbcb0d466.mp3",
 "L211A10": "v0007_68f267078.mp3",
 "L212A04": "v0001_4cb5ee509.mp3",
 "L212A05": "v0002_452f41a50.mp3",
 "L212A06": "v0003_ad3bb3a61.mp3",
 "L212A07": "v0004_15d3bee39.mp3",
 "L212A08": "v0005_d5319a632.mp3",
 "L212A09": "v0006_f2f12bc3a.mp3",
 "L212A10": "v0007_24eeacaf0.mp3",
 "L213A02": "v0001_16e6081a0.mp3",
 "L213A03": "v0002_c7168db30.mp3",
 "L213A04": "v0003_57f4fb902.mp3",
 "L213A05": "v0004_14df15cd6.mp3",
 "L213A06": "v0005_4d23c83eb.mp3",
 "L213A07": "v0006_dbbfcf8f6.mp3",
 "L213A08": "v0007_57bd29c1d.mp3",
 "L213A09": "v0008_1098584ef.mp3",
 "L213A10": "v0009_602e994f2.mp3",
 "L214A04": "v0001_8e557a927.mp3",
 "L214A05": "v0002_54957b605.mp3",
 "L214A06": "v0003_921af095f.mp3",
 "L214A08": "v0005_3a7d10d40.mp3",
 "L214A09": "v0006_09b976046.mp3",
 "L214A10": "v0007_20b81b6c2.mp3",
 "L215A03": "v0001_1e780db98.mp3",
 "L215A04": "v0002_c3838ea93.mp3",
 "L215A05": "v0003_d83afbc07.mp3",
 "L215A06": "v0004_045fc8261.mp3",
 "L215A07": "v0005_b8620aa9b.mp3",
 "L215A08": "v0006_ee3cfeb13.mp3",
 "L215A09": "v0008_413d74786.mp3",
 "L215A10": "v0009_7ec0f6ed2.mp3",
 "L301A06": "v0003_5afc147fc.mp3",
 "L301A07": "v0004_0eeaddfe7.mp3",
 "L301A08": "v0005_b2659526a.mp3",
 "L301A09": "v0006_6ba75f064.mp3",
 "L301A10": "v0007_4e92cb236.mp3",
 "L302A06": "v0001_0dc11402d.mp3",
 "L302A07": "v0002_401ef71c1.mp3",
 "L302A08": "v0003_65c7ef054.mp3",
 "L302A09": "v0004_2c94d83df.mp3",
 "L302A10": "v0005_320586a75.mp3",
 "L303A06": "v0001_ddb0887d6.mp3",
 "L303A07": "v0002_3ea5a2834.mp3",
 "L303A08": "v0003_964695892.mp3",
 "L303A09": "v0004_28b09cb73.mp3",
 "L303A10": "v0005_62b0d1f60.mp3",
 "L304A06": "v0001_213da067e.mp3",
 "L304A07": "v0002_f3a07d6d6.mp3",
 "L304A08": "v0003_690c75c52.mp3",
 "L304A09": "v0004_5ef36d91d.mp3",
 "L304A10": "v0005_9386967f4.mp3",
 "L305A06": "v0001_80d920683.mp3",
 "L305A07": "v0002_3c014109b.mp3",
 "L305A08": "v0003_598c85df1.mp3",
 "L305A09": "v0004_a14dc1c3f.mp3",
 "L305A10": "v0005_0020484f3.mp3",
 "L306A06": "v0001_f14c6f1a9.mp3",
 "L306A07": "v0002_114831bf2.mp3",
 "L306A08": "v0003_f05c93454.mp3",
 "L306A09": "v0006_cae7dfa24.mp3",
 "L306A10": "v0007_91977f17b.mp3",
 "L307A06": "v0001_5bdcbe075.mp3",
 "L307A07": "v0002_97ccf6bb8.mp3",
 "L307A08": "v0003_75a2eff8f.mp3",
 "L307A09": "v0004_a5c8bdc41.mp3",
 "L307A10": "v0005_dd0d51949.mp3",
 "L308A06": "v0001_d28f4730e.mp3",
 "L308A07": "v0002_710e3bb96.mp3",
 "L308A08": "v0004_cba1812c2.mp3",
 "L308A09": "v0006_d41dff577.mp3",
 "L308A10": "v0007_0f1fda3ba.mp3",
 "L309A06": "v0001_f5eccf617.mp3",
 "L309A07": "v0002_4b9e08ca9.mp3",
 "L309A08": "v0003_bc0f87b19.mp3",
 "L309A09": "v0004_434367f31.mp3",
 "L309A10": "v0005_661f6e151.mp3",
 "L310A06": "v0001_8e30e55b4.mp3",
 "L310A07": "v0002_d13db770e.mp3",
 "L310A08": "v0003_c50dcd7b7.mp3",
 "L310A09": "v0004_4d21c3505.mp3",
 "L310A10": "v0005_fb84a9b85.mp3",
 "L311A06": "v0001_56d34b9c5.mp3",
 "L311A07": "v0002_dfcdaca4b.mp3",
 "L311A08": "v0005_41470c95c.mp3",
 "L311A09": "v0006_c0998eeb0.mp3",
 "L311A10": "v0007_85d66a4ee.mp3",
 "L312A06": "v0001_d9b88d1e8.mp3",
 "L312A07": "v0002_9649c2a9a.mp3",
 "L312A08": "v0004_2e72489b5.mp3",
 "L312A09": "v0006_303bb1565.mp3",
 "L312A10": "v0007_87949097d.mp3",
 "L313A06": "v0001_c2bfac67a.mp3",
 "L313A07": "v0002_5e8bbe951.mp3",
 "L313A08": "v0003_1f289f50b.mp3",
 "L313A09": "v0004_999afd3b5.mp3",
 "L313A10": "v0005_d21c5ab0a.mp3",
 "L314A06": "v0001_ce1237b26.mp3",
 "L314A07": "v0002_a6810b07c.mp3",
 "L314A08": "v0004_e714a8f16.mp3",
 "L314A09": "v0005_46aa46a66.mp3",
 "L314A10": "v0006_c98395782.mp3",
 "L315A06": "v0001_7e016b659.mp3",
 "L315A07": "v0004_d3f96d669.mp3",
 "L315A08": "v0005_36d610682.mp3",
 "L315A09": "v0006_aa508696b.mp3",
 "L315A10": "v0007_851ead902.mp3",
 "L401A06": "v0001_5d7acff04.mp3",
 "L401A07": "v0002_b8df1f3e2.mp3",
 "L401A08": "v0004_b8f2c9540.mp3",
 "L401A09": "v0005_163f6a26f.mp3",
 "L401A10": "v0006_4375b19f4.mp3",
 "L402A06": "v0001_d9709237b.mp3",
 "L402A07": "v0002_834bf1bf3.mp3",
 "L402A08": "v0003_d0ff0f7b1.mp3",
 "L402A09": "v0004_9ccf66809.mp3",
 "L402A10": "v0005_547c455a5.mp3",
 "L403A06": "v0001_1cf7e314f.mp3",
 "L403A07": "v0002_c1b9117b7.mp3",
 "L403A08": "v0003_1775dc0af.mp3",
 "L403A09": "v0004_4a79a7f81.mp3",
 "L403A10": "v0005_c25e852a3.mp3",
 "L404A06": "v0001_57fcf37e2.mp3",
 "L404A07": "v0002_5ad5b80f9.mp3",
 "L404A08": "v0003_9fa2aae06.mp3",
 "L404A09": "v0006_c87814b39.mp3",
 "L404A10": "v0007_99926e7ae.mp3",
 "L405A06": "v0002_96f42c1d5.mp3",
 "L405A07": "v0003_c681972bd.mp3",
 "L405A08": "v0004_648297bbe.mp3",
 "L405A09": "v0005_dfd02869a.mp3",
 "L405A10": "v0006_6ebfe6359.mp3",
 "L406A06": "v0001_c14a732ff.mp3",
 "L406A07": "v0002_96617bbbd.mp3",
 "L406A08": "v0003_35d752ed8.mp3",
 "L406A09": "v0004_a9a0a1258.mp3",
 "L406A10": "v0007_dc08721e4.mp3",
 "L407A06": "v0001_c676bfd6f.mp3",
 "L407A07": "v0002_6495ff3c8.mp3",
 "L407A08": "v0005_2cf774561.mp3",
 "L407A09": "v0006_3c56caf08.mp3",
 "L407A10": "v0007_6254d670b.mp3",
 "L408A06": "v0001_9842ab18e.mp3",
 "L408A07": "v0002_8c9234256.mp3",
 "L408A08": "v0003_a633dd357.mp3",
 "L408A09": "v0004_649508088.mp3",
 "L408A10": "v0005_27c52c14a.mp3",
 "L409A06": "v0001_6af1b9fff.mp3",
 "L409A07": "v0002_4c7fe4a2c.mp3",
 "L409A08": "v0003_72ebbaf2c.mp3",
 "L409A09": "v0004_cd67ce15b.mp3",
 "L409A10": "v0005_62d4934e2.mp3",
 "L410A06": "v0001_2d38d0b3b.mp3",
 "L410A07": "v0002_dc407644b.mp3",
 "L410A08": "v0003_c2c8c7afa.mp3",
 "L410A09": "v0004_d1d8d700f.mp3",
 "L410A10": "v0006_2264f3ed3.mp3",
 "L411A06": "v0001_cc6b536f1.mp3",
 "L411A07": "v0002_ef08a8fc3.mp3",
 "L411A08": "v0003_4d34c243f.mp3",
 "L411A09": "v0004_66feb378b.mp3",
 "L411A10": "v0005_7150c1edd.mp3",
 "L412A06": "v0001_472746103.mp3",
 "L412A07": "v0002_3bb303157.mp3",
 "L412A08": "v0003_c7fc45932.mp3",
 "L412A09": "v0005_ef4ca41b0.mp3",
 "L412A10": "v0006_2ffaf4aae.mp3",
 "L413A06": "v0001_7e9ea3992.mp3",
 "L413A07": "v0002_a7c6b8fd0.mp3",
 "L413A08": "v0003_41306228a.mp3",
 "L413A09": "v0004_ef90de4ff.mp3",
 "L413A10": "v0005_7e86269e9.mp3",
 "L414A06": "v0001_59f6f0a72.mp3",
 "L414A07": "v0002_23ec0a658.mp3",
 "L414A08": "v0003_28b8575e8.mp3",
 "L414A09": "v0004_2b1e42d30.mp3",
 "L414A10": "v0007_66ca3d509.mp3",
 "L415A06": "v0004_61f5b3db6.mp3",
 "L415A07": "v0008_635ee0f29.mp3",
 "L415A08": "v0009_19c42b089.mp3",
 "L415A09": "v0010_ce0c8815c.mp3",
 "L415A10": "v0011_f847f962d.mp3",
 "L501A06": "v0001_d56525539.mp3",
 "L501A07": "v0003_15f6bff11.mp3",
 "L501A08": "v0004_0f74f03d8.mp3",
 "L501A09": "v0005_b83bb009e.mp3",
 "L501A10": "v0006_77e3721ac.mp3",
 "L502A06": "v0002_dc4233e77.mp3",
 "L502A07": "v0003_007a1cc79.mp3",
 "L502A08": "v0004_c1e6501f8.mp3",
 "L502A09": "v0007_efcee268a.mp3",
 "L502A10": "v0008_1e3847b03.mp3",
 "L503A06": "v0001_29692e124.mp3",
 "L503A07": "v0002_dbe4be26a.mp3",
 "L503A08": "v0003_fa34615e9.mp3",
 "L503A09": "v0006_52bdaa5fe.mp3",
 "L503A10": "v0007_f40e2fba6.mp3",
 "L504A06": "v0001_df60468da.mp3",
 "L504A07": "v0003_d400eae05.mp3",
 "L504A08": "v0004_836ae9712.mp3",
 "L504A09": "v0005_c1b38c2e9.mp3",
 "L504A10": "v0006_cffcd02f7.mp3",
 "L505A06": "v0001_882ac5c8e.mp3",
 "L505A07": "v0002_c6c6ef985.mp3",
 "L505A08": "v0003_422a79cb1.mp3",
 "L505A09": "v0004_b84fae853.mp3",
 "L505A10": "v0005_a8670ab18.mp3",
 "L506A06": "v0001_818f96fd1.mp3",
 "L506A07": "v0002_f984f958d.mp3",
 "L506A08": "v0003_14a48a570.mp3",
 "L506A09": "v0004_2f58608c1.mp3",
 "L506A10": "v0005_d66fe26cf.mp3",
 "L507A06": "v0001_86f4ff971.mp3",
 "L507A07": "v0003_51de8dcac.mp3",
 "L507A08": "v0006_67332065a.mp3",
 "L507A09": "v0007_ece339bd5.mp3",
 "L507A10": "v0008_63e2a11e5.mp3",
 "L508A06": "v0001_6ddf43556.mp3",
 "L508A07": "v0003_15a5ebb4e.mp3",
 "L508A08": "v0004_a132f3835.mp3",
 "L508A09": "v0005_4777b17db.mp3",
 "L508A10": "v0007_3f0a7c4c0.mp3",
 "L509A06": "v0002_4f09609e7.mp3",
 "L509A07": "v0003_085eb6e46.mp3",
 "L509A08": "v0005_041f7c43c.mp3",
 "L509A09": "v0006_42acd75bc.mp3",
 "L509A10": "v0009_eb2a69534.mp3",
 "L510A06": "v0003_1a49fdab1.mp3",
 "L510A07": "v0004_dd3c6cb71.mp3",
 "L510A08": "v0005_5d0615542.mp3",
 "L510A09": "v0006_1bb5d62ad.mp3",
 "L510A10": "v0007_577c18ebf.mp3",
 "L511A06": "v0001_ca2582a95.mp3",
 "L511A07": "v0003_15f76a06c.mp3",
 "L511A08": "v0004_28eecd17c.mp3",
 "L511A09": "v0005_6a18588e6.mp3",
 "L511A10": "v0006_93bffc05e.mp3",
 "L512A06": "v0003_1c8b7b796.mp3",
 "L512A07": "v0005_164acfd86.mp3",
 "L512A08": "v0006_cdb125f55.mp3",
 "L512A09": "v0010_0074a496c.mp3",
 "L512A10": "v0011_54c0a7f7f.mp3",
 "L513A06": "v0001_c53209482.mp3",
 "L513A07": "v0002_73fe9712f.mp3",
 "L513A08": "v0003_6868db940.mp3",
 "L513A09": "v0006_ba0cd658d.mp3",
 "L513A10": "v0007_755530f86.mp3",
 "L514A06": "v0001_c42532dcc.mp3",
 "L514A07": "v0004_84f110303.mp3",
 "L514A08": "v0006_44c76f616.mp3",
 "L514A09": "v0007_2df1f8e8a.mp3",
 "L514A10": "v0009_0bc4141bc.mp3",
 "L515A06": "v0001_bc12caf1a.mp3",
 "L515A07": "v0003_04c50d86a.mp3",
 "L515A08": "v0004_a553001e0.mp3",
 "L515A09": "v0005_9e0d86817.mp3",
 "L515A10": "v0006_e0352fcea.mp3",
 "L601A06": "v0002_240391489.mp3",
 "L601A07": "v0004_8850ae375.mp3",
 "L601A08": "v0006_fb21171e3.mp3",
 "L601A09": "v0007_bfee1ea83.mp3",
 "L601A10": "v0009_39ae376fd.mp3",
 "L602A06": "v0003_43d1a439c.mp3",
 "L602A07": "v0006_798989cd1.mp3",
 "L602A08": "v0007_e4d187845.mp3",
 "L602A09": "v0008_176ce711f.mp3",
 "L602A10": "v0010_ec4d47fa5.mp3",
 "L603A06": "v0003_d44ff94c8.mp3",
 "L603A07": "v0006_50f117206.mp3",
 "L603A08": "v0007_4210272f7.mp3",
 "L603A09": "v0008_2ccdca4c8.mp3",
 "L603A10": "v0011_e1e92dee9.mp3",
 "L604A06": "v0002_3b752deee.mp3",
 "L604A07": "v0003_48ccadb55.mp3",
 "L604A08": "v0004_20e6db112.mp3",
 "L604A09": "v0006_df8bfbc1e.mp3",
 "L604A10": "v0011_9d5881acc.mp3",
 "L605A06": "v0003_a538d2761.mp3",
 "L605A07": "v0007_31d8423da.mp3",
 "L605A08": "v0009_b27b07cf1.mp3",
 "L605A09": "v0010_c01b86544.mp3",
 "L605A10": "v0011_b1b0dd615.mp3",
 "L606A06": "v0003_3f7f11e56.mp3",
 "L606A07": "v0004_032c830a7.mp3",
 "L606A08": "v0006_d66003629.mp3",
 "L606A09": "v0007_07986c3bd.mp3",
 "L606A10": "v0011_8f194d262.mp3",
 "L607A06": "v0003_af96a0011.mp3",
 "L607A07": "v0004_d40d11af0.mp3",
 "L607A08": "v0005_ad5b69bc9.mp3",
 "L607A09": "v0007_ae02bb37e.mp3",
 "L607A10": "v0010_89856a160.mp3",
 "L608A06": "v0001_900e9a1d9.mp3",
 "L608A07": "v0002_5731761ee.mp3",
 "L608A08": "v0003_051dabb59.mp3",
 "L608A09": "v0004_618286e10.mp3",
 "L608A10": "v0005_9edd1fd65.mp3",
 "L609A06": "v0001_52fe9cbda.mp3",
 "L609A07": "v0002_6bcd99379.mp3",
 "L609A08": "v0004_c523b535a.mp3",
 "L609A09": "v0006_ab3425fab.mp3",
 "L609A10": "v0008_6b913127f.mp3",
 "L610A06": "v0001_cec358936.mp3",
 "L610A07": "v0002_188e89b84.mp3",
 "L610A08": "v0003_084a001da.mp3",
 "L610A09": "v0004_d806978da.mp3",
 "L610A10": "v0005_77dcf3bf4.mp3",
 "L611A06": "v0005_1cd488e13.mp3",
 "L611A07": "v0008_a181267fb.mp3",
 "L611A08": "v0009_8b892ac7a.mp3",
 "L611A09": "v0011_441d27e69.mp3",
 "L611A10": "v0012_131b961ad.mp3",
 "L612A06": "v0001_9aad6d389.mp3",
 "L612A07": "v0004_fd78929a1.mp3",
 "L612A08": "v0006_8a4b09bce.mp3",
 "L612A09": "v0008_97e12dd6c.mp3",
 "L612A10": "v0009_4ba252869.mp3",
 "L613A06": "v0001_f2ceca863.mp3",
 "L613A07": "v0002_c1663384d.mp3",
 "L613A08": "v0003_638351722.mp3",
 "L613A09": "v0007_9e729a944.mp3",
 "L613A10": "v0011_adf26f472.mp3",
 "L614A06": "v0001_ebb28193f.mp3",
 "L614A07": "v0002_75e98af3c.mp3",
 "L614A08": "v0003_6d7eb12f9.mp3",
 "L614A09": "v0005_15c1cfae1.mp3",
 "L614A10": "v0007_e1840aec5.mp3",
 "L615A06": "v0001_6bc2ba5a0.mp3",
 "L615A07": "v0006_cacbede05.mp3",
 "L615A08": "v0007_3c7f3b478.mp3",
 "L615A09": "v0011_29a59695f.mp3",
 "L615A10": "v0012_086823eec.mp3"
};

function lessonSentences(d){
  const lesson=String(d.bai).padStart(2,'0');
  const unit=PRO_LESSONS[`${d.cap}-${lesson}`];
  return (unit?.listening||[]).map(x=>{
    const base={...x,sourceOrdinal:d.ordinal,sourceLabel:'Câu nghe chuyên biệt của bài'};
    if(x.kind!=='Từ vựng')return base;
    const match=/^이번 시간에는 “([^”]+)”라는 표현을 연습해 봅시다[.]$/.exec(x.ko);
    const file=vocabularyFiles[x.id];
    if(match && !file)return base;
    const ko=match?match[1]:x.ko;
    const vi=x.vi.split(' — ').slice(1).join(' — ')||x.vi;
    const audio=match?`MRLEE_AUDIO/01_HOC_TIENG_HAN/CAP_${d.cap}/BAI_${lesson}/01_TU_VUNG/${file}`:x.audio;
    return {...base,ko,vi,audio,sourceAudio:audio,sourceLabel:'Từ vựng'};
  });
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
function lessonPhoto(number){
  return 'assets/studio/covers/lesson-'+String(number).padStart(2,'0')+'.webp';
}
function listLessons(){
  $('lessonTitle').textContent=`${levelName} – Danh sách 15 bài`;
  $('lessonIntro').textContent='Chọn bài học; nội dung được khóa theo bài hiện tại và bài đã học trước đó.';
  $('lessonGrid').innerHTML=currentPool.map(u=>{
    const d=findData(cap,u.number),count=(d?.vocab?.length||0)+(supplements[cap+'.'+u.number]?.length||0);
    const mark=u.number/3;
    const checkpoint=cap===1&&Number.isInteger(mark)?'<a class="mr-checkpoint" href="moc-kiem-tra.html?moc='+mark+'"><strong>Mốc kiểm tra '+mark+' · Bài '+(u.number-2)+'–'+u.number+'</strong><span>Nghe · Đọc · Dịch · Viết</span><b>Vào ôn tập →</b></a>':'';
    const cover=`<i class="nav-lesson-art" aria-hidden="true"><b class="lesson-crop"><img src="${lessonPhoto((cap-1)*15+u.number)}" alt="" decoding="async" loading="${u.number<=3?"eager":"lazy"}"></b></i>`;
    return `<a class="mr-new-card" data-no-tts data-scene="lesson-${cap}-${u.number}" href="bai-tu-vung.html?cap=${cap}&bai=${u.number}">${cover}<strong>Bài ${u.number}: ${esc(u.title)}</strong>${u.ko && u.ko!==u.title?'<span lang="ko">'+esc(u.ko)+'</span>':''}<span>${esc(d?.grammar?.map(g=>g.formula).join(' · ')||u.grammar)}</span><em>${count} từ · 10 câu luyện nói · 15 bộ bài tập →</em></a>`+checkpoint;
  }).join('');
  // Older course sheets remain available if an individual file cannot be decoded.
  $('lessonGrid').querySelectorAll('.lesson-crop img').forEach((img,index)=>{
    img.addEventListener('error',()=>{
      img.parentElement.classList.add('legacy-photo');
      img.style.left=-(index%5)*100+'%';
      img.style.top=-Math.floor(index/5)*100+'%';
      img.src='assets/v306/images/nav/level-'+cap+'.webp';
    },{once:true});
  });
}
function lessonExampleMarkup(raw){
  const value=String(raw??'');
  const rows=value.split(/(?<=[.?!])\s*(?:\/\s*)?(?=[가-힣0-9][^→]*→)/u);
  if(rows.length>1 && rows.every(row=>row.includes('→')))return rows.map(lessonExampleMarkup).join('<br>');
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
 $('lessonGrammar').querySelectorAll('.mr-sc-grammar-card').forEach((card,j)=>{
 const index=room==='ngu-phap'?Math.max(0,Number(p.get('mau')||1)-1):j;
 const exercise=document.createElement('div'),input=document.createElement('input'),check=document.createElement('button'),hint=document.createElement('p');
 input.placeholder='Gõ lại cấu trúc ngữ pháp';input.setAttribute('aria-label',input.placeholder);check.type='button';check.className='mr-new-btn';check.textContent='Kiểm tra';
 check.onclick=()=>{const ok=normalize(input.value)===normalize(d.grammar[j].formula);window.MRLeeMotion?.answer(ok);hint.textContent=ok?'Đúng rồi! Hoàn thành đủ các mẫu để nhận 1 điểm.':'Hãy đối chiếu cấu trúc ở đầu thẻ.';if(ok)window.dispatchEvent(new CustomEvent('mrlee-quest',{detail:{type:'grammar',key:cap+'.'+bai,index}}));};
 exercise.append(input,check,hint);card.append(exercise)
 });
}
// One dedicated scene per sense. No keyword matching or topic icons.
const wordScenes = {
 "한국|hàn quốc": 0,
 "대학교|trường đại học": 1,
 "베트남|việt nam": 2,
 "대학생|sinh viên": 3,
 "말레이시아|malaysia": 4,
 "보기|mẫu, ví dụ": 5,
 "일본|nhật bản": 6,
 "사람|người": 7,
 "미국|mỹ": 8,
 "~씨|kính ngữ tên riêng": 9,
 "중국|trung quốc": 10,
 "네=예|vâng": 11,
 "태국|thái lan": 12,
 "아니요|không": 13,
 "호주|úc": 14,
 "은행|ngân hàng": 15,
 "몽골|mông cổ": 16,
 "이|này": 17,
 "인도네시아|indonesia": 18,
 "그|đó": 19,
 "필리핀|philippines": 20,
 "저|kia": 21,
 "인도|ấn độ": 22,
 "이름|tên": 23,
 "영국|anh": 24,
 "성함|quý danh": 25,
 "독일|đức": 26,
 "이메일|thư điện tử, email": 27,
 "프랑스|pháp": 28,
 "나=저|tôi": 29,
 "러시아|nga": 30,
 "전화|điện thoại": 31,
 "학생|học sinh": 32,
 "제|của tôi": 33,
 "회사원|nhân viên công ty": 34,
 "주소|địa chỉ": 35,
 "주부|nội trợ": 36,
 "직업|nghề nghiệp": 37,
 "선생님|giáo viên": 38,
 "학과|bộ môn": 39,
 "공무원|công chức": 40,
 "학번|mã số sinh viên": 41,
 "의사|bác sĩ": 42,
 "학생증|thẻ sinh viên": 43,
 "약사|dược sĩ": 44,
 "영문과|khoa ngữ văn anh": 45,
 "운전기사|tài xế lái xe": 46,
 "영어|tiếng anh": 47,
 "은행원|nhân viên ngân hàng": 48,
 "한국어=한국말|tiếng hàn": 49,
 "관광 가이드|hướng dẫn viên du lịch": 50,
 "한국어과|khoa hàn ngữ": 51,
 "안녕하세요|xin chào": 52,
 "안녕하십니까?|xin chào (trịnh trọng)?": 53,
 "안녕히 가세요.|đi bình an nhé": 54,
 "안녕히 계세요.|ở lại mạnh khoẻ nhé": 55,
 "처음 뵙겠습니다.|rất hân hạnh gặp lần đầu": 56,
 "반갑습니다|rất vui được gặp.": 57,
 "국어국문학과|khoa ngữ văn": 58,
 "국적|quốc tịch": 59,
 "학교|trường học": 64,
 "책|sách": 65,
 "도서관|thư viện": 60,
 "공책|vở": 61,
 "식당|nhà ăn, nhà hàng": 66,
 "사전|từ điển": 67,
 "호텔|khách sạn": 68,
 "지우개|cục tẩy": 69,
 "극장 =영화관|rạp chiếu phim, nhà hát": 70,
 "지도|bản đồ": 71,
 "우체국|bưu điện": 72,
 "펜|bút, viết": 73,
 "병원|bệnh viện": 74,
 "필통|hộp bút": 75,
 "물건|đồ vật": 76,
 "백화점|cửa hàng bách hoá": 77,
 "약국|hiệu thuốc": 78,
 "가게|cửa hàng, cửa tiệm": 79,
 "사무실|văn phòng": 80,
 "것|cái": 81,
 "강의실|giảng đường": 82,
 "이것|cái này": 83,
 "교실|phòng học": 84,
 "그것|cái đó": 85,
 "화장실|nhà vệ sinh": 86,
 "저것|cái kia": 87,
 "휴게실|phòng nghỉ": 88,
 "여기|ở đây": 89,
 "랩실|phòng thí nghiệm": 90,
 "거기|ở đó": 91,
 "동아리방|phòng sinh hoạt câu lạc bộ": 92,
 "저기|ở kia": 93,
 "체육관|nhà thi đấu thể thao": 94,
 "어디|ở đâu": 95,
 "운동장|sân vận động": 96,
 "무엇|gì, nào(đi với đt)": 97,
 "강당|hội trường lớn, giảng đường lớn": 98,
 "많이|nhiều": 99,
 "학생 식당|nhà ăn học sinh": 100,
 "한국어 사전|từ điển tiếng hàn": 101,
 "세미나실|phòng hội thảo": 102,
 "가방|cặp sách": 63,
 "서점|hiệu sách": 103,
 "명동|khu myeong dong": 104,
 "창문|cửa sổ": 105,
 "랩실 = 어학실|phòng lab": 106,
 "시계|đồng hồ": 107,
 "텔레비전|ti vi": 108,
 "칠판|bảng": 109,
 "휴대전화|điện thoại di động": 110,
 "문|cửa": 111,
 "책상|bàn": 112,
 "의자|cái ghế": 113
};
// Each exact Korean + Vietnamese pair owns one view in a locally served sheet.
// The original standalone WebP files are still used for lessons 1 and 2.
const correctedCards = {"약속을 안 지키다=|sửa chữa đồ vật nhỏ như giày dép,":["약속을 안 지키다","Thất hứa, không giữ lời hứa"],"thất hứa, không giữ lời hứa|수선 하다:":["수선하다","Sửa chữa, sửa lại quần áo"],"약속을 못 지키다|quần áo: sửa chữa đồ vật cấu trúc phức tạp":["약속을 못 지키다","Không thể giữ lời hứa"],"올림=드림|눈싸움:":["올림 = 드림","Kính thư (dùng sau tên người viết)"],"셔틀버스|(모퉁이를) 돌다:":["셔틀버스","Xe buýt đưa đón"],"난타|가는 방법:":["난타","NANTA, chương trình biểu diễn nhạc gõ"],"không có trong văn phòng|성함:":["사무실에 안 계시다","Không có mặt ở văn phòng (kính ngữ)"],"면회|경영:":["면회","Thăm gặp"],"단오 (음력 5 월 5 일)|구름이 끼다:":["단오 (음력 5월 5일)","Tết Đoan Ngọ (mùng 5 tháng 5 âm lịch)"],"일시|취직":["일시","Ngày và giờ"]};
const sceneIndex = new Map(["동사|động từ","주어|chủ ngữ","형용사|tính từ","크다|to","명사|danh từ","작다|nhỏ, bé","부사|phó từ","많다|nhiều","가다|đi","적다|ít","오다|đến","좋다|tốt; đẹp; ngon (tùy ngữ cảnh); không đồng nghĩa trực tiếp với 좋아하다","자다|ngủ","나쁘다|xấu, tồi","먹다|ăn","재미있다|hay, thú vị","마시다|uống","재미없다|không hay","이야기하다|nói chuyện","읽다|đọc","방|phòng","듣다|nghe","사과|táo","보다|nhìn, xem","시내|trung tâm thành phố","일하다|làm việc","시장|chợ","공부하다|học","공원|công viên","운동하다|luyện tập thể thao, vận động","대한빌딩|tòa nhà daehan","쉬다|nghỉ, nghỉ ngơi","전화하다 =전화를 걸다|gọi điện thoại","만나다|gặp gỡ","카페 = 커피숍|quán cà phê","사다|mua","차|trà, xe hơi","좋아하다|thích","커피|cà phê","빵|bánh mì","쇼핑하다|mua sắm","우유|sữa","수영하다|bơi","아이스크림|kem","여행하다|du lịch","노래|bài hát","산책하다|đi dạo","영화|phim","축구를 하다|đá bóng","음악|âm nhạc","전화하다|gọi điện","옷|quần áo","식사하다|dùng bữa","구두|giày da","친구|bạn, bạn bè","신발|giày dép","신문|báo","무엇 + V|gì, nào","무슨 + N|gì, nào","언제|khi nào, bao giờ","누구|ai","어제|hôm qua","모레|ngày mốt","오늘|hôm nay","그저께|hôm kia (hai ngày trước)","내일|ngày mai","지금 =이제|bây giờ","위|trên","아주|rất","바나나|chuối","녹차|trà xanh","주스|nước ép","술|rượu","회사|công ty","밥|cơm","집|nhà","노래하다|hát","날짜|ngày tháng","이번 주|tuần này","월요일|thứ hai","다음 주|tuần sau","화요일|thứ ba","평일 =주중|ngày thường","수요일|thứ tư","주말|cuối tuần","목요일|thứ năm","날마다 = 매일|mỗi ngày","금요일|thứ sáu","몇+N|mấy","토요일|thứ bảy","무슨 요일|thứ mấy","일요일|chủ nhật","휴가|kì nghỉ","년|năm","방학|kì nghỉ(ở trường học)","월|tháng","연휴|kỳ nghỉ dài ngày","일|ngày","휴일|ngày nghỉ","시|giờ","명절|ngày lễ","몇|mấy","설날|ngày tết","시험을 보다|thi","시험|kỳ thi","시험을 치다|làm bài thi","모레|ngày kia","시험 안내|hướng dẫn thi","올해 =금년|năm nay","숙제하다|làm bài tập","지난해=작년|năm ngoái","졸업하다|tốt nghiệp","다음 해 =내년|năm sau","말하기|thi nói","지난달|tháng trước","수업|tiết học, tiết dạy","이번 달|tháng này","바다|biển","다음 달|tháng sau","아름답다|đẹp (người, phong cảnh)","지난주|tuần trước","예쁘다|đẹp (vật, người)","남자|con trai, đàn ông","산|núi","여자|con gái, đàn bà","등산하다|leo núi","구경하다|ngắm","계획|kế hoạch","가르치다|dạy, chỉ bảo","집안일|làm việc nhà","아르바이트를 하다|làm thêm giờ","요리하다|nấu ăn","한글 날|ngày kỷ niệm chữ hangul","전화번호|số điện thoại","층|tầng","회의하다|họp","번|số / lần","크리스마스|giáng sinh","생일|sinh nhật","파티를 하다|tổ chức tiệc","시간|thời gian, tiếng","부모님|bố mẹ","시간이 있다|có thời gian","수영|bơi lội","시간이 없다|không có thời gian","운전하다|lái xe","오전|buổi sáng","인터넷|internet","오후|buổi chiều","출발하다|xuất phát","낮|ban ngày","후|sau, sau khi","밤|ban đêm","아침|sáng","살|tuổi","점심|trưa","마리|con","저녁|tối","개|cái, quả","새벽|sáng sớm","대|chiếc (xe, máy, thiết bị điện tử)","아침을 먹다|ăn sáng","병|chai, lọ, bình","점심을 먹다|ăn trưa","명|người","점심 시간|thời gian nghỉ trưa","켤레|đôi, cặp","잔|cốc, chén, ly","분|phút","회의|họp, hội nghị","초|giây","봄=춘|xuân","일어나다|thức dậy","여름=하|hạ","이를 닦다|đánh răng","가을=추|thu","세수하다|rửa mặt","겨울=동|đông","일기|nhật ký","공항|sân bay","다니다|đi lại (có tính thường xuyên)","고향|quê hương","배우다|học","노래방|quán karaoke","받다|nhận","청소하다|dọn vệ sinh","출근하다|đi làm","끝나다|xong, kết thúc","퇴근하다|tan tầm","목욕하다|tắm","시작하다|bắt đầu","날|ngày","무슨|gì","공포영화|phim kinh dị","어떤|thế nào","액션 영화|phim hành động","어느|nào","나무|cây","낚시|câu cá","영화를 보다|xem phim","동물|động vật","운동하다|thể thao, vận động","강아지|cún con, chó con","보내다|gửi, trải qua","지내다|sống, trải qua","수영하다|bơi lội","같이|cùng","다음|sau","외식하다|ăn ngoài","문화|văn hóa","친구를 만나다|gặp bạn","과일|hoa quả","산책하다|đi dạo, dạo bộ","드라마|phim truyền hình","소풍가다|đi dã ngoại","딸기|dâu tây","책을 읽다|đọc sách","라면|mì tôm","가수|ca sĩ","모자|mũ","갈비|món sườn","바지|quần dài","개|con chó","치마|váy","고양이|con mèo","배|tàu, thuyền, bụng, quả lê","새|con chim","배구|môn bóng chuyền","불고기|món thịt nướng","늦게|muộn, trễ","비빔밥|cơm trộn","춤을 추다|nhảy múa","빨래하다|giặt tay","테니스|tenis","세탁하다|giặt máy","테니스를 치다|chơi tenis","포도|quả nho","골프|môn đánh gôn","선물|quà","피곤하다|mệt mỏi","싫어하다|ghét","힘들다|mệt, vất vả","김밥|món kimbap (cơm cuộn lá kim)","수고하다 =고생하다|vất vả","야구|bóng chày","농구|bóng rổ","일찍|sớm","말|con ngựa","빌리다|mượn","여러|nhiều, vài, một số","(...) 이/가 어때요?|(...) thì thế nào ạ?","이거 얼마예요?|cái này bao nhiêu ạ?","채소= 야채|rau","깎아 주세요|bớt đi cô (chú, anh, chị...)","음료수|thức uống","싸게 해 주세요|bán rẻ thôi cô (chú, anh, chị...)","다음에 또 오세요|mời lần sau lại đến nữa nhé","소설책|sách tiểu thuyết","수박|dưa hấu","망고|xoài","모자|mũ, nón","주스|nước ép hoa quả, sinh tố","손님|khách hàng","주인|chủ cửa hàng","귤|quả quýt","여보세요|alô","세일|hạ giá","무엇= 무엇을 =뭘|gì, nào","마트|siêu thị lớn","찾다|tìm, kiếm","전자상가|khu bán hàng điện tử","어때요?|như thế nào","문구점|cửa hàng văn phòng phẩm","얼마|bao nhiêu","너무|rất, quá","주다|cho","비싸다|đắt","드리다|trao, đưa, cho, biếu, tặng","싸다|rẻ","어서 오세요|xin mời vào","또|nữa, thêm","뭘 찾으세요?|anh (chị) tìm gì ạ?","생선|cá","티셔츠|áo phông","카메라|máy ảnh","동생|em","왜|tại sao","남동생|em trai","과자|bánh kẹo","여동생|em gái","세일|giảm giá, sale","시장|chợ; thị trưởng (hai từ đồng âm khác nghĩa)","냉장고|tủ lạnh","바쁘다|bận","하지만|nhưng mà","아프다|đau, ốm","안 / 속|bên trong (khác sắc thái sử dụng)","기분|tâm trạng","좁다|chật, hẹp","기분이 좋다|tâm trạng tốt","디자인|thiết kế","기분이 나쁘다|tâm trạng xấu","색깔|màu sắc","기쁘다|vui","가격 = 값|giá cả","배가 고프다|đói bụng","노트북|máy tính xách tay (laptop)","배가 부르다|no bụng","예쁘다|xinh đẹp","나쁘다|xấu","쓰다|viết","국|canh","국수|mì, bún","김치|kim chi","맛|mùi vị","불고기|thịt nướng","맛있다|ngon","된장찌개|canh tương","맛없다|không ngon","달다|ngọt","냉면|mì lạnh","쓰다|đắng","떡|bánh gạo","짜다|mặn","라면|mì gói","시다|chua","삼겹살|thịt ba chỉ","맵다|cay","김치찌개|canh kim chi","싱겁다|nhạt","갈비탕|canh sườn bò","특히|đặc biệt","삼계탕|gà tần sâm","숟가락|thìa, muỗng","볶음밥|cơm chiên, cơm rang","젓가락|đũa","갈비|sườn","메뉴|thực đơn","컵|cốc, ly","아내|vợ","테이블|bàn ăn","종업원|người phục vụ nhà hàng","더|thêm, nữa, càng","손님|khách","병|chai, lọ, bình","흡연석|chỗ được hút thuốc lá","레몬|chanh","금연석|chỗ cấm hút thuốc lá","만들다|làm, tạo nên","드시다|dùng, ăn (kính ngữ)","맛있게|một cách ngon lành","반찬|món ăn phụ","물|nước","여러|nhiều, vài","인삼차|trà sâm","케이크|bánh kem","콜라|coca cola","보통|bình thường","영수증|hóa đơn","어서|xin mời","주문하다|gọi món","소금|muối","계산하다|tính toán, tính tiền","설탕|đường","계산서|phiếu tính tiền","앉다|ngồi","가지|cà tím","음식|thức ăn","항상|luôn luôn","좀|một chút","고추|ớt","그래서|vì vậy","닭고기|thịt gà","기다리다|chờ đợi","고기|thịt","남편|chồng","잠깐만|chỉ một lát","왼쪽 =좌|bên trái","아래 / 밑|bên dưới, phía dưới","오른쪽 =우|bên phải","안=속|trong","양쪽|hai phía","밖=바깥|ngoài","건너편|đối diện","옆|bên cạnh","맞은편|đối diện","사이|giữa(khoảng)","똑바로|thẳng","가운데|giữa","쭉|thẳng, đi thẳng","중간|giữa","직진|đi thẳng","앞|trước","동|đông","뒤|sau","서|tây","남|nam","미용실|tiệm cắt tóc","북|bắc","화장대|bàn trang điểm","기숙사|ký túc xá","주택|nhà riêng","단독주택|nhà đơn lập","아파트|nhà chung cư","복잡하다|phức tạp","식탁|bàn ăn","불편하다|bất tiện","안방|phòng trong","공부방|phòng học","사용하다|sử dụng, dùng","거실|phòng khách","부엌|bếp","자취 집|nhà thuê","정원|vườn","현관|lối vào, cổng vào","베란다|ban công","지하|hầm, dưới lòng đất","오피스텔|nhà văn phòng","친절하다|thân thiện","세탁실|phòng giặt đồ","편리하다|tiện lợi","침실|phòng ngủ","편하다|thoải mái","침대|giường","하숙비|tiền thuê nhà trọ","책장|tủ sách","하숙집|nhà trọ","경찰서|sở cảnh sát","소방서|đồn cứu hoả","혼자|một mình","세탁소|tiệm giặt ủi","옷장|tủ quần áo","박물관|viện bảo tàng","소파|sa-lông, ghế sofa","슈퍼마켓|siêu thị","탁자|bàn ăn","역|ga","신발장|tủ giày","지하철역|ga tàu điện ngầm","빵집|tiệm bánh","버스 정류장|trạm, điểm dừng xe buýt","꽃집|tiệm bán hoa","할아버지|ông nội","외할머니|bà ngoại","할머니|bà nội","아버지|bố","외할아버지|ông ngoại","어머니|mẹ","오빠|anh trai","근처|gần","언니|chị gái","나중에 / 앞으로|sau này / từ nay trở đi (không hoàn toàn đồng nghĩa)","나= 저|tôi","대가족|đại gia đình","댁|nhà (kính ngữ)","누나|chị gái","되다|được, trở thành","형|anh trai","드시다|dùng, ăn, uống (kính ngữ)","장사를 하다|buôn bán","교수|giáo sư","분|vị, người (kính ngữ)","연구원|người nghiên cứu","막내|em út","군인|bộ đội","사촌|anh chị em họ","사업가|doanh nhân","삼촌|chú, cậu","변호사|luật sư","생신|sinh nhật (kính ngữ 생일)","경찰관|cảnh sát","성함|tên, quý danh (kính ngữ)","통역사|người thông dịch","연세|tuổi (kính ngữ của 나이)","농부|nông dân","열심히|một cách chăm chỉ","사업을 하다|kinh doanh","올해|năm nay","아들|con trai","외동딸|con gái duy nhất","딸|con gái","외아들|con trai duy nhất","말씀하시다|thưa chuyện, nói (kính ngữ","유치원생|trẻ mẫu giáo","말씀|lời nói","잡수시다|dùng, ăn (kính ngữ)","출장을 가다|đi công tác","전공하다|học chuyên ngành","강아지|chó con, cún con","주무시다|ngủ (kính ngữ)","결혼식|lễ cưới","진지|cơm (kính ngữ)","계시다|có, ở (kính ngữ)","초등학생|học sinh tiểu học","고모|cô","큰아버지|bác trai","고모부|dượng (chồng của cô)","큰어머니|bác gái","근무|làm việc","큰형|anh trai cả","봄|mùa xuân","도와주다|giúp đỡ cho","여름|mùa hè","돕다|giúp đỡ","가을|mùa thu","목도리|khăn quàng cổ","겨울|mùa đông","반바지|quần soóc","따뜻하다|ấm áp","반팔옷|áo cộc tay","덥다|nóng","부츠|giày bốt, giày ủng","춥다|lạnh","비슷하다|tương tự, giống","쌀쌀하다|se se lạnh","시끄럽다|ồn ào, ầm ĩ","비가 오다/내리다|trời mưa","아름답다|đẹp(người, vật)","비가 그치다|mưa tạnh","예쁘다|đẹp(người)","눈이 오다/ 내리다|tuyết rơi","스키|trượt tuyết","눈이 그치다|tuyết ngừng rơi","스키장|sân trượt tuyết","맑다|trong xanh","스노보드|ván trượt tuyết","흐리다|u ám, âm u","우산|ô, dù che mưa","바람이 불다|gió thổi","입다|mặc","구름이 끼다|nhiều mây","장갑|găng tay, bao tay","해=태양|mặt trời","좁다|hẹp","비|mưa","추억|kỷ niệm, ký ức","눈|tuyết","필요하다|cần thiết, cần","구름|mây","하늘|trời, bầu trời","기온|nhiệt độ không khí","하얀눈|tuyết trắng","영상|trên 0 độ, độ dương","호수|hồ","영하|dưới 0 độ, độ âm","쯤|khoảng, khoảng chừng","도|độ","기온|nhiệt độ","사진|ảnh","가장 =제일|nhất","사진을 찍다|chụp ảnh","곱다|tốt, đẹp, tử tế, xinh xắn","함께|cùng với","긴팔 옷|áo dài tay","빨간색|màu đỏ","깨끗하다|sạch sẽ","해수육장|bãi tắm biển","노란색|màu vàng","단풍|lá phong, lá mùa thu","졸리다|buồn ngủ","답장|thư hồi âm","머리|đầu, tóc","얼굴|khuôn mặt, nét mặt","짧다 ><길다|ngắn><dài","즐겁다|vui vẻ, vui","돌아가다|quay trở về","귀국하다|trở về quê","답장을 보내다|gửi tin trả lời","집 전화|điện thoại nhà riêng","답장을 받다|nhận tin trả lời","공중|công cộng","여보세요?|a lô?","공중전화|điện thoại công cộng","(...) 계세요?|có (...) ở đấy không?","휴대|di động, cầm tay","지금 없는데요|bây giờ không có ở đây","그런데요?|rồi sao ạ?","거기 (...) 지요?|có phải đó là (...) không?","전화요금|phí điện thoại","실례지만 누구세요?|xin lỗi, ai đấy ạ?","전화카드|thẻ điện thoại","국내전화|điện thoại quốc nội","메모 전해 드리겠습니다.|tôi sẽ chuyển lời nhắn.","국제전화|điện thoại quốc tế","말씀 전해 드리겠습니다|tôi sẽ chuyển lời.","수신자 부담|điện thoại người nhận trả tiền","잠깐 외출하셨는데요|đi ra ngoài một lúc rồi.","인터넷 전화|điện thoại internet","눈을 뜨다|mở mắt, thức giấc","국가 번호|mã số quốc gia","지역 번호|mã số khu vực","그분|vị, ngài ấy","전화를 걸다/ 하다|gọi điện thoại","깨우다|đánh thức","전화를 바꾸다|chuyển điện thoại cho ai đó","남기다|để lại, còn lại","통화 중이다|điện thoại bận, máy đang bận","내다|đưa ra","문자메시지를 보내다|gửi tin nhắn","문자메시지를 받다|nhận tin nhắn","대사관|đại sứ quán","들어오다|đi vào","메모 좀 전해 주세요.|xin hãy chuyển hộ lời nhắn.","말씀 드리다|thưa chuyện, nói (kính ngữ)","말씀 좀 전해 주세요.|xin hãy chuyển lời giúp.","맞다|đúng","누구라고 전해 드릴까요?|tôi sẽ nhắn lại là ai gọi đến ạ?","틀리다|sai","다시 전화하겠습니다|sẽ gọi lại sau","사장님|giám đốc","외국|nước ngoài","소리|âm thanh, tiếng","무겁다|nặng","약속|cuộc hẹn","잘못|sai, sai xót, nhầm lẫn","얼마나|bao nhiêu, bao lâu","다시|lại","정하다|quyết định","짐|hành lý","전화가 오다|cuộc gọi đến","역사|lịch sử","전화를 받다|nhận điện thoại","전화를 끊다|kết thúc cuộc gọi","빨리|nhanh","잠깐만|một chút, một","알람|báo thức","근처|gần, ngay cạnh","가볍다|nhẹ","종일|suốt cả ngày","졸업식|lễ tốt nghiệp","거의|gần như, hầu như","전화 잘못 거셨습니다|gọi nhầm, gọi sai sđt","손수건|khăn tay","생신|sinh nhật (kn của 생일)","넥타이|cà vạt","카드|thiệp","귀걸이|hoa tai, bông tai","목걸이|dây chuyền","축하 노래|bài hát chúc mừng","반지|nhẫn","잔치|tiệc","꽃다발|lãng hoa, bó hoa","초대|mời","선물을 주다|tặng quà","나이|tuổi","선물을 받다|nhận quà","선물을 고르다|chọn quà","선물을 드리다|tặng quà","세|tuổi (kính ngữ của 살)","금반지|nhẫn vàng","지갑|cái ví","길다|dài","화장품|mỹ phẩm","꼭|nhất định","되다|được, trở nên, trở thành","한식당|nhà hàng hàn","레스토랑|nhà hàng","행복하다|hạnh phúc","먼저|trước","향수|nước hoa","웃다|cười","화장하다|trang điểm","번째|lần","환갑|tiệc mừng thọ 60 tuổi","부르다|gọi, hát","생활|sinh hoạt","스웨터|áo len","송이|bông (danh từ số đếm)","스파게티|món mì ý","뷔페|buffet","시청|ub thành phố, tòa thị chính","마음|tấm lòng, lòng","아빠|ba, bố","들다|tiêu tốn, cầm, nhấc, lấy","엄마|mẹ, má","마음에 들다|hài lòng, vừa lòng","오래간만|lâu ngày không gặp","맏아들|con trai đầu lòng","이탈리아|italy, ý","맏딸|con gái đầu lòng","장미|hoa hồng","타다|đi lên, lên, cưỡi","짧다|ngắn","요즘|gần đây, dạo này","참|rất","조금|hơi, một chút","첫|đầu tiên, thứ nhất","준비하다|chuẩn bị","피자|bánh pizza","경기|trận đấu","태권도|taekwondo","배구|bóng chuyền","요가|yoga","축구하다|bóng đá","마라톤|chạy ma-ra-tông","탁구|bóng bàn","스케이트|trượt băng","배드민턴|cầu lông","볼링|bowling","테니스|quần vợt, tennis","조깅|chạy bộ","고등학교|trường trung học phổ thông","책 읽기|việc đọc sách","기초|cơ sở, cơ bản","독서|việc đọc sách","도시락|cơm hộp","사진 찍기|việc chụp ảnh","동아리방|câu lạc bộ","그림 그리기|việc vẽ tranh","디지털카메라|máy ảnh kỹ thuật số","음악 감상(하기)|việc nghe nhạc","만화책|truyện tranh","여행(하기)|việc đi du lịch","묻다|hỏi","운동(하기)|việc tập thể thao","믿다|tin, tin tưởng","영화 보기|việc xem phim","우표 수집|sưu tập tem","우표 모으기|sưu tập tem","아침마다|mỗi sáng","컴퓨터 게임(하기)|việc chơi trò chơi điện tử","앞으로|sau này, phía trước","어렵다|khó","언제나|bất cứ khi nào","자주|hay, thường xuyên","오토바이|xe máy","가끔|thỉnh thoảng","거의 안~|hầu như không","유럽|châu âu","전혀|hoàn toàn","자막|phụ đề","잘하다|làm tốt","못하다|không thể làm được","피아노|piano","보통이다|làm bình thường","조금 하다|làm được một chút","한글|chữ hangeul","가곡|ca khúc, bài hát","해외여행|du lịch nước ngoài","가요|dân ca","통역하다|thông dịch","걱정하다|lo lắng","치다|đánh, chơi (thể thao)","건강|sức khoẻ","취미|thú vui, sở thích","걷다|đi bộ","타다|phê, nộp phí ga, nhận tiền bảo","정도|mức độ, khoảng","경치|cảnh trí, phong cảnh","주로|chủ yếu","준비물|đồ chuẩn bị","간식|bữa phụ, quà vặt","채팅하다|chat với","버스|xe buýt","육교|cầu vượt","기차|tàu hoả","지하도|đường hầm","택시|taxi","신호등|đèn tín hiệu giao thông","지하철|tàu điện ngầm","고속도로|đường cao tốc","도로|đường, đại lộ","자동차|ô tô","내리다|xuống","배|thuyền","갈아타다|đổi (phương tiện giao thông)","비행기|máy bay","버스 정거장|trạm, điểm dừng xe buýt","자전거|xe đạp","남산|núi namsan","전차|tàu điện","노랗다|màu vàng","세옴|xe ôm","시클로|xích lô","빨갛다|màu đỏ","어떻게|như thế nào","야경|quang cảnh buổi tối","시내|trung tâm thành phố, nội thành","요금|tiền vé, cước phí","요리 학원|trung tâm dạy nấu ăn","지각하다|muộn, trễ","시간이 걸리다|mất thời gian","모범택시|taxi cao cấp","파랗다|màu xanh da trời","개인택시|taxi cá nhân","편의점|cửa hàng tiện lợi","고속버스|xe buýt cao tốc","학생회관|hội quán sinh viên","시내버스|xe buýt nội thành","기차역|ga tàu hoả","버스 터미널|bến xe khách","교통 카드|thẻ giao thông","주차장|bãi đỗ xe","마을버스|xe buýt tuyến ngắn","주유소|trạm xăng","매표소|quầy vé","길이 막히다|tắc đường","교통사고가 나다|xảy ra tai nạn giao thông","지하철 노선도|bản đồ tuyến tàu điện ngầm","횡단보도|vạch, lối băng sang đường","보낸 사람|người gửi","받는 사람|người nhận","선배|tiền bối","보낸 날짜|ngày gửi","후배|hậu bối","제목|đề mục, tiêu đề","상사|cấp trên","예절|lễ nghi, phép tắc","부하|cấp dưới","N 와/과 비슷하다|giống với..., tương tự với n","주인|chủ nhân","비슷하다|giống, tương tự","알다|biết","방문하다|thăm hỏi","악수하다|bắt tay","가져가다|mang đi, mang theo","박수하다|vỗ tay","착하다|hiền","몸|cơ thể","팝콘|bỏng ngô (bắp rang bơ)","만지다|sờ, chạm","조심하다|cẩn thận, thận trọng","크림|kem","손을 씻다|rửa tay","초대를 받다|nhận lời mời","걱정|lo lắng","창문을 닫다|đóng cửa sổ","들어가다|đi vào","가방을 들다|cầm túi xách","신발을 벗다|cởi giày dép","들다|vào, cầm, ...","벗다|cởi, tháo, bỏ","텔레비전을 켜다|bật ti vi","모르다|không biết","켜다|bật","몰라요|không biết (bất quy tắc 르)","끄다|tắt, dập","어른|người lớn","여권|hộ chiếu","손|tay","우산|ô, dù","이야기를 듣다|nghe câu chuyện","안경|kính","그냥|cứ...","친절하다|tử tế, thân thiện, ân cần","상담소|trung tâm tư vấn","착하다|hiền, tốt bụng","인사하다|chào hỏi","명함|danh thiếp","소리를 내다|phát ra âm thanh","대통령|tổng thống","정장|com-lê","정부|chính phủ","동료|đồng nghiệp","의상|y phục, trang phục","약속|cuộc hẹn, sự hứa hẹn","물세탁|giặt nước","약속하다|hứa hẹn","이따가|lát nữa, chút nữa","약속을 지키다|giữ lời hứa","약속을 안 지키다|thất hứa, không giữ lời hứa","수선하다|sửa chữa, sửa lại quần áo","약속을 못 지키다|không thể giữ lời hứa","약속을 취소하다|huỷ cuộc hẹn","약속을 바꾸다|thay đổi cuộc hẹn","헤어지다|chia tay","연락하다|liên lạc","바꾸다|thay đổi","그대로|cứ giữ nguyên","만남의 광장|quảng trường gặp gỡ","봄바람|gió xuân","안내 데스크|bàn hướng dẫn","정류장|trạm dừng xe bus","전화 통화하다|nói chuyện điện thoại","쇼핑몰|khu mua sắm","점검하다|kiểm tra","주차 하다|đỗ xe","외출하다|đi ra ngoài","담배를 피우다|hút thuốc","N 에 + 손대다:)|chạm tay, bắt tay, chạm tay (vào)","떠들다|làm ồn","잡답금지|cấm n/c phiếm, tán dó","9 시 정각|đúng 9 giờ","연구실|phòng nghiên cứu","절대|tuyệt đối","출입금지|cấm ra vào","괜찮다|không sao, không có gì","등산화|giày leo núi","복잡하다|đông đúc, phức tạp","간식|món ăn nhẹ","미술관|bảo tàng mĩ thuật","빠지다|rơi vào, rụng, rời, thiếu sót","지하철 역|ga tàu điện ngầm","회비|hội phí","늦게|1 cách muộn","변경하다|thay đổi, sửa đổi, chữa","바딘 광장|quảng trường ba đình","늦다|chậm, muộn","약속을 변경하다|thay đổi cuộc hẹn","기대다|dựa vào","벌|bộ (quần áo)","노트북|notebook, máy tính xách tay","켤레|đôi (giày, tất)","누구나|ai cũng thế, mọi người","쌍|đôi (khuyên tai)","다양하다|đa dạng","장|tờ, trang","만|chỉ","송이|bông, chùm, đóa","빠르다|nhanh","바구니|giỏ, rổ","샤프|bút chì kim","상자|hộp, thùng","쉽게|dễ dàng","봉지|túi giấy","슈퍼|siêu thị, super","찾다|tìm kiếm","신다|đi, xỏ (giày)","곳|nơi","싱겁다|nhạt, nhạt nhẽo","맞다|vừa, đúng, trúng, đấm","싸다|đóng gói, bọc","어울리다|phù hợp","유행하다|thời trang, thịnh hành","주문하다|đặt hàng, gọi món","제품|sản phẩm","계산하다|tính tiền","핸드백|túi xách tay","교환하다|đổi đồ","팔다|bán","환불하다|trả tiền (lấy lại tiền)","튼튼하다|chắc chắn","필요하다|cần, cần thiết","두껍다|dày","필요 없다|không cần","얇다|mỏng","할인점|cửa hàng hạ giá","손목시계|đồng hồ đeo tay","단어|từ mới","어휘|từ vựng","여권|hộ chiếu, passport","마음에 들다|hài lòng, thích","현금|tiền mặt","보여 주다|cho xem","뜨겁다|nóng (đồ ăn)","싱싱하다|tươi ngon","단순하다|đơn giản","사탕 = 캔디|kẹo","화려하다|sặc sỡ","껌|kẹo cao su","기능|kỹ năng, chức năng","씹다|nhai","부드럽다|nhẹ nhàng, mềm mại","이마|trán","소아과|khoa nhi","눈|mắt","이비인후과|khoa tai mũi họng","눈썹|lông mày","안과|nhãn khoa, khoa mắt","코|mũi","치과|nha khoa, khoa răng","손가락|ngón tay","예방주사|tiêm phòng","배|bụng","주사를 맞다|tiêm","무릎|đầu gối","감기약|thuốc cảm","발가락|ngón chân","처방하다|kê đơn thuốc","종아리|bắp chân","가렵다|ngứa","발|bàn chân","검사하다|kiểm tra","허리|eo","끓이다|đun, nấu","손|bàn tay","냄비|cái nồi","가슴|ngực","눈을 뜨다|mở mắt","입술|môi","두통약|thuốc đau đầu","입|miệng","따갑다|nhức, buốt","머리|tóc","민간요법|liệu pháp dân gian","발목|cổ chân","보관하다|bảo quản, giữ gìn","등|lưng","복용|uống thuốc","귀|tai","부러지다|bị gãy (tay, chân)","엉덩이|mông","붓다|sưng","다리|chân, cẳng chân","비타민 C|vitamin c","팔|tay","설사하다|bị tiêu chảy","어깨|vai","프로그램|chương trình","턱|cằm","코미디|hài, kịch","감기에 걸리다|bị cảm, cúm","파전|bánh kếp","기침하다|ho","증상|triệu chứng","열이 나다|sốt","약 복용법|cách uống thuốc","알약|thuốc viên","주의|chú ý","가루약|thuốc bột","서다|đứng","물약|thuốc nước","눕다|nằm","내과|khoa nội","주의점|điểm cần chú ý","외과|khoa ngoại","다치다|bị thương, bị đau","흔들리다|lung lay (răng)","해열제|thuốc giảm sốt","3회|3 lần","진찰하다|khám bệnh","씩|từng, từng...","차이|chênh lệch","식전|trước khi ăn","약을 바르다|bôi thuốc","식후|sau khi ăn","유지하다|duy trì","잡다|nắm bắt","재채기하다|hắt xì hơi","효과|hiệu quả","처방전 = 내복약|đơn thuốc","코감기에 걸리다|bị sổ mũi","치료 받다|chữa bệnh","빠른|nhanh","카페인|cafein","종합감기약|thuốc cảm tổng hợp","코를 풀다|xỉ mũi","어린아이|trẻ em","파다|đào, khoan","닿다|chạm","놓다|để, đặt","교회|nhà thờ","임신부|phụ nữ mang thai","푹 자다|ngủ đủ giấc","복용 전|trước khi uống thuốc","병에 걸리다|bị mắc bệnh","상의하다|trao đổi tư vấn","다치다|bị trầy, bị thương","이상|trở lên, lạ, bất thường","알려 주다|cho biết","콧물이 나오다|sổ mũi","규칙적이다|điều độ, đều đặn","배탈이 나다|bị rối loạn tiêu hóa","적절하다|thích hợp","소화가 안 되다|khó tiêu","눈병|bệnh về mắt","전염|truyền nhiễm","더럽다|bẩn","상처가 나다|xảy ra vết thương","만지다|chạm, sờ","피가 나다|chảy máu","모이다|tập chung, tập hợp","심하다|nặng","수건|khăn tay","두통|đau đầu","바로|ngay","치통|đau răng","초여름|đầu mùa hè","복통|đau bụng","조금씩|từng chút một","진통제|thuốc giảm đau","장마|mùa mưa","소화제|thuốc tiêu hoá","휴가철|kỳ nghỉ phép","그리고|và, và sau đó","그렇지만|nhưng mà","그러나|thế nhưng","그런데|tuy nhiên, tuy vậy","하지만|nhưng","그래서|nên, vì vậy","그러면/그럼|vậy thì, thế thì","소식|tin, tin tức","편지|thư","사귀다|kết bạn","엽서|thiệp","계획을 세우다|lập kế hoạch","소포|bưu kiện","계획|âm mưu, đề án","봉투|phong bì, phong thư","개강하다|khai giảng","우표|tem","빨간불|đèn đỏ","사진기|máy chụp ảnh","우편번호|mã bưu chính","빌라|biệt thự","귀하|quý khách, các ngài","눈사람|người tuyết","올림 = 드림|kính thư (dùng sau tên người viết)","빠른우편|điện tín nhanh","그건|cái đó","등기|thư bảo đảm","길을 건너다|băng qua đường","항공편|thư gửi đường hàng không","발음|phát âm","붙이다|gắn vào, kèm theo","2 월말|cuối tháng 2","부치다|gửi","시험을 잘 보다|thi tốt","고장나다|hỏng hóc","택배|sự vận chuyển","깨지다|vỡ","특징|đặc biệt","배편|đường biển","눈썰매장|sân trượt tuyết","정확하다|chính xác","요금|lệ phí","무게|trọng lượng","(김치를) 담그다|muối kim chi","넣다|bỏ vào.","무게를 재다|cân trọng lượng","서울 무역|khu buôn bán seoul","말하기 대회|cuộc thi nói","세트|set, bộ","수목원|vườn cây","자세한|tỉ mỉ, chi tiết, cặn kẽ","대회|đại đội","신입생|tân sinh viên","한 턱 내다|chiêu đãi","진심|chân thành","배달하다|vận chuyển, giao hang","환영하다|hoan nghênh","서류|tài liệu","모임|buổi gặp mặt","취직하다|xin việc","한국어능력시험|thi năng lực tiếng hàn, topik","중요하다|trọng yếu, quan trọng","등|giải, vân vân","안전하다|an toàn","힘|sức, sức mạnh","약|khoảng chừng, gần","합격하다|đỗ","별일|sự cố","불합격하다|trượt","그동안|trong thời gian qua","조심하다|cẩn thận, cẩn trọng","마을버스|xe bus tuyến ngắn, xe bus làng","덕수궁|cung doksu","셔틀버스|xe buýt đưa đón","일반택시|taxi thường","발표회|buổi phát biểu","콜택시|taxi gọi tổng đài","배달원|nhân viên đưa hang","색연필|bút chì màu","리무진택시|taxi limousine, cao cấp","버스 전용|xe bus chuyên dụng","1 번 출구|cổng số 1, cửa ra số 1","강의하다|giảng dạy","1 호선|đường tàu số 1","콩잎|lá đậu","환승역|ga chuyển","퇴근시간|giờ tan tầm, giờ cao điểm","갈아타는 곳|nơi đổi tuyến","자리|chỗ ngồi, dấu tích, vết tích","방면|hướng","오랫동안|trong thời gian dài","행|đi, chuyến đi, hướng đi","나중에 = 앞으로|sau này","노선도|sơ đồ đường tàu","양보하다|nhường, nhường cho","골목|ngõ, hẻm","가지고|đối với","모퉁이|góc đường","무료|miễn phí","건널목|lối xe lửa đi qua","월드컵경기장|sân vận động worldcup","삼거리|ngã ba","유명하다|nổi tiếng","사거리|ngã tư","섬=도|đảo, hòn đảo","버스전용도로|đường dành riêng cho xe bus","나오다|xuất hiện","우회전하다|rẽ phải","계속|tiếp tục, liên tục","좌회전하다|rẽ trái","직진하다=곧장 가다|đi thẳng","일어나다|thức dậy, đứng dậy.","유턴하다|quay đầu (xe)","사거리를 지나다|đi qua ngã tư","마지막|cuối cùng","올림픽공원|công viên olympic","수도|thủ đô","이해하다|hiểu","지나가다/건너가다|đi qua, vượt qua, băng qua","목적지|nơi đến","난타|nanta, chương trình biểu diễn nhạc gõ","담요|chăn màn","보이다|trông có vẻ","나오다|ra, xuất hiện","실력|thực lực","길이 막하다|tắc đường","능력|năng lực","전통|truyền thống","몸이 불편한 사람|người khuyết tật","보여 주다|cho thấy","횡단보도|lối sang đường","신청|đăng kí","연극|kịch","공연|buổi biểu diễn","아기|em bé","공연장|sân biểu diễn, rạp","모이다|tập trung tập hợp","궁금하다|thắc mắc, tò mò","시외전화|điện thoại liên tỉnh","담당자|người phụ trách","시내전화|điện thoại nội địa","메모|ghi nhớ, ghi tóm tắt","국가 번호|mã quốc gia","물어보다|hỏi","지역 번호|mã khu vực","부탁드리다|nhờ","통화하다|nói chuyện điện thoại","통화 중이다|máy bận","상품|sản phẩm","사무실에 안 계시다|không có mặt ở văn phòng (kính ngữ)","연결하다|nối, kết nối","안내하다|hướng dẫn","번호를 누르다|bấm số","에 대해서|về, đối với","* 별표|phím sao","연락처|địa chỉ liên lạc","(#) 우물정자|phím thăng","예약되다|được đặt trước","진동으로 하다|để chế độ rung","예약하다|đặt trước","배터리가 나가다|hết pin","외출 중이다|đang đi ra ngoài","곧|ngay lập tức","인사|chào hỏi","관광|thăm quan, du lịch","취소하다|huỷ bỏ","끄다|tắt","투어|tua du lịch","나가다/나오다(마중을)|đi ra (đón tiếp)","팩스|fax","느리다|chậm","확인하다|xác nhận, chứng thực","관심|quan tâm","자리를 비우다|vắng mặt","잠깐만|một chút, một lát","연결하다|liên kết, nối","연락드리다|liên lạc cho","곧|ngay, ngay lập tức","관광|tham quan","끄다|tắt dập","나가다|đi ra ngoài","예매하다|đặt mua trước","담당자|người đảm đương","이용하다|sử dụng","메시지=문자|tin nhắn","취소하다|huỷ","물어보다|thử hỏi","한국학과|khoa tiếng hàn","학인하다|kiểm tra, xác nhận","비행기표|vé máy bay","멜로 영화|phim tâm lý xã hội","공포 영화|phim kinh dị","불행하다|bất hạnh","에스에프(SF) 영화|phim khoa học viễn tưởng","즐겁다|vui","지루하다|buồn tẻ","코미디 영화|phim hài","외롭다|cô đơn","영화 제목|tên phim","우울하다|buồn rầu","영화 감독|đạo diễn phim","심심하다|buồn chán","영화 배우|diễn viên phim","무섭다|sợ hãi","팬|người hâm mộ, fan","놀라다|ngạc nhiên","연기하다|diễn xuất","웃기다|buồn cười","상영하다|trình chiếu","울다|khóc","기쁘다|mừng, vui mừng","신나다|thích thú, hứng khởi","슬프다|buồn","화나다|giận giữ, cáu","기사|bài báo, ký sự","잘생겼다|đẹp trai, có ngoại hình ưa nhìn","그립다|nhớ nhung","외국 친구|bạn nước ngoài","검색하다|tìm kiếm","금일|ngày hôm nay","날씬하다|thon thả, gầy, mảnh mai","남녀|nam nữ","매진|bán hết","처음|lần đầu","미래|tương lai","웃음|nụ cười","바다낚시|câu cá ở biển","판매중|đang bán","사랑|tình yêu","영화 상영|đang chiếu phim","상상하다|tưởng tượng","이별|cuộc chia tay, chia ly","상영 시간|giờ chiếu","우주|vũ trụ","소중하다|quý trọng","전쟁|chiến tranh","속|trong, bên trong (bản thân)","선물하다|tặng quà","골인|ghi bàn, về đích","돌아가시다|mất, qua đời","멋있다|đẹp, ngầu","연기|sự diễn xuất","두렵다|e ngại, lo sợ","여배우|diễn viên nữ","부끄럽다|thẹn thùng, ngại","다르다|khác","값=가격|giá, giá cả","애인|người yêu","상영 중이다|đang trình chiếu","인기|sự yêu thích","밖|bên ngoài","예매|việc đặt mua trước","밤경치|cảnh đêm","인기|phổ biến yêu mến, nối tiếng","분위기|bầu không khí","최고|cao nhất, tối cao","편|phía","기념일|ngày kỉ niệm","소풍을 가다|đi dã ngoại","휴가|kỳ nghỉ","설|tết","공휴일|ngày nghỉ công","설날|tết nguyên đán","양력설날 = 신정|tết dương lịch","연휴|nghỉ dài ngày","설날|tết âm lịch","성묘|tảo mộ (thanh minh)","개막식|lễ khai mạc","세배(를) 하다|lạy mừng bố, mẹ, ông bà đầu năm","폐회식|lễ bế mạc","세뱃돈|tiền mừng tuổi","한글날|ngày kỉ niệm chữ hàn (9- 10)","복을 받다|được may mắn, hạnh phúc","국경일|quốc khánh","새해 복 많이 받으세요|chúc mừng năm mới","개교기념일|ngày thành lập trường","소원을 빌다|ước, cầu mong","글쓰기 대회|hội thi viết","차례를 지내다|cúng tổ tiên","식물원|vườn thực vật","차례 (제사)|lễ cúng tết","동물원|vườn thú","세배|sự vái lạy","전통문화|văn hóa truyền thống","추석 = 한가위|trung thu","문화체험|trải nghiệm văn hoá","보름달|trăng rằm","체험|trải nghiệm","보름달이 뜨다|trăng rằm mọc","민속놀이|trò chơi dân gian","밝다|sáng","놀이|trò chơi","약식|món ăn bổ dưỡng","출순|mừng thọ 70","부럼|quả hạch","음력|âm lịch","부침개|bánh rán, bánh hành","양력|dương lịch","연날리기|thả diều","성탄절 = 크리스마스|lễ giáng sinh","강강술래|múa vòng tròn","약혼식|lễ đính hôn","씨름|vật, đấu vật","결혼식|lễ kết hôn","더위팔기|bán cái nóng (tục lệ ngày rằm hq)","결혼기념일|kỷ niệm ngày cưới","떡국|canh bánh toek","제사|sự cúng tế, sự cúng giỗ","땅콩|lạc, đậu phộng","집들이|tiệc tân gia","입에 맞다|hợp khẩu vị","돌찬지|tiệc thôi nôi","쥐불놀이|trò đốt ống bơ","밸런타인데이|ngày valentine 14-2","오곡밥|cơm ngũ cốc","세계 여성의 날|quốc tế phụ nữ 8-3","호두|quả óc chó","독립기념일|ngày lễ độc lập","회식|liên hoan công ty","노동절|quốc tế lao động 1-5","잡채|rau trộn","어린이날|quốc tế thiếu nhi 1-6","현중일|ngày thương binh liệt sĩ","(차가) 밀리다|xe cộ ùn ứ","스승의 날|ngày nhà giáo hàn quốc","열다|mở","개업식|lễ khai trương","닫다|đóng","취임식|lễ khánh thành","상|giải thưởng","당선식|lễ bầu cử","외국인|người nước ngoài","임관식|lễ bổ nhiệm","떠나다|rời đi","묵다|trọ, ở","콘도|khu nghỉ dưỡng","마중이다|đón","이동|di động, di chuyển","배웅하다|tiễn","빼다|bỏ qua, xoá bỏ","버리다|vứt, bỏ đi","올라오다|lên tới, bắt kịp/ trèo lên, lên","잃다|mất","개의하다|quan tâm, lo lắng","잊다|quên","바라다|mong đợi","잊어버리다|quên mất","이유|lý do","잃어버리다|bị mất, rơi mất","우편물|thư","모이다|tập trung, tập hợp","원하다|muốn","줍다|lượm, nhặt","소망|ước nguyện","차리다|sắp xếp","학비를 벌다|kiếm tiền học phí","윗사람|người bề trên","취직하다|kiếm việc, xin việc","아랫사람|người cấp dưới","단발 머리|tóc tém, tóc ngang vai","파마 머리|tóc uốn","잘생겼다|đẹp trai","파마를 하다|uốn xoăn","모양|hình dạng","생머리|tóc để tự nhiên, tóc thẳng","동근|tròn","앞머리|tóc mái","다이어트|ăn kiêng","자르다|cắt","멋있다|có phong cách, đẹp","머리를 자르다|cắt tóc","귀엽다|đáng yêu, dễ thương","어둡다|tối","까맣다|đen","얼굴|khuôn mặt","잘 웃기다|cười tươi","살이 빼다|gầy đi","바닷가|bãi biển","살이 찌다|béo lên","줄|dây, dây đeo","통통하다|đầy đặn","열쇠|chìa khóa","보통이다|bình thường","열쇠고리|móc treo khoá","지퍼|khoá kéo","정리하다|sắp xếp","선풍기|quạt máy","운동복|quần áo thể thao","인기가 많다|nhận được nhiều yêu thích","주머니|túi tiền, túi quần","국내여행|du lịch trong nước","비행기 표|vé máy bay","신혼여행|tuần trăng mật","일정|lịch trình, thời gian biểu","가족 여행|du lịch gia đình","비자를 받다|nhận visa","배낭여행|du lịch ba lô","공전|cung điện","독립광장|quảng trường độc lập","여행 상품|chương trình du lịch (tour du lịch)","마차|xe ngựa","문화재|tài sản văn hoá","민박|trọ ở nhà dân","여권을 만들다|làm hộ chiếu","콘도|chỗ ở (cho nhiều người)","방문|thăm viếng","1박2일|2 ngày 1 đêm","쇼|buổi trình diễn","관광지|điểm du lịch","약수|nước suối","입장료|tiền vé vào cửa","유람선|du thuyền","여행사|công ty du lịch","일출|bình minh","예약|việc đặt trước","전통 놀이|trò chơi truyền thống","왕궁|hoàng cung","조식|bữa sáng","옛|xưa, cũ","보험|bảo hiểm","비상약|thuốc dự phòng","한옥|hanok nhà truyền thống hq","신용카드|thẻ tín dụng","얼굴|khuôn mặt, sắc mặt","슬리퍼|dép lê","부럽다|ghen tỵ","세면도구|đồ rửa mặt","인기|có sức hút, yêu mến, ngưỡng mộ","선글리스|kính râm","벤치|ghế dài, ghế băng","동근|tròn, hình tròn","환전|việc đổi tiền","수첩|sổ tay","가방을 싸다|sắp đồ vào túi","숙소|địa chỉ","가죽|da súc","주머니|túi, túi vải","지퍼|khoá kéo, xéc măng tuya","메다|đeo, thắt","활발하다|hoạt bát, nhanh nhẹn","부지런하다|chăm chỉ, cần cù","운동복|áo quần thể thao","선풍기|quạt điện","연주회장|nhà hát","음악회|buổi biểu diễn ca nhạc","이륙하다|cất cánh","질서를 지키다|giữ trật tự","이번|lần này","조용히 하다|giữ yên lặng","입원하다|nhập viện","떠들다|làm ầm ĩ","작품|tác phẩm","방해하다|gây cản trở","공기|không khí","금연하다|cấm hút thuốc","건물|tòa nhà","개를 데려가다|dắt chó theo","차갑다|lạnh, hơi lạnh(đồ ăn)","강|sông, con sông","영향|ảnh hưởng","강아지|chó con, con chó cảnh","절대로|tuyệt đối","공중목욕탕|nhà tắm công cộng","환자|bệnh nhân","그림|bức tranh","사과|quả táo, lời xin lỗi","박수를 치다|vỗ tay hoan hô","쓰레기|rác, rác rưởi","소리를 지르다|gào thét, la, reo hò","리포트|báo cáo, report","갈아입다|thay (quần áo)","세계적|toàn cầu","마을|làng, thôn","마침|vừa may, đúng lúc","뒷문|cửa sau","갑자기|bỗng nhiên, đột nhiên","면회|thăm gặp","반납|trả lại, nộp lại","반납하다|trả lại, nộp lại","병실|phòng bệnh","없어지다|biến mất, không còn","연주회|buổi hoà nhạc","햇빛|ánh sáng mặt trời","왜나하면|đó là vì","미용사|thợ cắt tóc","유의 사항|điểm cần lưu ý","관계없다|không quan tâm, không liên quan","무척|rất, quá, hết sức","인주 시청|tòa thị chính inju","인구|dân số","예술|nghệ thuật","면적|diện tích","예전|trước đây","위치|vị trí","진흙|đất sét","물가|vật giá, giá cả","해수욕장|bãi tắm (ở biển)","지역|vùng, khu vực","땅|đất, đất đai","중심지|khu trung tâm","식물|thực vật","최대|lớn nhất, tối đa","육지|lục địa","기르다|nuôi, chăm nuôi","통해|thông hành","도시|thành phố, đô thị","이익|lợi ích","시골|nông thôn","재료|nguyên liệu","공업|công nghiệp","제공하다|cung cấp","농업|nông nghiệp","둘러싸다|vây quanh, bao quanh","상업|thương nghiệp, thương mại","전체|toàn bộ, toàn thể","관광업|ngành du lịch","축제|lễ hội","경치가 아름답다|phong cảnh đẹp","홈페이지|trang chủ, homepage","역사가 깊다|lịch sử lâu đời","수단|phương tiện, cách thức","(감기가) 낫다|(cảm) đỡ hơn","매우|rất, quá, vô cùng","경제 자유 구역|khu vực kinh tế tự do","발달하다|phát triển, tiến bộ","국제 무역항|cảng thương mại quốc tế","넘어지다|ngã, bị ngã","도자기|đồ gốm sứ","정치|chính trị","(도자기 굽는) 가마|lò (nung đồ gốm)","경제|kinh tế","굽다|nung, nướng","사회|xã hội","단군신화|thần thoại tangun","문화|văn hoá","단군왕검|tangun wanggeom","섬|đảo","단오 (음력 5월 5일)|tết đoan ngọ (mùng 5 tháng 5 âm lịch)","불꽃축제|lễ hội pháo hoa","친한 친구|bạn thân","(얼굴이) 붓다|(mặt) bị sưng","시험 공부|ôn thi","리조트|khu nghỉ mát, resort","지각하다|đến trễ, đến muộn","상업 도시|thành phố thương nghiệp","지하철 노선|lộ trình tàu điện ngầm","배낭 여행|du lịch balo","세계인|toàn thế giới","오래|lâu","대표잔|mang tính biểu tượng, đại diện","오랫동안|trong thời gian bao lâu","강릉|(tên riêng)","신발을 신다|xỏ giày","천년|1000 năm","중요|quan trọng","눈불이 나다|khóc","자랑하다|tự hòa","민속|dân tộc","얼굴|gương mặt","어울림|sự hòa hợp","물수건|khăn ướt","행사|sự kiện","내용|nội dung","지정문화재|tài sản văn hóa được chỉ định","느낌|cảm nhận","학습|học tập","보령|(tên riêng)","문화생활|sinh hoạt văn hóa","머드 축제|lễ hội tắm bùn","및|và","피부|da","무형유산|di sản phi vật thể","피부에 좋다|tốt cho da","인류구전|di sản truyền miệng","세계불꽃|pháo hoa thế giới","약|khoảng","불꽃|pháo hoa","대중교통|phương tiện giao thông","항강|sông hàn","또한|hơn nữa","시민|nhân dân","국제|quốc tế","참여하다|tham gia, tham dự","무역항|cảng thương mại","여러나다|nhiều quốc gia, đất nước","영화제|liên hoan phim","광주|(tên riêng)","국제미술전시회|hội triển lãm nghệ thuật cuốc tế","송도|(tên riêng)","열리다|được mở ra (bị động)","강화도|đảo kaghwa","열가|mở","선조들|ông cha ta","마니산|núi mani","보고 싶다|nhớ","교통수단|phương tiện giao thông","생각|suy nghĩ","대도시|đô thị lớn, thành phố lớn","입학하다|nhập học","변하다|thay đổi, biến đối","이용객|khách sử dụng","관광 지역|khu du lịch, tham quan","편안하다|thoải mái, bình an","연구자|nhà nghiên cứu","내려가다|đi xuống","다녀오다|đi rồi về","미용사|chuyên viên trang điểm","대상|giải nhất","경영자|người kinh doanh","동안|trong suốt (chỉ thời gian)","등록금|tiền đăng ký, tiền học phí","교사|giáo viên","벌써|đã, rồi, vừa nãy","봉사 활동|hoạt động tình nguyện","기술자|kỹ thuật viên","비서|thư ký","언제든지|bất kỳ lúc nào","외교관|nhân viên ngoại giao","우수상|giải xuất sắc","아나운서|phát thanh viên","앞머리를 자르다|cắt tóc mái","항공사|hãng hàng không","섭섭하다|buồn, tiếc","신문사|toà soạn báo, nhà báo","모이다|tập trung","방송국|đài truyền hình, phát thanh","일을 돕다|giúp đỡ công việc","출판사|nhà xuất bản","이상|trên","무역회사|công ty thương mại","이하|dưới","건설회사|công ty xây dựng","매달|mỗi tháng","계획투자부|bộ kế hoạch đầu tư","대회|đại hội","자문 회사|công ty tư vấn","주제|chủ đề","공사|công ty quốc doanh","대상|đối tượng","산업 단지|khu công nghiệp","최우수상|phần thưởng xuất sắc","협력 회사|công ty liên doanh","우수상|phần thưởng ưu tú","외국투자회사|công ty đầu tư nước ngoài","응원하다|cổ vũ","합작사|công ty liên doanh","직접|trực tiếp","과목|môn học","관광지|địa điểm du lịch","연습하다|luyện tập","기타|cái khác","글쓰기|viết văn","꿈|ước mơ","기타|cái khác, ngoài ra, thứ khác","꿈|giấc mơ","벌써|đã, rồi","끊다|ngắt, ngưng","봉사활동|hoạt động tình nguyện","응원|cổ vũ","언제든지|bất cứ khi nào","인기상|giải được nhiều người ưa thích","일시|ngày và giờ","입학|nhập học","학기|học kỳ","졸업|tốt nghiệp","익숙하다|quen","규칙|quy tắc","적응하다|thích ứng","그릇|bát","익숙해지다|quen dần","답변|trả lời","똑똑하다|thông minh","불편하다|bất tiện, không thoải mái","마다|mọi, mỗi, các","낯설다|lạ lẫm, không quen","문의|việc hỏi","외국인 등록증|thẻ đăng ký người nước ngoài","진문|câu hỏi","출입국관리사무소|phòng quản lý xuất nhập cảnh","문제|vấn đề","현금카드|thẻ tiền mặt","생기다|xảy ra","통장을 만들다|làm sổ tài khoản","시끄럽다|ồn ào","환전하다|đổi tiền","신경 쓰다|để tâm, chú ý","자취|nhà thuê tự nấu ăn","아끼다|tiết kiệm","자방|phòng thuê tự nấu ăn","요금을 내다|trả phí","이사하다|chuyển nhà","잘되다|diễn ra tốt đẹp, tốt","룸메이트|bạn cùng phòng","조용하다|yên tĩnh","보증금|tiền đặt cọc","월세|thuê trả tiền từng tháng","비용|chi phí","별로|lắm, đặc biệt","비용이 들다|tốn chi phí","이제|bây giờ, hiện tại","가스 요금|tiền ga","따로|riêng biệt, riêng rẽ","가능하다|có khả năng","열쇠|chìa khoá","궁금하다|băn khoăn, thắc mắc","포함되다|được bao hàm, bao gồm","모르다|không biết, không rõ","다르다|khác, khác biệt","고르다|chọn, lựa chọn","비다|trống, rỗng","가능하다|khả năng","비용이 들다|tốn phí","규직|quy tắc","깨끗하다|sách sẽ","소포|bưu phẩm","따로|tách riêng","옷장|tủ áo quần","요금을 내다|trả lệ phí","마다|mỗi, mọi, hằng","문의|hỏi, liên hệ","부엌 = 주방|bếp","잘되다|diễn ra tốt đẹp","주인|chủ nhân, ông chủ","규칙|nội quy","공용|chung","주방|nhà bếp","관리자|người quản lý","조용하다|yên lặng","정리하다|dọn dẹp","초대하다|mời","사용하다|sử dụng","설명하다|giải thích","생활관|khu nội trú","입주하다|chuyển vào ở","퇴실하다|rời phòng","생활 규칙|quy định sinh hoạt","통금 시간|giờ giới nghiêm","점호|điểm danh","공동생활|sinh hoạt tập thể","세탁기|máy giặt","분리수거|phân loại rác","청소 당번|người trực dọn vệ sinh","공동 시설|cơ sở vật chất chung","소음|tiếng ồn","민원|khiếu nại","외박하다|ngủ ngoài qua đêm","관리실|phòng quản lý","비상구|cửa thoát hiểm","전기 요금|tiền điện","수도 요금|tiền nước","기숙사비|phí ký túc xá","규정을 위반하다|vi phạm quy định","규정을 지키다|tuân thủ quy định","방을 정리하다|sắp xếp phòng","허가를 받다|xin phép","특별하다|đặc biệt","일반적이다|thông thường","중요하다|quan trọng","필요하다|cần thiết","충분하다|đầy đủ","부족하다|thiếu","간단하다|đơn giản","분명하다|rõ ràng","어색하다|gượng gạo","편안하다|thoải mái","성실하다|chăm chỉ","꼼꼼하다|tỉ mỉ","익숙하다|quen thuộc","가능하다|có thể","불가능하다|không thể","위험하다|nguy hiểm","비슷하다|tương tự","늘어나다|tăng lên","줄어들다|giảm xuống","모으다|tập hợp","나누다|chia sẻ","챙기다|chuẩn bị chu đáo","기억나다|nhớ ra","떠올리다|nhớ tới","살펴보다|xem xét","찾아보다|tra cứu","근무|làm việc theo ca","근무 시간|giờ làm","교대하다|đổi ca","시험 기간|kỳ thi","시간표|thời khóa biểu","부탁하다|nhờ","조정하다|điều chỉnh","아르바이트|việc làm thêm","야간 근무|ca đêm","주간 근무|ca ngày","교대 근무|làm việc theo ca","근무표|bảng phân ca","시급|lương theo giờ","급여|tiền lương","휴게 시간|giờ giải lao","휴무일|ngày nghỉ","초과 근무|làm thêm giờ","대타|người làm thay ca","대신 근무하다|làm thay ca","결근하다|nghỉ làm không đến","지각하다|đi muộn","조퇴하다|về sớm","근로계약서|hợp đồng lao động","매니저|quản lý","업무 지시|chỉ đạo công việc","스케줄|lịch làm","근무 가능 시간|thời gian có thể làm","교대 요청|yêu cầu đổi ca","일정을 조정하다|điều chỉnh lịch","시간을 비우다|để trống thời gian","급여를 받다|nhận lương","휴가를 신청하다|đăng ký nghỉ phép","양보하다|nhường nhịn","약속하다|hứa","참석하다|tham dự","반복하다|lặp lại","복습하다|ôn tập","예습하다|chuẩn bị bài","집중하다|tập trung","활용하다|áp dụng","적응하다|thích nghi","성공하다|thành công","실패하다|thất bại","회복하다|hồi phục","개선하다|cải thiện","예방하다|phòng ngừa","확대하다|mở rộng","줄이다|giảm","늘리다|tăng","발생하다|phát sinh","고장 나다|bị hỏng","바뀌다|đổi khác","달라지다|thay đổi","결과|kết quả","경험|kinh nghiệm","상황|tình huống","문제점|điểm bất cập","해결책|giải pháp","방법|phương pháp","절차|quy trình","조건|điều kiện","기준|tiêu chuẩn","목|họng","열|sốt","기침|ho","진료|khám bệnh","처방|đơn thuốc","약|thuốc","낫다|khỏi bệnh","복용하다|uống thuốc","불편하다|khó chịu","진찰을 받다|được khám bệnh","진료 예약|đặt lịch khám","접수처|quầy tiếp nhận","대기실|phòng chờ","의료보험|bảo hiểm y tế","건강보험증|thẻ bảo hiểm y tế","체온|nhiệt độ cơ thể","인후통|đau họng","콧물|nước mũi","몸살|đau nhức toàn thân","어지럽다|chóng mặt","메스껍다|buồn nôn","토하다|nôn","식후|sau bữa ăn","식전|trước bữa ăn","하루 세 번|ba lần mỗi ngày","약을 복용하다|uống thuốc","충분히 쉬다|nghỉ ngơi đầy đủ","증상을 설명하다|mô tả triệu chứng","열을 재다|đo nhiệt độ","목표|mục tiêu","일정|lịch trình","수수료|phí dịch vụ","예산|ngân sách","기간|khoảng thời gian","기회|cơ hội","경우|trường hợp","관계|mối quan hệ","차이|sự khác biệt","장점|ưu điểm","단점|nhược điểm","특징|đặc trưng","표현|cách diễn đạt","실력|năng lực","성과|thành quả","참고하다|tham khảo","주의하다|chú ý","앞으로|sắp tới","미리|từ trước","갑자기|đột ngột","천천히|từ từ","곧|ngay sau đó","제대로|đúng cách","답장하다|trả lời tin nhắn","메시지|tin nhắn","대화하다|trò chuyện","상의하다|bàn bạc","질문하다|đặt câu hỏi","대답하다|trả lời","알아보다|tìm hiểu","계약|hợp đồng","월세|tiền thuê tháng","집주인|chủ nhà","가구|đồ nội thất","부동산|văn phòng bất động sản","구하다|tìm kiếm","원룸|phòng studio","투룸|căn hộ hai phòng","공과금|phí điện nước và tiện ích","관리비|phí quản lý","전세|thuê nhà đặt cọc lớn","임대차 계약|hợp đồng thuê nhà","계약 기간|thời hạn hợp đồng","계약금|tiền đặt trước","중개 수수료|phí môi giới","부동산 중개인|người môi giới","층수|số tầng","채광|ánh sáng tự nhiên","방음|cách âm","난방|sưởi ấm","수압|áp lực nước","옵션|thiết bị kèm theo","가전제품|thiết bị điện gia dụng","입주 날짜|ngày vào ở","집을 보러 가다|đi xem nhà","계약을 맺다|ký hợp đồng","보증금을 돌려받다|nhận lại tiền cọc","관리비가 포함되다|đã bao gồm phí quản lý","교통이 편리하다|giao thông thuận tiện","집주인에게 연락하다|liên hệ chủ nhà","이삿짐|đồ chuyển nhà","제출하다|nộp","확인하다|xác nhận","요청하다|yêu cầu","해결하다|giải quyết","완료하다|hoàn thành","지키다|tuân thủ","늦다|muộn","서두르다|vội vàng","미루다|hoãn","취소하다|hủy bỏ","추천하다|giới thiệu","비교하다|so sánh","선택하다|lựa chọn","결정하다|quyết định","궁금하다|tò mò","안심하다|yên tâm","당황하다|bối rối","실수하다|phạm lỗi","조심하다|cẩn thận","택배|giao hàng","배송|giao nhận","보내다|gửi","서류|giấy tờ","요금|phí","등기우편|thư bảo đảm","일반우편|thư thường","국제우편|bưu phẩm quốc tế","발송하다|gửi đi","도착하다|đến nơi","배송 조회|tra cứu hành trình giao hàng","운송장|mã vận đơn","발신인|người gửi","수신인|người nhận","수취인|người nhận hàng","포장하다|đóng gói","포장재|vật liệu đóng gói","무게|cân nặng","크기 제한|giới hạn kích thước","배송비|phí vận chuyển","배송 예정일|ngày dự kiến giao","배송 지연|giao hàng chậm","부재중|vắng nhà","반송하다|gửi trả lại","분실하다|làm thất lạc","서명하다|ký tên","송장을 작성하다|điền vận đơn","우편물을 찾다|nhận bưu phẩm","주소를 확인하다|kiểm tra địa chỉ","소포를 부치다|gửi bưu kiện","도와주다|giúp đỡ","부탁하다|nhờ vả","교통|giao thông","지연|chậm trễ","사고|tai nạn","정류장|trạm xe","약속 시간|giờ hẹn","막히다|tắc đường","갈아타다|chuyển tuyến","기다리다|chờ","교통사고|tai nạn giao thông","도로 공사|thi công đường","차가 막히다|đường tắc xe","정체|ùn tắc","우회하다|đi đường vòng","우회로|đường vòng","지하철 노선|tuyến tàu điện ngầm","환승하다|chuyển tuyến","운행 중단|ngừng vận hành","연착되다|bị trễ chuyến","출발 시간|giờ khởi hành","도착 시간|giờ đến","교통 정보|thông tin giao thông","사고 현장|hiện trường tai nạn","목격자|người chứng kiến","신고하다|báo cáo; trình báo","경찰서|đồn cảnh sát","교통카드|thẻ giao thông","요금|giá vé","택시를 잡다|bắt taxi","길을 잃다|lạc đường","약속에 늦다|trễ hẹn","지연 사유|lý do chậm trễ","안전벨트를 매다|thắt dây an toàn","교통 법규|luật giao thông","원인|nguyên nhân","목적|mục đích","교환|đổi hàng","환불|hoàn tiền","보증|bảo hành","불량|lỗi sản phẩm","크기|kích cỡ","색상|màu sắc","구입하다|mua","수리하다|sửa chữa","교환 기간|thời hạn đổi hàng","환불 기간|thời hạn hoàn tiền","구매 내역|lịch sử mua hàng","구매 증빙|chứng từ mua hàng","제품 결함|lỗi sản phẩm","초기 불량|lỗi từ đầu","무상 수리|sửa chữa miễn phí","유상 수리|sửa chữa tính phí","보증 기간|thời hạn bảo hành","수리 센터|trung tâm sửa chữa","고객센터|trung tâm chăm sóc khách hàng","사용 설명서|sách hướng dẫn sử dụng","포장 상자|hộp đựng","영수증을 보관하다|giữ hóa đơn","반품하다|trả hàng","반품 배송비|phí vận chuyển trả hàng","교환을 요청하다|yêu cầu đổi hàng","환불을 신청하다|yêu cầu hoàn tiền","제품을 확인하다|kiểm tra sản phẩm","손상되다|bị hư hại","작동하다|hoạt động","기능|chức năng","불편을 겪다|gặp bất tiện","직원에게 문의하다|hỏi nhân viên","상품 상태|tình trạng hàng hóa","변경하다|thay đổi","신청하다|đăng ký","등록하다|ghi danh","거절하다|từ chối","모임|buổi gặp","등산|leo núi","사정|hoàn cảnh","미안하다|xin lỗi","다음에|lần sau","괜찮다|ổn","초대장|thiệp mời","식사 초대|mời ăn","모임 장소|địa điểm gặp mặt","만날 시간|giờ gặp","불참하다|vắng mặt","약속을 잡다|đặt hẹn","일정이 겹치다|trùng lịch","사정이 생기다|có việc đột xuất","정중하게 거절하다|từ chối lịch sự","양해를 구하다|xin thông cảm","약속을 미루다|hoãn cuộc hẹn","다음 기회|dịp khác","마음만 받다|nhận tấm lòng","초대에 응하다|nhận lời mời","참석 여부|việc có tham dự hay không","미리 알리다|báo trước","시간이 괜찮다|thời gian phù hợp","부담스럽다|cảm thấy áp lực","기대하다|mong đợi","죄송하다|rất xin lỗi","감사 인사|lời cảm ơn","친목 모임|buổi gặp thân mật","다시 연락하다|liên hệ lại","여행|du lịch","방문하다|thăm","제주도|đảo jeju","기억하다|ghi nhớ","인상|ấn tượng","느끼다|cảm nhận","여행기|nhật ký du lịch","체험하다|trải nghiệm","숙소|nơi lưu trú","현지인|người địa phương","길거리 음식|đồ ăn đường phố","풍경|phong cảnh","기념품|quà lưu niệm","추천 장소|địa điểm gợi ý","인상 깊다|ấn tượng sâu sắc","기억에 남다|đọng lại trong ký ức","표를 예매하다|đặt vé","계획을 바꾸다|đổi kế hoạch","예상과 다르다|khác dự đoán","특별한 경험|trải nghiệm đặc biệt","맛집|quán ăn ngon nổi tiếng","문화 체험|trải nghiệm văn hóa","방문 후기|đánh giá sau chuyến thăm","처음 가 보다|thử đến lần đầu","다시 가고 싶다|muốn đi lại","소감을 말하다|nói cảm nghĩ","여행을 떠나다|khởi hành du lịch","추억을 만들다|tạo kỷ niệm","복습하다|ôn lại","단어|từ vựng","외우다|học thuộc","꾸준히|đều đặn","공부 계획|kế hoạch học tập","주간 계획|kế hoạch tuần","학습 목표|mục tiêu học tập","학습량|lượng kiến thức học","학습 시간|thời gian học","과제|bài được giao","시험 대비|chuẩn bị thi","문제집|sách bài tập","모의시험|thi thử","오답노트|sổ ghi câu sai","듣기 연습|luyện nghe","말하기 연습|luyện nói","읽기 연습|luyện đọc","쓰기 연습|luyện viết","발음을 연습하다|luyện phát âm","새 단어를 외우다|học thuộc từ mới","문법을 정리하다|tổng hợp ngữ pháp","시간을 관리하다|quản lý thời gian","진도를 나가다|theo tiến độ bài","복습 시간을 정하다|ấn định thời gian ôn","시험에 응시하다|dự thi","점수가 오르다|điểm tăng","꾸준히 공부하다|học đều đặn","실력을 키우다|nâng cao năng lực","선택|lựa chọn","지하철|tàu điện","가격|giá cả","대중교통|phương tiện công cộng","이동 시간|thời gian di chuyển","소요 시간|thời gian cần thiết","교통비|chi phí đi lại","비용을 비교하다|so sánh chi phí","선택 기준|tiêu chí lựa chọn","합리적이다|hợp lý","경제적이다|tiết kiệm về kinh tế","쾌적하다|thoải mái","편의 시설|tiện ích","접근성이 좋다|dễ tiếp cận","장단점|ưu và nhược điểm","우선순위|thứ tự ưu tiên","선호도|mức độ ưa thích","조건을 따지다|cân nhắc điều kiện","경험을 비교하다|so sánh trải nghiệm","효율적이다|hiệu quả","절약하다|tiết kiệm","차이가 나다|có sự khác biệt","차이를 설명하다|giải thích khác biệt","더 낫다|tốt hơn","적합하다|phù hợp","변화|thay đổi","습관|thói quen","달라지다|trở nên khác","생활|cuộc sống","규칙적이다|đều đặn","늘다|tăng lên","줄다|giảm đi","노력하다|cố gắng","생활 방식|lối sống","환경이 바뀌다|môi trường thay đổi","적응 기간|thời gian thích nghi","처음에는|ban đầu","점점|dần dần","차츰|từng chút một","익숙해지다|trở nên quen","불편함|sự bất tiện","새로운 습관|thói quen mới","생활 리듬|nhịp sống","규칙적으로|đều đặn","운동 습관|thói quen vận động","식습관|thói quen ăn uống","수면 습관|thói quen ngủ","건강해지다|khỏe lên","달라진 점|điểm đã thay đổi","성장하다|trưởng thành","개선되다|được cải thiện","변화를 느끼다|cảm nhận thay đổi","환경에 적응하다|thích nghi môi trường","노력의 결과|kết quả nỗ lực","이전과 다르다|khác trước","제안하다|đề xuất","의견|ý kiến","직원|nhân viên","업무|công việc","주문|đơn hàng","도와주다|giúp","협력하다|hợp tác","건의하다|kiến nghị","업무 개선|cải tiến công việc","개선 방안|phương án cải thiện","효율성|tính hiệu quả","직원 의견|ý kiến nhân viên","고충|khó khăn; nỗi khổ","의사소통|giao tiếp trao đổi","협조하다|phối hợp","제안서|bản đề xuất","의견을 내다|nêu ý kiến","문제를 파악하다|nắm vấn đề","회의를 열다|tổ chức cuộc họp","일을 나누다|chia việc","책임을 맡다|nhận trách nhiệm","수정을 요청하다|yêu cầu chỉnh sửa","서로 돕다|giúp đỡ nhau","구체적으로|nói cụ thể","실행 가능성|tính khả thi","적극적으로|tích cực","반영하다|tiếp thu; phản ánh","의견 차이|khác biệt ý kiến","뉴스|tin tức","공지|thông báo","변경|thay đổi","소식|tin mới","발표하다|thông báo","확인하다|kiểm tra","전하다|truyền đạt","수업|giờ học","속보|tin nóng","기사|bài báo","언론|cơ quan truyền thông","공식 발표|công bố chính thức","공지사항|thông báo","안내문|văn bản hướng dẫn","변경 사항|nội dung thay đổi","예정 일정|lịch dự kiến","시행하다|thực hiện","취소되다|bị hủy","연기되다|bị hoãn","사실을 확인하다|kiểm tra sự thật","전달하다|chuyển thông tin","알림|thông báo nhắc","대상자|đối tượng liên quan","정확한 정보|thông tin chính xác","출처|nguồn tin","기자를 만나다|gặp phóng viên","관련 소식|tin liên quan","보도하다|đưa tin","인터뷰|phỏng vấn","소문|tin đồn","잘못된 정보|thông tin sai","확인된 사실|sự việc đã xác minh","공지하다|đăng thông báo","발표|thuyết trình","장래|tương lai","진로|định hướng nghề","달성하다|đạt được","실천하다|thực hiện","예정이다|dự định","진로 계획|kế hoạch nghề nghiệp","장래 희망|nguyện vọng tương lai","전공|ngành học","취업하다|tìm được việc","지원하다|ứng tuyển","이력서|sơ yếu lý lịch","자기소개서|bản tự giới thiệu","자격증|chứng chỉ","면접|phỏng vấn","발표 자료|tài liệu trình bày","목차|mục lục","발표 순서|thứ tự thuyết trình","발표 시간|thời lượng trình bày","목표를 세우다|đặt mục tiêu","실천 계획|kế hoạch hành động","준비 과정|quá trình chuẩn bị","자신감|sự tự tin","청중|khán giả","질문을 받다|nhận câu hỏi","답변하다|trả lời","핵심을 말하다|nêu trọng tâm","발표를 마치다|kết thúc thuyết trình","향후 계획|kế hoạch sắp tới","장기 목표|mục tiêu dài hạn","단기 목표|mục tiêu ngắn hạn","고객|khách hàng","요청|yêu cầu","사과하다|xin lỗi","불만|khiếu nại","반복되다|lặp lại","고객 불만|khiếu nại khách","서비스 장애|gián đoạn dịch vụ","접수하다|tiếp nhận","고객 응대|tiếp khách","처리하다|xử lý","사과 말씀|lời xin lỗi trang trọng","처리 현황|tình trạng xử lý","후속 조치|biện pháp tiếp theo","안내문|thông báo hướng dẫn","접수 번호|mã tiếp nhận","처리 기한|thời hạn xử lý","담당 부서|bộ phận phụ trách","고객 만족|hài lòng khách","보상 방안|phương án bồi thường","전화 상담|tư vấn điện thoại","고객 의견|ý kiến khách","답변을 드리다|gửi câu trả lời","조치를 취하다|thực hiện biện pháp","불편 사항|điều bất tiện","처리 결과|kết quả xử lý","문제 해결|giải quyết vấn đề","재발 방지|ngăn tái diễn","상황을 파악하다|nắm tình hình","사유를 설명하다|giải thích lý do","기록을 남기다|lưu hồ sơ","향상시키다|nâng cao","도입하다|đưa vào sử dụng","시행하다|triển khai","시도하다|thử tiến hành","안정되다|ổn định","변동하다|dao động","증가하다|tăng lên","감소하다|giảm xuống","보장하다|bảo đảm","확보하다|đảm bảo có","배분하다|phân bổ","절감하다|cắt giảm chi phí","확인되다|được xác nhận","발견되다|được phát hiện","해소하다|giải tỏa","유발하다|gây ra","영향을 미치다|gây ảnh hưởng","중점을 두다|chú trọng","우선시하다|ưu tiên","고려하다|cân nhắc","기대하다|kỳ vọng","예측하다|dự đoán","추정하다|ước đoán","책임을 지다|chịu trách nhiệm","갈등을 겪다|gặp xung đột","문제를 제기하다|nêu vấn đề","해결책을 찾다|tìm giải pháp","대안을 마련하다|chuẩn bị phương án","회의|cuộc họp","팀|nhóm","분담하다|phân công","역할|vai trò","프로젝트|dự án","자료|tài liệu","조사|khảo sát","초안|bản nháp","공유하다|chia sẻ","정리하다|tổng hợp","업무 분담|phân công công việc","책임자|người chịu trách nhiệm","담당 업무|nhiệm vụ phụ trách","회의록|biên bản họp","안건|nội dung họp","일정 조율|điều phối lịch","마감일|hạn cuối","우선순위|độ ưu tiên","협업 도구|công cụ cộng tác","진행 상황|tiến độ","업무 목표|mục tiêu công việc","결과물|sản phẩm đầu ra","피드백|phản hồi","자료를 준비하다|chuẩn bị tài liệu","의견을 모으다|tập hợp ý kiến","역할을 나누다|chia vai trò","회의를 주재하다|chủ trì họp","업무를 맡기다|giao việc","기한을 지키다|đúng hạn","성과를 공유하다|chia sẻ kết quả","논의하다|thảo luận","일정을 확정하다|chốt lịch","수정하다|sửa","완료하다|hoàn tất","발표자|người trình bày","필요성|tính cần thiết","안정성|tính ổn định","형평성|tính công bằng","공정성|tính công minh","신뢰도|độ tin cậy","만족도|mức hài lòng","성과 지표|chỉ số kết quả","수행 능력|năng lực thực thi","업무량|khối lượng công việc","업무 환경|môi trường làm việc","협력 체계|cơ chế hợp tác","문제 해결 능력|năng lực giải quyết vấn đề","의사소통 능력|năng lực giao tiếp","기획력|năng lực lập kế hoạch","실행력|năng lực thực hiện","조직적이다|có tổ chức","체계적이다|có hệ thống","논리적이다|hợp logic","효과적이다|có hiệu quả","비효율적이다|không hiệu quả","적극적이다|tích cực","소극적이다|thụ động","부적절하다|không thích hợp","실용적이다|thiết thực","잠재적이다|tiềm ẩn","종합적이다|tổng hợp","상대적이다|tương đối","일시적이다|tạm thời","지속적이다|liên tục","설득하다|thuyết phục","근거|căn cứ","제도|chế độ","도입하다|áp dụng","혼란|xáo trộn","장기적|dài hạn","주장|luận điểm","설득력|sức thuyết phục","논리적이다|có logic","타당하다|hợp lý","구체적이다|cụ thể","사례를 들다|nêu ví dụ","효과를 설명하다|giải thích hiệu quả","의견을 뒷받침하다|củng cố ý kiến","자료를 제시하다|đưa ra tài liệu","반론|phản biện","대안|phương án thay thế","예상하다|dự tính","검토하다|xem xét","비용 대비 효과|hiệu quả so với chi phí","장기적인 효과|hiệu quả dài hạn","도입 배경|bối cảnh đưa vào","실행 계획|kế hoạch triển khai","개선 효과|hiệu quả cải thiện","이해를 구하다|đề nghị thông cảm","주장을 펼치다|trình bày luận điểm","객관적인 자료|dữ liệu khách quan","설득 전략|chiến lược thuyết phục","합리적인 판단|phán đoán hợp lý","진행하다|tiến hành","분석하다|phân tích","요약하다|tóm tắt","평가하다|đánh giá","작성하다|soạn thảo","수정하다|chỉnh sửa","발표하다|trình bày","보고하다|báo cáo","권장하다|khuyến nghị","지시하다|chỉ đạo","수행하다|thực hiện","보완하다|bổ sung hoàn thiện","반영하다|tiếp thu, phản ánh","채택하다|thông qua lựa chọn","동의하다|đồng ý","반대하다|phản đối","주장하다|khẳng định quan điểm","중재하다|hòa giải","타협하다|thỏa hiệp","협상하다|đàm phán","존중하다|tôn trọng","배려하다|quan tâm","지적하다|chỉ ra lỗi","피드백하다|phản hồi","대응하다|ứng phó","복구하다|khôi phục","관리하다|quản lý","감독하다|giám sát","통제하다|kiểm soát","서비스|dịch vụ","품질|chất lượng","가격|giá","응대하다|tiếp khách","서비스 품질|chất lượng dịch vụ","고객 만족도|mức hài lòng khách","평점|điểm đánh giá","후기|bình luận đánh giá","응대 태도|thái độ tiếp khách","대기 시간|thời gian chờ","개선 필요|cần cải thiện","비교 대상|đối tượng so sánh","상대적으로|tương đối","가격 대비|so với mức giá","접근성|khả năng tiếp cận","편의성|sự tiện dụng","신뢰도|mức tin cậy","전문성|tính chuyên môn","만족스럽다|hài lòng","아쉽다|hơi tiếc; chưa đạt mong đợi","불만족스럽다|không hài lòng","재이용 의사|ý định dùng lại","추천 의향|ý định giới thiệu","개선점을 찾다|tìm điểm cải tiến","고객 반응|phản ứng khách","후기를 남기다|để lại đánh giá","품질을 높이다|nâng chất lượng","객관적으로 평가하다|đánh giá khách quan","기대에 미치다|đáp ứng kỳ vọng","방지하다|ngăn ngừa","촉진하다|thúc đẩy","강화하다|tăng cường","의견|quan điểm","갈등|bất đồng","양보하다|nhượng bộ","합의하다|thống nhất","상대방|đối phương","대안|phương án khác","협의하다|thảo luận","이해하다|thấu hiểu","의견 충돌|va chạm quan điểm","갈등 상황|tình huống mâu thuẫn","협의 과정|quá trình thương lượng","감정적으로|cảm tính","객관적으로|khách quan","상대의 입장|lập trường đối phương","공통점|điểm chung","차이점|điểm khác","합의점|điểm thống nhất","소통하다|trao đổi","경청하다|lắng nghe","오해를 풀다|gỡ hiểu lầm","문제를 조정하다|điều chỉnh vấn đề","협력 관계|quan hệ hợp tác","대화를 이어 가다|tiếp tục đối thoại","갈등을 해결하다|giải quyết mâu thuẫn","해결 방안|cách giải quyết","감정을 조절하다|điều tiết cảm xúc","입장을 밝히다|nói rõ lập trường","논의가 필요하다|cần thảo luận","충분한 대화|trao đổi đầy đủ","서로 존중하다|tôn trọng lẫn nhau","분석 결과|kết quả phân tích","구체적인 사례|trường hợp cụ thể","객관적인 기준|tiêu chí khách quan","종합적인 평가|đánh giá tổng hợp","직장|nơi làm việc","소통|giao tiếp","예절|phép lịch sự","협력|hợp tác","조직 문화|văn hóa tổ chức","직급|cấp bậc công việc","선후배|người đi trước và người đi sau","호칭|cách xưng hô","존댓말|cách nói kính trọng","회의 예절|phép lịch sự trong họp","보고 체계|hệ thống báo cáo","업무 지시|lệnh công việc","상호 존중|tôn trọng lẫn nhau","팀워크|tinh thần đội nhóm","출퇴근 시간|giờ đi và tan làm","근무 환경|môi trường làm việc","배려하다|quan tâm người khác","의견을 전달하다|truyền đạt ý kiến","업무 협의|trao đổi công việc","직장 내 괴롭힘|quấy rối tại nơi làm việc","문화 차이|khác biệt văn hóa","휴가 제도|chế độ nghỉ phép","업무 효율|hiệu suất công việc","동료와 협력하다|hợp tác đồng nghiệp","상사에게 보고하다|báo cáo cấp trên","예의를 지키다|giữ lễ phép","관계를 유지하다|duy trì quan hệ","장기적이다|dài hạn","담당하다|phụ trách","조율하다|điều phối","협의하다|trao đổi thống nhất","즉시|ngay lập tức","안전|an toàn","비상 상황|tình huống khẩn cấp","긴급 연락|liên lạc khẩn","대응 매뉴얼|sổ tay ứng phó","대응 절차|quy trình ứng phó","업무 중단|đình trệ công việc","원인 분석|phân tích nguyên nhân","사고 보고서|báo cáo sự cố","재발 방지|ngừa tái diễn","예방 조치|biện pháp phòng ngừa","안전 점검|kiểm tra an toàn","책임 소재|trách nhiệm thuộc về ai","피해 규모|mức thiệt hại","현장 확인|kiểm tra hiện trường","조치를 취하다|thực hiện xử lý","신속하게 대응하다|ứng phó nhanh","문제를 발견하다|phát hiện vấn đề","위험을 줄이다|giảm rủi ro","업무를 복구하다|khôi phục công việc","원인을 파악하다|nắm nguyên nhân","장비 고장|hỏng thiết bị","관련 부서|bộ phận liên quan","임시 조치|biện pháp tạm thời","정상화되다|được khôi phục bình thường","사전에 대비하다|chuẩn bị trước","스트레스|căng thẳng","건강|sức khỏe","감정|cảm xúc","휴식|nghỉ ngơi","상담|tư vấn","수면|giấc ngủ","불안|lo âu","피로|mệt mỏi","회복하다|phục hồi","심리적 부담|gánh nặng tâm lý","정신 건강|sức khỏe tinh thần","스트레스 관리|quản lý căng thẳng","불안감|cảm giác lo âu","우울감|cảm giác u buồn","피로 누적|tích tụ mệt mỏi","자존감|lòng tự trọng","충분한 수면|ngủ đủ","휴식 시간|thời gian nghỉ","여가 활동|hoạt động giải trí","마음의 여유|sự thư thái","업무 압박|áp lực công việc","상담을 받다|nhận tư vấn","감정을 표현하다|bộc lộ cảm xúc","스트레스를 풀다|giải tỏa căng thẳng","건강한 습관|thói quen lành mạnh","집중력이 떨어지다|giảm tập trung","회복력|khả năng hồi phục","정신적 피로|mệt mỏi tinh thần","가벼운 운동|vận động nhẹ","무리하지 않다|không gắng quá sức","긴장을 풀다|thả lỏng","자신을 돌보다|chăm sóc bản thân","휴식이 필요하다|cần nghỉ ngơi","생활 균형|cân bằng cuộc sống","환경|môi trường","쓰레기|rác thải","재활용|tái chế","일회용품|đồ dùng một lần","보호하다|bảo vệ","배출하다|thải ra","에너지|năng lượng","환경 오염|ô nhiễm môi trường","탄소 배출|phát thải carbon","재활용품|đồ tái chế","일회용 컵|ly dùng một lần","친환경|thân thiện môi trường","전기 절약|tiết kiệm điện","물 절약|tiết kiệm nước","쓰레기 분리배출|phân loại rác thải","대중교통 이용|sử dụng giao thông công cộng","재사용하다|tái sử dụng","플라스틱 사용을 줄이다|giảm dùng nhựa","환경 보호 활동|hoạt động bảo vệ môi trường","생활 속 실천|thực hành hằng ngày","에너지를 아끼다|tiết kiệm năng lượng","자원을 절약하다|tiết kiệm tài nguyên","온실가스|khí nhà kính","기후 변화|biến đổi khí hậu","생태계|hệ sinh thái","오염을 줄이다|giảm ô nhiễm","폐기물|chất thải","자원 순환|tuần hoàn tài nguyên","환경 캠페인|chiến dịch môi trường","지속 가능한|bền vững","쓰레기를 버리다|vứt rác","친환경 제품|sản phẩm xanh","온라인|trực tuyến","댓글|bình luận","정보|thông tin","오해|hiểu lầm","예절|quy tắc ứng xử","표현하다|biểu đạt","책임|trách nhiệm","악성 댓글|bình luận ác ý","사이버 폭력|bạo lực mạng","개인정보|thông tin cá nhân","사생활|đời sống riêng tư","온라인 예절|phép ứng xử trực tuyến","신고하다|báo cáo vi phạm","허위 정보|thông tin sai sự thật","사실 확인|kiểm chứng sự thật","인신공격|công kích cá nhân","익명성|tính ẩn danh","공감하다|đồng cảm","말투|cách nói","감정 표현|biểu đạt cảm xúc","상대방을 존중하다|tôn trọng người khác","정보를 공유하다|chia sẻ thông tin","개인정보를 보호하다|bảo vệ dữ liệu cá nhân","댓글을 달다|viết bình luận","의견을 남기다|để lại ý kiến","오해가 생기다|nảy sinh hiểu nhầm","게시물을 삭제하다|xóa bài đăng","계정을 차단하다|chặn tài khoản","디지털 시민의식|ý thức công dân số","공격적인 표현|diễn đạt công kích","책임 있는 행동|hành động có trách nhiệm","온라인 소통|giao tiếp trên mạng","과제|bài tập/dự án","팀원|thành viên nhóm","수집하다|thu thập","발견하다|phát hiện","협업|hợp tác","성과|kết quả","계획하다|lập kế hoạch","완성하다|hoàn thành","프로젝트 기반 학습|học theo dự án","학습 과제|nhiệm vụ học","조사 계획|kế hoạch khảo sát","자료 수집|thu thập tài liệu","자료 분석|phân tích tài liệu","역할 분담|phân chia vai trò","협업하다|cộng tác","발표 자료|tài liệu thuyết trình","보고서 작성|viết báo cáo","마감 기한|hạn hoàn thành","성과물|sản phẩm đầu ra","문제를 해결하다|giải quyết vấn đề","진행률|tỷ lệ tiến độ","학습 목표|mục tiêu học","평가 기준|tiêu chí đánh giá","현장 조사|khảo sát thực tế","피드백을 받다|nhận phản hồi","결과를 공유하다|chia sẻ kết quả","과제를 완성하다|hoàn thành nhiệm vụ","학습 경험|trải nghiệm học tập","협력 능력|năng lực phối hợp","비판적 사고|tư duy phản biện","자기 주도 학습|tự học chủ động","결과를 발표하다|trình bày kết quả","소비|tiêu dùng","경향|xu hướng","구매|mua sắm","통계|thống kê","선호하다|ưa chuộng","소비자|người tiêu dùng","시장 조사|khảo sát thị trường","구매 패턴|mô hình mua hàng","소비 습관|thói quen tiêu dùng","온라인 쇼핑|mua sắm trực tuyến","구독 서비스|dịch vụ đăng ký","구매 결정|quyết định mua","가격 민감도|mức nhạy với giá","소비 성향|khuynh hướng tiêu dùng","브랜드 선호도|mức ưa thích thương hiệu","매출액|doanh thu","할인 행사|chương trình giảm giá","상품 후기|đánh giá sản phẩm","구매 빈도|tần suất mua","지출 규모|mức chi tiêu","시장을 분석하다|phân tích thị trường","수요가 늘다|nhu cầu tăng","수요가 줄다|nhu cầu giảm","소비가 증가하다|tiêu dùng tăng","유행을 따르다|theo xu hướng","상품을 비교하다|so sánh sản phẩm","합리적인 소비|tiêu dùng hợp lý","통계를 살펴보다|xem thống kê","선호를 조사하다|khảo sát sở thích","이용자 수|số người dùng","신청서|đơn đăng ký","단계|bước","순서|thứ tự","작성하다|soạn","신청 절차|thủ tục đăng ký","필수 서류|giấy tờ bắt buộc","제출 기한|hạn nộp","신청 자격|điều kiện đăng ký","접수처|nơi tiếp nhận","처리 기간|thời gian xử lý","신청 방법|cách đăng ký","안내 사항|thông tin hướng dẫn","작성 방법|cách điền","증빙 서류|giấy tờ chứng minh","본인 확인|xác minh danh tính","신청서를 작성하다|điền đơn","서류를 제출하다|nộp hồ sơ","승인되다|được phê duyệt","반려되다|bị trả lại hồ sơ","수정 요청|yêu cầu chỉnh sửa","심사하다|thẩm định","심사 결과|kết quả xét duyệt","단계를 거치다|trải qua các bước","절차를 따르다|tuân thủ quy trình","마지막 단계|bước cuối","사전에 확인하다|kiểm tra trước","추가 서류|giấy tờ bổ sung","보고서|báo cáo","자료|dữ liệu","핵심|trọng tâm","핵심 내용|nội dung trọng tâm","요약문|đoạn tóm tắt","보고서 초안|bản nháp báo cáo","결과 분석|phân tích kết quả","통계 자료|dữ liệu thống kê","조사 대상|đối tượng khảo sát","조사 방법|phương pháp khảo sát","결론|phần kết luận","시사점|hàm ý","한계점|điểm hạn chế","결과를 설명하다|giải thích kết quả","정보를 정리하다|tổ chức thông tin","자료를 해석하다|diễn giải dữ liệu","표를 작성하다|lập bảng","그래프를 그리다|vẽ biểu đồ","성과를 평가하다|đánh giá kết quả","보고서를 제출하다|nộp báo cáo","요약해서 말하다|nói tóm tắt","중요한 점|điểm quan trọng","추가 조사|khảo sát bổ sung","결과를 비교하다|so sánh kết quả","원인을 분석하다|phân tích nguyên nhân","자료 출처|nguồn dữ liệu","근거를 제시하다|nêu căn cứ","시간|thời gian","청중|người nghe","결론|kết luận","질문|câu hỏi","발표 목적|mục đích thuyết trình","발표 구성|cấu trúc thuyết trình","도입부|phần mở đầu","본론|thân bài","마무리|phần kết","청중의 관심|sự quan tâm của người nghe","시각 자료|tài liệu trực quan","자료 화면|màn hình minh họa","질의응답|hỏi đáp","시간 배분|phân bổ thời gian","핵심 메시지|thông điệp trọng tâm","발표 연습|luyện trình bày","발표 속도|tốc độ nói","목소리 크기|âm lượng giọng nói","논리적 구성|bố cục logic","예시를 들다|nêu ví dụ","근거를 설명하다|giải thích cơ sở","질문에 답하다|trả lời câu hỏi","의견을 정리하다|tổng hợp ý kiến","결론을 내리다|đưa ra kết luận","참고 자료|tài liệu tham khảo","발표를 준비하다|chuẩn bị thuyết trình","설득력 있는 발표|bài trình bày thuyết phục","발표를 평가하다|đánh giá bài thuyết trình","교육|giáo dục","격차|khoảng cách","효율성|hiệu quả","형평성|công bằng","정책|chính sách","디지털 교육|giáo dục số","원격 수업|lớp học từ xa","학습 플랫폼|nền tảng học tập","학습 격차|khoảng cách học tập","정보 접근성|khả năng tiếp cận thông tin","교육 기회|cơ hội giáo dục","맞춤형 교육|giáo dục cá nhân hóa","학습 성과|kết quả học tập","교육의 질|chất lượng giáo dục","디지털 역량|năng lực số","교육 혁신|đổi mới giáo dục","교육 자원|nguồn lực giáo dục","학습자 중심|lấy người học làm trung tâm","기기 보급|phổ cập thiết bị","학습 환경|môi trường học","온라인 평가|đánh giá trực tuyến","비대면 수업|học không trực tiếp","교육 불평등|bất bình đẳng giáo dục","기회균등|cơ hội bình đẳng","학습 동기|động lực học","수업 참여도|mức tham gia lớp","효과를 측정하다|đo hiệu quả","교육 정책|chính sách giáo dục","사회적 격차|khoảng cách xã hội","교육을 확대하다|mở rộng giáo dục","지원|hỗ trợ","보완|bổ sung hoàn thiện","개선|cải thiện","확충|mở rộng nguồn lực","촉진|thúc đẩy","확대|mở rộng","축소|thu hẹp","도입|đưa vào áp dụng","시행|triển khai","폐지|bãi bỏ","강화|tăng cường","완화|giảm nhẹ","사례|trường hợp","근거|bằng chứng","증거|chứng cứ","표본|mẫu","변수|biến số","분석|phân tích","검증|kiểm chứng","해석|diễn giải","판단|phán đoán","평가|đánh giá","비판|phê phán","논증|lập luận","전제|tiền đề","가정|giả định","추론|suy luận","관점|góc nhìn","입장|lập trường","출처|nguồn","정확성|tính chính xác","검증하다|kiểm chứng","왜곡|biến dạng","재확인하다|kiểm tra lại","가짜 뉴스|tin giả","허위 정보|thông tin giả","신뢰할 수 있다|đáng tin cậy","출처를 밝히다|nêu nguồn","증거|bằng chứng","검증 절차|quy trình kiểm chứng","정보의 정확성|độ chính xác thông tin","통계 왜곡|bóp méo thống kê","원문|văn bản gốc","인용하다|trích dẫn","교차 검증|kiểm chứng chéo","독립적인 자료|dữ liệu độc lập","주장을 검토하다|xem xét luận điểm","사실과 의견|sự thật và ý kiến","편향된 보도|tin có thiên lệch","공식 통계|thống kê chính thức","정보를 분석하다|phân tích thông tin","근거가 부족하다|thiếu bằng chứng","신뢰도를 평가하다|đánh giá độ tin cậy","정보를 왜곡하다|làm sai lệch thông tin","출처를 확인하다|kiểm tra nguồn","과장된 표현|diễn đạt phóng đại","허위 주장|luận điểm sai","검증 가능한|kiểm chứng được","맥락|bối cảnh","배경|nền tảng","상관관계|tương quan","인과관계|quan hệ nhân quả","함의|hàm ý ẩn","의의|ý nghĩa","기여|đóng góp","관여|sự can dự","참여|tham gia","연대|đoàn kết","통합|hội nhập","갈등|xung đột","대립|đối lập","조정|điều phối","합의|thỏa thuận","협상|đàm phán","타협|thỏa hiệp","주체|chủ thể","당사자|bên liên quan","이해관계|lợi ích liên quan","집단|nhóm","계층|tầng lớp","세대|thế hệ","공동체|cộng đồng","시민|công dân","국가|quốc gia","세계|thế giới","현상|hiện tượng","노동|lao động","권리|quyền lợi","근로자|người lao động","분쟁|tranh chấp","사업주|chủ doanh nghiệp","대안|phương án","노동권|quyền lao động","근로 조건|điều kiện lao động","노동시간|giờ làm việc","최저임금|lương tối thiểu","근로기준법|luật tiêu chuẩn lao động","고용 계약|hợp đồng tuyển dụng","임금 체불|nợ lương","산업재해|tai nạn lao động","노동조합|công đoàn","단체교섭|thương lượng tập thể","노동 분쟁|tranh chấp lao động","사회보험|bảo hiểm xã hội","고용 안정|ổn định việc làm","해고|sa thải","차별 대우|đối xử phân biệt","정당한 대우|đối xử công bằng","권익 보호|bảo vệ quyền lợi","근로자를 보호하다|bảo vệ người lao động","법적 책임|trách nhiệm pháp lý","임금을 지급하다|trả lương","계약을 체결하다|ký hợp đồng","부당 해고|sa thải bất công","분쟁을 해결하다|giải quyết tranh chấp","양상|hình thái","불평등|bất bình đẳng","불균형|mất cân bằng","형평성|công bằng phân phối","타당성|tính hợp lý","정당성|tính chính đáng","합리성|tính hợp lý","신뢰성|tính tin cậy","유효성|tính có hiệu lực","독립성|tính độc lập","객관성|tính khách quan","투명성|tính minh bạch","책무성|trách nhiệm giải trình","책임성|ý thức trách nhiệm","지속가능성|tính bền vững","다양성|tính đa dạng","사회적 가치|giá trị xã hội","공공성|tính công cộng","공익|lợi ích công","사익|lợi ích riêng","인권|nhân quyền","권익|quyền và lợi ích","의무|nghĩa vụ","제도|thể chế","법률|pháp luật","규제|quy định hạn chế","조례|quy định địa phương","개혁|cải cách","혁신|đổi mới","전환|chuyển đổi","체제|hệ thống","도시|đô thị","혼잡|ùn tắc","대중교통|giao thông công cộng","완화하다|giảm nhẹ","발전|phát triển","도시 계획|quy hoạch đô thị","교통 혼잡|ùn tắc giao thông","교통 수요|nhu cầu giao thông","대중교통망|mạng giao thông công cộng","교통 인프라|cơ sở hạ tầng giao thông","도시 재생|tái thiết đô thị","보행자|người đi bộ","자전거 도로|đường xe đạp","교통 약자|người yếu thế khi tham gia giao thông","혼잡 통행료|phí chống ùn tắc","주거 지역|khu dân cư","통근 시간|thời gian đi làm","도시 확장|mở rộng đô thị","대기 오염|ô nhiễm không khí","환경 부담|gánh nặng môi trường","교통 정책|chính sách giao thông","주차 공간|chỗ đỗ xe","접근성을 높이다|nâng khả năng tiếp cận","혼잡을 완화하다|giảm ùn tắc","이동권|quyền di chuyển","도로망|mạng đường bộ","도시 인구|dân số đô thị","지속 가능한 교통|giao thông bền vững","교통량|lưu lượng giao thông","도시 구조|cấu trúc đô thị","여건|điều kiện","제약|ràng buộc","한계|giới hạn","위험|rủi ro","혜택|lợi ích","손실|thiệt hại","편익|lợi ích thu được","자원|nguồn lực","재원|nguồn tài chính","투자|đầu tư","분배|phân phối","문화유산|di sản văn hóa","보존하다|bảo tồn","관광|du lịch","정체성|bản sắc","해석하다|diễn giải","계승하다|kế thừa","가치|giá trị","문화재|di sản văn hóa vật thể","무형문화유산|di sản văn hóa phi vật thể","문화유산 보존|bảo tồn di sản","전승하다|truyền lại qua thế hệ","문화적 정체성|bản sắc văn hóa","세계유산|di sản thế giới","문화재 복원|phục hồi di sản","보존 가치|giá trị bảo tồn","관광 자원|tài nguyên du lịch","보존 정책|chính sách bảo tồn","문화 해설|thuyết minh văn hóa","지역 공동체|cộng đồng địa phương","세대 간 전승|truyền qua các thế hệ","관광 개발|phát triển du lịch","원형을 유지하다|giữ nguyên trạng","역사적 의미|ý nghĩa lịch sử","문화적 다양성|đa dạng văn hóa","공공의 관심|sự quan tâm công chúng","보존 노력을 하다|nỗ lực bảo tồn","문화유산을 계승하다|kế thừa di sản","역사적 배경|bối cảnh lịch sử","지역 문화|văn hóa địa phương","문화 정책|chính sách văn hóa","미래 세대|thế hệ tương lai","논점|điểm luận","쟁점|điểm tranh cãi","본질|bản chất","인공지능|trí tuệ nhân tạo","윤리|đạo đức","편향|thiên lệch","효율|hiệu quả","판단하다|đánh giá","활용하다|ứng dụng","기술|công nghệ","알고리즘|thuật toán","자동화|tự động hóa","기계 학습|học máy","인공지능 모델|mô hình trí tuệ nhân tạo","편향된 데이터|dữ liệu thiên lệch","설명 가능성|khả năng giải thích","책임 소재|chủ thể chịu trách nhiệm","개인정보 보호|bảo vệ dữ liệu cá nhân","데이터 처리|xử lý dữ liệu","의사결정|ra quyết định","공정성|tính công bằng","차별을 초래하다|gây phân biệt đối xử","오용하다|lạm dụng sai mục đích","윤리 기준|tiêu chuẩn đạo đức","기술 혁신|đổi mới công nghệ","위험 관리|quản trị rủi ro","인간의 통제|sự kiểm soát của con người","편향을 줄이다|giảm thiên lệch","책임을 묻다|yêu cầu chịu trách nhiệm","판단 오류|lỗi phán đoán","시스템 설계|thiết kế hệ thống","윤리적 문제|vấn đề đạo đức","데이터 보호|bảo vệ dữ liệu","요인|yếu tố","영향|tác động","지표|chỉ số","추세|xu hướng","기후|khí hậu","변화|biến đổi","지역|khu vực","감축하다|cắt giảm","재난|thiên tai","지구온난화|nóng lên toàn cầu","기온 상승|nhiệt độ tăng","기후 위기|khủng hoảng khí hậu","탄소 중립|trung hòa carbon","탄소 배출량|lượng phát thải carbon","해수면 상승|nước biển dâng","극한 기상|thời tiết cực đoan","폭염|nắng nóng cực đoan","집중호우|mưa lớn tập trung","홍수|lũ lụt","가뭄|hạn hán","생태계 변화|biến đổi hệ sinh thái","재생에너지|năng lượng tái tạo","온실가스 감축|cắt giảm khí nhà kính","적응 정책|chính sách thích ứng","환경 협약|hiệp định môi trường","국제 협력|hợp tác quốc tế","기후 정책|chính sách khí hậu","환경 피해|thiệt hại môi trường","배출을 줄이다|giảm phát thải","기후에 대응하다|ứng phó khí hậu","산업 구조|cơ cấu công nghiệp","탄소 발자국|dấu chân carbon","생물 다양성|đa dạng sinh học","온난화를 막다|ngăn nóng lên","체계|cơ chế","구조|cấu trúc","기반|cơ sở nền tảng","고령화|già hóa","돌봄|chăm sóc","의료|y tế","복지|phúc lợi","대비하다|chuẩn bị ứng phó","고령 인구|dân số già","초고령사회|xã hội siêu già","저출산|tỷ lệ sinh thấp","노인 복지|phúc lợi người cao tuổi","장기 요양|chăm sóc dài hạn","돌봄 서비스|dịch vụ chăm sóc","연금 제도|chế độ hưu trí","의료비|chi phí y tế","인구 구조|cơ cấu dân số","생산가능인구|dân số trong độ tuổi lao động","사회적 부담|gánh nặng xã hội","돌봄 인력|nhân lực chăm sóc","노후 생활|cuộc sống tuổi già","독거노인|người cao tuổi sống một mình","사회 안전망|mạng lưới an sinh xã hội","세대 갈등|xung đột thế hệ","세대 간 연대|đoàn kết liên thế hệ","복지 정책|chính sách phúc lợi","연금 수급|nhận lương hưu","공공 의료|y tế công","의료 접근성|tiếp cận y tế","돌봄 부담|gánh nặng chăm sóc","인구 감소|giảm dân số","인구 정책|chính sách dân số","노인 빈곤|nghèo ở người cao tuổi","지속가능하다|bền vững","생산|sản xuất","친환경 소비|tiêu dùng thân thiện môi trường","윤리적 소비|tiêu dùng có đạo đức","공정무역|thương mại công bằng","지속 가능한 소비|tiêu dùng bền vững","재생 소재|vật liệu tái tạo","포장 폐기물|rác bao bì","자원 낭비|lãng phí tài nguyên","재활용률|tỷ lệ tái chế","소비자 인식|nhận thức người tiêu dùng","생산 과정|quá trình sản xuất","친환경 인증|chứng nhận môi trường","제품 수명|tuổi thọ sản phẩm","장기적 비용|chi phí dài hạn","환경 영향을 평가하다|đánh giá tác động môi trường","제품을 재사용하다|tái sử dụng sản phẩm","낭비를 줄이다|giảm lãng phí","현명한 소비|tiêu dùng thông minh","환경 친화적이다|thân thiện với môi trường","품질을 고려하다|cân nhắc chất lượng","사회적 책임|trách nhiệm xã hội","가격 경쟁력|khả năng cạnh tranh về giá","소비를 줄이다|giảm tiêu dùng","책임 있는 소비|tiêu dùng có trách nhiệm","비율|tỷ lệ","그래프|biểu đồ","증가하다|tăng","감소하다|giảm","단정하다|kết luận quả quyết","표본 크기|kích thước mẫu","분석 대상|đối tượng phân tích","자료 해석|diễn giải dữ liệu","수치|số liệu","비율 변화|thay đổi tỷ lệ","증가율|tỷ lệ tăng","감소율|tỷ lệ giảm","평균값|giá trị trung bình","중앙값|trung vị","편차|độ lệch","추세선|đường xu hướng","통계적 유의성|ý nghĩa thống kê","표본 편향|thiên lệch mẫu","설문조사|khảo sát bằng bảng hỏi","해석의 한계|giới hạn diễn giải","근거를 제시하다|đưa ra chứng cứ","통계를 인용하다|trích dẫn thống kê","그래프를 해석하다|diễn giải biểu đồ","수치를 비교하다|so sánh số liệu","결론을 도출하다|rút ra kết luận","분포|phân bố","가설을 검토하다|xem xét giả thuyết","신뢰|niềm tin","상호|lẫn nhau","협상 전략|chiến lược đàm phán","이해관계자|các bên liên quan","상호 이익|lợi ích đôi bên","협상 조건|điều kiện đàm phán","최종 제안|đề xuất cuối","상호 양보|nhượng bộ lẫn nhau","대체안|phương án thay thế","우선순위|ưu tiên","합의안|phương án thống nhất","타협점|điểm thỏa hiệp","조건을 제시하다|đưa ra điều kiện","합의에 이르다|đi đến thỏa thuận","신뢰를 쌓다|xây dựng niềm tin","이익을 조정하다|điều hòa lợi ích","입장을 밝히다|trình bày lập trường","요구 사항|yêu cầu cụ thể","협상 여지|khả năng thương lượng","협상력|năng lực đàm phán","대화 창구|kênh đối thoại","손실을 감수하다|chấp nhận thiệt hại","최소 조건|điều kiện tối thiểu","협상 결렬|đàm phán đổ vỡ","협상을 재개하다|nối lại đàm phán","분쟁을 조정하다|điều hòa tranh chấp","합의서를 작성하다|lập văn bản thỏa thuận","개편|cải tổ","교육 개혁|cải cách giáo dục","교육 제도|hệ thống giáo dục","교육 예산|ngân sách giáo dục","학업 성취도|thành tích học tập","교육 평가|đánh giá giáo dục","교육 격차|khoảng cách giáo dục","입시 제도|hệ thống tuyển sinh","교육 행정|quản lý giáo dục","교원|đội ngũ giáo viên","공교육|giáo dục công","사교육|giáo dục tư; học thêm","학습 기회|cơ hội học tập","교육 형평성|công bằng giáo dục","교육 효과|hiệu quả giáo dục","정책 효과|tác động chính sách","개편안을 검토하다|xem xét phương án cải cách","예산을 배분하다|phân bổ ngân sách","학교 현장|thực tế trường học","학생 참여|sự tham gia học sinh","교육 관계자|người làm giáo dục","사회적 합의|đồng thuận xã hội","개혁 과제|nhiệm vụ cải cách","정책을 시행하다|triển khai chính sách","연구|nghiên cứu","유학생|du học sinh","적응|thích nghi","학술 발표|trình bày học thuật","연구 주제|đề tài nghiên cứu","연구 목적|mục đích nghiên cứu","연구 질문|câu hỏi nghiên cứu","선행 연구|nghiên cứu trước đây","연구 방법|phương pháp nghiên cứu","연구 대상|đối tượng nghiên cứu","자료 수집|thu thập dữ liệu","연구의 한계|giới hạn nghiên cứu","학술 자료|tài liệu học thuật","참고 문헌|tài liệu tham khảo","논문|bài báo khoa học","초록|tóm tắt nghiên cứu","핵심 개념|khái niệm cốt lõi","연구 배경|bối cảnh nghiên cứu","결과를 제시하다|trình bày kết quả","근거를 설명하다|giải thích luận cứ","방법을 설명하다|giải thích phương pháp","발표를 마치다|kết thúc trình bày","자료를 인용하다|trích dẫn dữ liệu","발표문을 작성하다|viết bài trình bày","시사점을 설명하다|giải thích hàm ý","연구를 수행하다|tiến hành nghiên cứu","근거|luận cứ","논리|logic","오류|sai sót","논리적 오류|sai lầm logic","반박 근거|căn cứ phản bác","주장의 타당성|tính hợp lý của luận điểm","논점|điểm tranh luận","쟁점|vấn đề tranh cãi","논리 구조|cấu trúc lập luận","일반화|khái quát hóa","예외|ngoại lệ","비약|nhảy vọt lập luận","주장을 반박하다|phản bác luận điểm","근거를 검토하다|xem xét bằng chứng","의문을 제기하다|nêu nghi vấn","모순을 찾다|tìm mâu thuẫn","조건을 따지다|xét điều kiện","사실과 해석|sự kiện và diễn giải","반론을 제시하다|đưa ý kiến phản biện","추론하다|suy luận","논리를 점검하다|kiểm tra logic","설득력 부족|thiếu sức thuyết phục","근거가 빈약하다|bằng chứng yếu","상반된 의견|ý kiến trái ngược","합리적인 판단|đánh giá hợp lý","계기|cơ hội/dịp","노력|nỗ lực","연대하다|đoàn kết","사회 변화|biến đổi xã hội","시민 참여|sự tham gia công dân","사회운동|phong trào xã hội","공동체 의식|ý thức cộng đồng","사회 문제|vấn đề xã hội","제도 개선|cải thiện thể chế","변화의 계기|cơ hội tạo thay đổi","참여를 촉진하다|thúc đẩy tham gia","사회적 연대|liên đới xã hội","문제 의식|nhận thức vấn đề","세대 간 차이|khác biệt thế hệ","변화의 흐름|dòng chảy thay đổi","공공의 이익|lợi ích công cộng","사회적 영향|tác động xã hội","새로운 관점|góc nhìn mới","공감대를 형성하다|tạo đồng cảm chung","연설하다|diễn thuyết","청중을 설득하다|thuyết phục người nghe","목소리를 내다|lên tiếng","책임 있는 행동|hành động trách nhiệm","발전을 이끌다|dẫn dắt phát triển","사회에 기여하다|đóng góp xã hội","미래를 전망하다|dự báo tương lai","긍정적 변화|thay đổi tích cực","가설|giả thuyết","관찰|quan sát","표본|mẫu nghiên cứu","대표성|tính đại diện","연구 설계|thiết kế nghiên cứu","연구 문제|vấn đề nghiên cứu","연구 가설|giả thuyết nghiên cứu","연구 방법론|phương pháp luận","분석 틀|khung phân tích","독립변수|biến độc lập","종속변수|biến phụ thuộc","표본 추출|chọn mẫu","표본 대표성|tính đại diện mẫu","연구 윤리|đạo đức nghiên cứu","변수를 통제하다|kiểm soát biến","가설을 검증하다|kiểm chứng giả thuyết","연구의 필요성|sự cần thiết nghiên cứu","선행 연구|nghiên cứu trước","연구 결과|kết quả nghiên cứu","학술적 의의|ý nghĩa học thuật","검증 가능성|khả năng kiểm chứng","통계 분석|phân tích thống kê","논문 심사|đánh giá luận văn","발표를 준비하다|chuẩn bị bảo vệ","결론을 도출하다|rút kết luận","의미화|gán ý nghĩa","맥락화|đặt vào ngữ cảnh","구조화|cấu trúc hóa","개념화|khái niệm hóa","추상화|trừu tượng hóa","체계화|hệ thống hóa","정교화|tinh chỉnh chi tiết","재구성|tái cấu trúc","재검토|xem xét lại","재평가|đánh giá lại","재해석|diễn giải lại","보완|bổ sung","수정|chỉnh sửa","제시|đề xuất","도출|rút ra","입각|dựa trên","논거|luận cứ","반론|ý kiến phản bác","논쟁|tranh luận","함의|hàm ý","시사점|hàm ý rút ra","기여도|mức đóng góp","영향력|sức ảnh hưởng","파급효과|tác động lan tỏa","이해관계|quan hệ lợi ích","수혜|được hưởng lợi","보완하다|bổ sung","정책 분석|phân tích chính sách","정책 효과|hiệu quả chính sách","정책 수단|công cụ chính sách","정책 대상|đối tượng chính sách","이해관계자|bên liên quan","비용 편익|chi phí lợi ích","평가 지표|chỉ số đánh giá","정책 집행|thực thi chính sách","정책 수립|xây dựng chính sách","수혜 집단|nhóm hưởng lợi","정책 대안|phương án chính sách","장기적 효과|hiệu quả dài hạn","제도적 한계|hạn chế thể chế","정책을 평가하다|đánh giá chính sách","지표를 분석하다|phân tích chỉ số","대안을 검토하다|xem xét phương án","정책적 시사점|hàm ý chính sách","자원을 배분하다|phân bổ nguồn lực","사회적 비용|chi phí xã hội","정책을 보완하다|bổ sung chính sách","정책을 개선하다|cải thiện chính sách","공정|trong sạch, công bằng","형평|công bằng","사회통합|hội nhập xã hội","성찰적 태도|thái độ phản tỉnh","방법론|phương pháp luận","패러다임|hệ hình","담론|diễn ngôn","명제|mệnh đề","개념|khái niệm","정의|định nghĩa","유형|loại hình","범주|phạm trù","틀|khung","매개변수|biến trung gian","조절변수|biến điều tiết","혼란변수|biến gây nhiễu","설계|thiết kế","측정|đo lường","관측|quan sát","실험|thí nghiệm","배경|bối cảnh","협의|thảo luận","원칙|nguyên tắc","다문화 사회|xã hội đa văn hóa","문화 충돌|xung đột văn hóa","상호 이해|hiểu biết lẫn nhau","갈등 조정|điều phối xung đột","통역 지원|hỗ trợ phiên dịch","중재 절차|thủ tục hòa giải","평등한 대우|đối xử bình đẳng","문화적 배경|bối cảnh văn hóa","대화의 장|diễn đàn đối thoại","공감 능력|khả năng đồng cảm","갈등 해소|giải tỏa mâu thuẫn","사회 통합|hội nhập xã hội","소수자 집단|nhóm thiểu số","차별을 예방하다|ngăn phân biệt","협의에 이르다|đạt thỏa thuận","서로의 입장|lập trường đôi bên","공통의 목표|mục tiêu chung","대화를 중재하다|hòa giải đối thoại","존중하는 태도|thái độ tôn trọng","문화 차이를 이해하다|hiểu khác biệt văn hóa","갈등을 해결하다|giải quyết xung đột","사회적 신뢰|niềm tin xã hội","타당도|độ giá trị","재현성|tính tái lập","일관성|tính nhất quán","엄밀성|tính chặt chẽ","보편성|tính phổ quát","특수성|tính đặc thù","논증|luận chứng","입증|chứng minh","반증|phản chứng","비평|phê bình","성찰|suy ngẫm phản tỉnh","비판적 독해|đọc phê phán","논리적 비약|bước nhảy logic","인과성|tính nhân quả","상관성|tính tương quan","제약|điều kiện ràng buộc","상충|xung đột","모순|mâu thuẫn","양립|cùng tồn tại","균형|cân bằng","통계적 추론|suy luận thống kê","선택 편향|thiên lệch lựa chọn","상관계수|hệ số tương quan","인과 추론|suy luận nhân quả","관측 자료|dữ liệu quan sát","추정치|giá trị ước lượng","신뢰구간|khoảng tin cậy","대조군|nhóm đối chứng","실험군|nhóm thực nghiệm","결과를 왜곡하다|bóp méo kết quả","근거를 검토하다|xem xét căn cứ","상관과 인과|tương quan và nhân quả","가설을 설정하다|thiết lập giả thuyết","주장을 검증하다|kiểm chứng luận điểm","자료의 한계|giới hạn dữ liệu","표본을 추출하다|lấy mẫu","오차 범위|biên độ sai số","객관적 근거|cơ sở khách quan","제안|đề xuất","감수하다|chấp nhận chịu","전략|chiến lược","다자 협상|đàm phán đa bên","비용 분담|chia sẻ chi phí","자원 배분|phân bổ nguồn lực","최종 합의|thỏa thuận cuối","대체 가능한 선택|lựa chọn thay thế","위험을 감수하다|chấp nhận rủi ro","타협점을 찾다|tìm điểm thỏa hiệp","합의서를 작성하다|soạn thỏa thuận","조건을 조정하다|điều chỉnh điều kiện","일정을 재조정하다|điều chỉnh lại lịch","양보의 범위|phạm vi nhượng bộ","합의 이행|thực thi thỏa thuận","협상 의제|chủ đề đàm phán","조건부 합의|thỏa thuận có điều kiện","공동의 이익|lợi ích chung","상대의 입장|lập trường bên kia","중재안|phương án trung gian","대화를 재개하다|nối lại đối thoại","오류|sai lầm","혼동하다|nhầm lẫn","반박하다|bác bỏ","비형식적 오류|ngụy biện phi hình thức","성급한 일반화|khái quát hóa vội vàng","허수아비 논증|ngụy biện người rơm","거짓 양자택일|lưỡng phân giả","순환 논증|lập luận vòng tròn","원인과 결과|nguyên nhân và hệ quả","전제의 오류|lỗi tiền đề","논리적 모순|mâu thuẫn logic","주장의 타당성|tính hợp lý luận điểm","논증 구조|cấu trúc luận chứng","증거 부족|thiếu bằng chứng","반례|phản ví dụ","추론 과정|quá trình suy luận","근거 없는 주장|luận điểm thiếu căn cứ","논점을 흐리다|làm lệch trọng tâm","오류를 지적하다|chỉ ra lỗi","결론을 반박하다|phản bác kết luận","타당성을 검토하다|xem tính hợp lệ","모순을 밝히다|vạch ra mâu thuẫn","추론을 검증하다|kiểm chứng suy luận","논리적으로 설명하다|giải thích có logic","전제를 검토하다|xem xét tiền đề","주장을 구분하다|phân biệt luận điểm","조정|điều chỉnh","중재|hòa giải","동의|sự đồng ý","참여자|người tham gia","명분|danh nghĩa","절차|thủ tục","연구 대상자|người tham gia nghiên cứu","자발적 동의|sự đồng ý tự nguyện","사전 동의|đồng ý trước","동의서|giấy đồng ý","연구 참여|tham gia nghiên cứu","비밀 보장|bảo đảm bí mật","위험과 이익|rủi ro và lợi ích","연구의 투명성|tính minh bạch nghiên cứu","이해충돌|xung đột lợi ích","연구 부정행위|hành vi sai phạm nghiên cứu","자료 조작|thao túng dữ liệu","표절|đạo văn","저작권|bản quyền","인간 대상 연구|nghiên cứu trên con người","연구 윤리 심의|thẩm định đạo đức nghiên cứu","참여자의 권리|quyền người tham gia","연구자가 지킬 원칙|nguyên tắc nhà nghiên cứu phải giữ","동의를 철회하다|rút lại đồng ý","윤리적 책임|trách nhiệm đạo đức","연구 과정을 공개하다|công khai quá trình nghiên cứu","자료를 보호하다|bảo vệ dữ liệu","연구 결과를 발표하다|công bố kết quả","부당한 압력|áp lực không chính đáng","담화|diễn ngôn","뉘앙스|sắc thái","비판|phê bình","오해|hiểu nhầm","표현|biểu đạt","완곡하다|nói giảm nói tránh","의도|ý định","담화 분석|phân tích diễn ngôn","발화 의도|ý định phát ngôn","의미의 층위|tầng bậc ý nghĩa","함축적 의미|ý nghĩa hàm ẩn","완곡한 표현|cách nói giảm nhẹ","언어적 맥락|ngữ cảnh ngôn ngữ","사회적 맥락|ngữ cảnh xã hội","담화 표지|dấu hiệu diễn ngôn","화자의 태도|thái độ người nói","청자의 반응|phản ứng người nghe","표현의 뉘앙스|sắc thái biểu đạt","의사소통 전략|chiến lược giao tiếp","오해의 소지|khả năng gây hiểu lầm","발화 상황|tình huống phát ngôn","반어법|lối nói mỉa mai","직설적 표현|cách diễn đạt trực tiếp","간접 화법|lối nói gián tiếp","의도를 파악하다|hiểu ý định","맥락을 고려하다|xét bối cảnh","말을 돌리다|nói vòng","표현을 완화하다|làm mềm diễn đạt","상대의 반응을 살피다|quan sát phản ứng người nghe","주장의 뉘앙스|sắc thái luận điểm","의미를 해석하다|diễn giải ý nghĩa","위기|khủng hoảng","언론|báo chí","사태|sự cố","체계|hệ thống","공개하다|công khai","재검토하다|xem xét lại","위기 대응|ứng phó khủng hoảng","위기관리|quản trị khủng hoảng","언론 대응|ứng phó báo chí","공식 입장|lập trường chính thức","기자회견|họp báo","보도자료|thông cáo báo chí","사실관계 확인|xác minh sự việc","여론 반응|phản ứng dư luận","신뢰 회복|khôi phục niềm tin","대응 체계|hệ thống ứng phó","책임 있는 설명|giải thích có trách nhiệm","정보 공개|công khai thông tin","피해자 보호|bảo vệ người bị ảnh hưởng","소통 창구|kênh liên lạc","위기 상황을 파악하다|nắm khủng hoảng","사과문|tuyên bố xin lỗi","여론을 살피다|theo dõi dư luận","보도 내용을 확인하다|kiểm tra nội dung tin","사실을 공개하다|công khai sự thật","대응 방안을 마련하다|lập phương án ứng phó","신속한 조치|biện pháp nhanh chóng","해명하다|giải trình","장기적 신뢰|niềm tin lâu dài","문학|văn học","인물|nhân vật","공간|không gian","투영되다|phản chiếu","상징|biểu tượng","시대|thời đại","서술하다|trần thuật","문학 비평|phê bình văn học","서사 구조|cấu trúc tự sự","등장인물|nhân vật xuất hiện","시점|điểm nhìn kể chuyện","서술자|người kể chuyện","서술 방식|phương thức trần thuật","상징성|tính tượng trưng","은유|ẩn dụ","비유|so sánh tu từ","갈등 구조|cấu trúc xung đột","시대적 배경|bối cảnh thời đại","작가의 의도|ý định tác giả","주제 의식|ý thức chủ đề","작품의 의미|ý nghĩa tác phẩm","인물의 심리|tâm lý nhân vật","장면을 분석하다|phân tích cảnh","서사를 해석하다|diễn giải tự sự","상징을 읽다|đọc biểu tượng","비평적 관점|góc nhìn phê bình","문체|phong cách văn","표현 기법|kỹ thuật biểu đạt","감상을 적다|viết cảm nhận","작품을 비교하다|so sánh tác phẩm","문학적 가치|giá trị văn học","의미를 재해석하다|diễn giải lại ý nghĩa","개편안|phương án cải tổ","상충하다|mâu thuẫn","교육 전략|chiến lược giáo dục","교육과정|chương trình đào tạo","교육 개편안|phương án đổi mới giáo dục","예산 확보|bảo đảm ngân sách","제도 개선|cải tiến thể chế","이해관계자|người liên quan","교육 형평성|tính công bằng giáo dục","학습 효과|hiệu quả học","교원 연수|bồi dưỡng giáo viên","교육 여건|điều kiện giáo dục","성과를 측정하다|đo kết quả","목표를 설정하다|đặt mục tiêu","대안을 비교하다|so sánh phương án","교육 효과를 분석하다|phân tích hiệu quả giáo dục","전략적 접근|cách tiếp cận chiến lược","중장기 계획|kế hoạch trung dài hạn","실행 결과|kết quả thực hiện","리더십|năng lực lãnh đạo","구성원|thành viên","참여|sự tham gia","조직|tổ chức","자발적|tự nguyện","리더십 역량|năng lực lãnh đạo","조직 운영|vận hành tổ chức","권한 위임|ủy quyền","구성원의 참여|sự tham gia thành viên","심리적 안전감|cảm giác an toàn tâm lý","책임 분담|chia trách nhiệm","신뢰 관계|quan hệ tin tưởng","갈등 관리|quản lý xung đột","공동 목표|mục tiêu chung","자발적 협력|hợp tác tự nguyện","조직 성과|kết quả tổ chức","의견 수렴|tiếp thu ý kiến","동기 부여|tạo động lực","구성원을 존중하다|tôn trọng thành viên","책임을 맡기다|giao trách nhiệm","성과를 공유하다|chia sẻ thành quả","의견을 조율하다|điều phối ý kiến","원칙을 지키다|giữ nguyên tắc","공정하게 대하다|đối xử công bằng","변화를 이끌다|dẫn dắt thay đổi","신뢰를 쌓다|xây niềm tin","결정을 내리다|đưa ra quyết định","팀을 이끌다|dẫn dắt đội","간과하다|bỏ qua","디지털 격차|khoảng cách số","알고리즘의 편향|thiên lệch thuật toán","기술 접근성|khả năng tiếp cận công nghệ","사회적 약자|nhóm yếu thế","공정한 기회|cơ hội công bằng","자동화의 영향|tác động tự động hóa","기술의 혜택|lợi ích công nghệ","정보 격차|khoảng cách thông tin","권리 보장|bảo đảm quyền","기술 도입|áp dụng công nghệ","공공 서비스|dịch vụ công","디지털 권리|quyền số","차별을 해소하다|xóa phân biệt","편향을 검토하다|xem xét thiên lệch","기술을 평가하다|đánh giá công nghệ","사회적 불평등|bất bình đẳng xã hội","이용자의 권리|quyền người dùng","책임 있는 혁신|đổi mới có trách nhiệm","공정성 기준|tiêu chuẩn công bằng","정보 이용|việc sử dụng thông tin","기술을 활용하다|ứng dụng công nghệ","기회를 확대하다|mở rộng cơ hội","공동의 책임|trách nhiệm chung","실패|thất bại","교훈|bài học kinh nghiệm","한계|hạn chế","인정하다|thừa nhận","과정|quá trình","기록|ghi chép","성찰하다|tự nhìn nhận","실패 원인|nguyên nhân thất bại","경험에서 배우다|học từ kinh nghiệm","문제를 분석하다|phân tích vấn đề","과정을 돌아보다|nhìn lại quá trình","교훈을 얻다|rút ra bài học","판단 착오|sai lầm nhận định","한계를 인정하다|thừa nhận hạn chế","후속 계획|kế hoạch tiếp theo","위험 요소|yếu tố rủi ro","성과와 한계|thành tựu và hạn chế","객관적 평가|đánh giá khách quan","기록을 남기다|để lại ghi chép","반성하다|tự kiểm điểm","지속적 개선|cải thiện liên tục","과오를 인정하다|thừa nhận sai sót","문제를 되풀이하다|lặp lại lỗi","경험을 공유하다|chia sẻ kinh nghiệm","원인을 규명하다|làm rõ nguyên nhân","예방책을 마련하다|lập biện pháp phòng ngừa","결정을 재검토하다|xét lại quyết định","새로운 시도|thử nghiệm mới","모집단|tổng thể thống kê","관점|quan điểm","예상|dự đoán","시사하다|hàm ý","최종 발표|phần thuyết trình cuối","주요 논점|luận điểm chính","논거|căn cứ luận điểm","반론을 검토하다|xem xét phản biện","주장을 뒷받침하다|củng cố luận điểm","논리적 일관성|tính nhất quán logic","비판적 검토|xem xét phê phán","설득력 있는 근거|cơ sở thuyết phục","핵심 메시지|thông điệp cốt lõi","발표 원고|bản thảo thuyết trình","상반된 입장|lập trường trái ngược","객관적 증거|bằng chứng khách quan","주장의 한계|giới hạn luận điểm","학술적 기여|đóng góp học thuật","미래 전망|triển vọng tương lai","결과가 시사하다|kết quả hàm ý","의문을 해소하다|giải tỏa nghi vấn","입장을 정리하다|tổng hợp lập trường","평가를 받다|nhận đánh giá","제언|kiến nghị"].map((word,i)=>[word,i]));
const sceneCrops = {"78":[0,209,220,209],"79":[220,209,198,209],"82":[836,209,221,209],"83":[1057,209,197,209],"84":[0,418,221,209],"85":[221,418,195,209],"86":[416,418,222,209],"87":[638,418,186,209],"88":[824,418,233,209],"89":[1057,418,197,209],"279":[627,836,202,209],"280":[829,836,216,209],"291":[627,0,208,209],"292":[1045,0,209,209],"293":[0,209,209,208],"294":[209,209,209,208],"295":[418,209,209,208],"296":[627,209,104,208],"297":[836,209,209,208],"298":[1045,209,209,208],"299":[0,417,209,209],"300":[209,417,209,209],"301":[418,417,209,209],"302":[627,417,209,209],"303":[836,417,209,209],"304":[1045,417,209,209],"305":[0,626,209,209],"306":[209,626,209,209],"307":[418,626,209,209],"308":[627,626,209,209],"309":[836,626,209,209],"310":[1045,626,209,209],"311":[0,835,209,183],"312":[209,835,209,183],"313":[418,835,209,183],"314":[627,835,209,183],"315":[836,835,209,183],"316":[1045,835,209,183],"317":[0,1018,184,236],"318":[184,1018,174,236],"319":[358,1018,185,236],"320":[543,1018,177,236],"321":[720,1018,171,236],"322":[891,1018,186,236],"323":[1077,1018,177,236],"360":[0,0,234,211],"361":[234,0,184,211],"414":[0,627,187,209],"415":[187,627,231,209],"600":[0,836,248,183],"601":[248,836,170,183],"602":[418,836,209,183],"603":[627,836,209,183],"604":[836,836,209,183],"605":[1045,836,209,183],"606":[0,1019,209,235],"607":[209,1019,209,235],"608":[418,1019,209,235],"609":[627,1019,209,235],"610":[836,1019,209,235],"611":[1045,1019,209,235],"648":[0,0,251,214],"649":[251,0,235,214],"650":[486,0,234,214],"651":[720,0,161,214],"652":[881,0,125,214],"653":[1006,0,248,214],"654":[0,214,215,211],"655":[215,214,204,211],"656":[419,214,208,211],"657":[627,214,208,211],"658":[835,214,204,211],"659":[1039,214,215,211],"660":[0,425,207,202],"661":[207,425,212,202],"662":[419,425,208,202],"663":[627,425,210,202],"664":[837,425,208,202],"665":[1045,425,209,202],"666":[0,627,208,196],"667":[208,627,212,196],"668":[420,627,207,196],"669":[627,627,209,196],"670":[836,627,208,196],"671":[1044,627,210,196],"672":[0,823,208,210],"673":[208,823,212,210],"674":[420,823,207,210],"675":[627,823,210,210],"676":[837,823,208,210],"677":[1045,823,209,210],"678":[0,1033,213,221],"679":[213,1033,209,221],"680":[422,1033,205,221],"681":[627,1033,211,221],"682":[838,1033,209,221],"683":[1047,1033,207,221],"830":[418,0,196,209],"831":[614,0,222,209],"846":[0,626,209,191],"847":[209,626,209,191],"848":[418,626,209,191],"849":[627,626,209,191],"850":[836,626,209,191],"851":[1045,626,209,191],"852":[0,817,209,202],"853":[209,817,209,202],"854":[418,817,209,202],"855":[627,817,209,202],"856":[836,817,209,202],"857":[1045,817,209,202],"858":[0,1019,209,235],"859":[209,1019,209,235],"860":[418,1019,209,235],"861":[627,1019,209,235],"862":[836,1019,209,235],"863":[1045,1019,209,235],"884":[418,627,220,209],"885":[638,627,174,209],"886":[812,627,233,209],"998":[418,836,204,209],"999":[622,836,214,209],"1180":[836,835,198,210],"1181":[1034,835,220,210],"1440":[0,0,213,216],"1441":[213,0,218,216],"1442":[431,0,196,216],"1443":[627,0,210,216],"1444":[837,0,213,216],"1445":[1050,0,204,216],"1446":[0,216,213,198],"1447":[213,216,213,198],"1448":[426,216,201,198],"1449":[627,216,213,198],"1450":[840,216,210,198],"1451":[1050,216,204,198],"1452":[0,414,214,212],"1453":[214,414,208,212],"1456":[840,414,210,212],"1457":[1050,414,204,212],"1458":[0,626,214,203],"1459":[214,626,214,203],"1460":[428,626,199,203],"1461":[627,626,211,203],"1462":[838,626,212,203],"1463":[1050,626,204,203],"1464":[0,829,213,215],"1465":[213,829,205,215],"1466":[418,829,209,215],"1467":[627,829,213,215],"1468":[840,829,210,215],"1469":[1050,829,204,215],"1471":[213,1044,212,210],"1472":[425,1044,202,210],"1474":[840,1044,210,210],"1475":[1050,1044,204,210],"1548":[0,0,175,209],"1549":[175,0,243,209],"1674":[0,626,209,184],"1675":[209,626,209,184],"1676":[418,626,209,184],"1677":[627,626,209,184],"1678":[836,626,209,184],"1679":[1045,626,209,184],"1680":[0,810,209,208],"1681":[209,810,209,208],"1682":[418,810,209,208],"1683":[627,810,209,208],"1684":[836,810,209,208],"1685":[1045,810,209,208],"1686":[0,1018,209,236],"1687":[209,1018,209,236],"1688":[418,1018,209,236],"1689":[627,1018,209,236],"1690":[836,1018,209,236],"1691":[1045,1018,209,236],"1815":[627,418,201,209],"1816":[828,418,217,209],"1821":[627,627,172,209],"1822":[799,627,246,209],"1833":[627,1045,221,209],"1834":[848,1045,197,209],"1842":[0,209,209,182],"1843":[209,209,209,182],"1844":[418,209,209,182],"1845":[627,209,209,182],"1846":[836,209,221,182],"1847":[1057,209,197,182],"1848":[0,391,209,210],"1849":[209,391,209,210],"1850":[418,391,209,210],"1851":[627,391,209,210],"1852":[836,391,209,210],"1853":[1045,391,209,210],"1854":[0,601,209,191],"1855":[209,601,209,191],"1856":[418,601,209,191],"1857":[627,601,209,191],"1858":[836,601,213,191],"1859":[1049,601,205,191],"1860":[0,792,209,209],"1861":[209,792,209,209],"1862":[418,792,209,209],"1863":[627,792,209,209],"1864":[836,792,209,209],"1865":[1045,792,209,209],"1866":[0,1001,209,253],"1867":[209,1001,209,253],"1868":[418,1001,209,253],"1869":[627,1001,209,253],"1870":[836,1001,209,253],"1871":[1045,1001,209,253],"2011":[209,1045,226,209],"2012":[435,1045,192,209],"2047":[209,1045,263,209],"2048":[472,1045,155,209],"2211":[627,418,200,209],"2212":[827,418,218,209],"2324":[418,627,225,209],"2325":[643,627,196,209],"2378":[418,0,183,209],"2379":[601,0,235,209],"2404":[836,836,202,209],"2405":[1038,836,216,209],"2438":[418,836,237,209],"2439":[655,836,181,209],"2472":[0,835,209,184],"2473":[209,835,209,184],"2474":[418,835,209,184],"2475":[627,835,209,184],"2476":[836,835,209,184],"2477":[1045,835,209,184],"2478":[0,1019,209,235],"2479":[209,1019,209,235],"2480":[418,1019,209,235],"2481":[627,1019,209,235],"2482":[836,1019,209,235],"2483":[1045,1019,209,235],"2508":[0,836,209,182],"2509":[209,836,209,182],"2510":[418,836,209,182],"2511":[627,836,209,182],"2512":[836,836,209,182],"2513":[1045,836,209,182],"2514":[0,1018,209,236],"2515":[209,1018,209,236],"2516":[418,1018,209,236],"2517":[627,1018,209,236],"2518":[836,1018,209,236],"2519":[1045,1018,209,236],"2570":[418,418,257,209],"2571":[675,418,161,209],"2652":[0,836,209,182],"2653":[209,836,209,182],"2654":[418,836,209,182],"2655":[627,836,209,182],"2656":[836,836,209,182],"2657":[1045,836,209,182],"2658":[0,1018,209,236],"2659":[209,1018,209,236],"2660":[418,1018,209,236],"2661":[627,1018,209,236],"2662":[836,1018,209,236],"2663":[1045,1018,209,236],"2719":[209,627,203,209],"2720":[412,627,215,209],"2827":[209,627,203,209],"2828":[412,627,215,209],"2836":[836,836,220,209],"2837":[1056,836,198,209],"2844":[0,0,209,234],"2845":[209,0,209,234],"2846":[418,0,209,234],"2847":[627,0,209,234],"2848":[836,0,209,234],"2849":[1045,0,209,234],"2850":[0,234,209,210],"2851":[209,234,209,210],"2852":[418,234,209,210],"2853":[627,234,209,210],"2854":[836,234,209,210],"2855":[1045,234,209,210],"2856":[0,444,209,183],"2857":[209,444,209,183],"2858":[418,444,209,183],"2859":[627,444,209,183],"2860":[836,444,209,183],"2861":[1045,444,209,183],"2940":[0,836,209,183],"2941":[209,836,209,183],"2942":[418,836,209,183],"2943":[627,836,209,183],"2944":[836,836,209,183],"2945":[1045,836,209,183],"2946":[0,1019,209,235],"2947":[209,1019,209,235],"2948":[418,1019,209,235],"2949":[627,1019,209,235],"2950":[836,1019,209,235],"2951":[1045,1019,209,235],"3012":[0,835,209,184],"3013":[209,835,209,184],"3014":[418,835,209,184],"3015":[627,835,209,184],"3016":[836,835,209,184],"3017":[1045,835,209,184],"3018":[0,1019,209,235],"3019":[209,1019,209,235],"3020":[418,1019,209,235],"3021":[627,1019,209,235],"3022":[836,1019,209,235],"3023":[1045,1019,209,235],"3081":[627,627,188,209],"3082":[815,627,230,209],"3267":[627,836,222,209],"3268":[849,836,196,209],"3272":[418,1045,202,209],"3273":[620,1045,216,209],"3276":[0,0,209,234],"3277":[209,0,230,234],"3278":[439,0,188,234],"3279":[627,0,209,234],"3280":[836,0,209,234],"3281":[1045,0,209,234],"3282":[0,234,209,190],"3283":[209,234,209,190],"3284":[418,234,209,190],"3285":[627,234,209,190],"3286":[836,234,209,190],"3287":[1045,234,209,190],"3288":[0,424,209,203],"3289":[209,424,202,203],"3290":[411,424,216,203],"3291":[627,424,209,203],"3292":[836,424,209,203],"3293":[1045,424,209,203],"3300":[0,837,209,183],"3301":[209,837,209,183],"3302":[418,837,209,183],"3303":[627,837,209,183],"3304":[836,837,216,183],"3305":[1052,837,202,183],"3306":[0,1020,209,234],"3307":[209,1020,209,234],"3308":[418,1020,209,234],"3309":[627,1020,209,234],"3310":[836,1020,209,234],"3311":[1045,1020,209,234],"3360":[0,418,224,209],"3361":[224,418,194,209],"3423":[627,0,241,209],"3424":[868,0,177,209],"3480":[0,836,208,183],"3481":[208,836,209,183],"3482":[417,836,209,183],"3483":[626,836,211,183],"3484":[837,836,207,183],"3485":[1044,836,210,183],"3486":[0,1019,208,235],"3487":[208,1019,209,235],"3488":[417,1019,211,235],"3489":[628,1019,207,235],"3490":[835,1019,209,235],"3491":[1044,1019,210,235],"3588":[0,835,209,184],"3589":[209,835,209,184],"3590":[418,835,209,184],"3591":[627,835,209,184],"3592":[836,835,209,184],"3593":[1045,835,209,184],"3594":[0,1019,201,235],"3595":[201,1019,217,235],"3596":[418,1019,209,235],"3597":[627,1019,209,235],"3598":[836,1019,209,235],"3599":[1045,1019,209,235],"3600":[0,0,209,218],"3601":[209,0,209,218],"3602":[418,0,209,218],"3603":[627,0,201,218],"3604":[828,0,217,218],"3605":[1045,0,209,218],"3606":[0,218,209,210],"3607":[209,218,209,210],"3608":[418,218,209,210],"3609":[627,218,209,210],"3610":[836,218,209,210],"3611":[1045,218,209,210],"3612":[0,429,209,210],"3613":[209,429,209,210],"3614":[418,429,209,210],"3615":[627,429,209,210],"3616":[836,429,209,210],"3617":[1045,429,209,210],"3618":[0,639,209,204],"3619":[209,639,209,204],"3620":[418,639,209,204],"3621":[627,639,209,204],"3622":[836,639,214,204],"3623":[1050,639,204,204],"3624":[0,843,209,193],"3625":[209,843,209,193],"3626":[418,843,209,193],"3627":[627,843,209,193],"3628":[836,843,209,193],"3629":[1045,843,209,193],"3630":[0,1037,209,217],"3631":[209,1037,209,217],"3632":[418,1037,209,217],"3633":[627,1037,209,217],"3634":[836,1037,209,217],"3635":[1045,1037,209,217]};
function dateCue(index){
 const group=[
  [[64,61,63,65,62],['14','15','16','17','18'],'Ngày',2],
  [[120,78,80],['07–13','14–20','21–27'],'Tuần',1],
  [[114,116,118],['04','05','06'],'Tháng',1],
  [[110,108,112],['2025','2026','2027'],'Năm',1]
 ].find(([list])=>list.includes(index));
 if(!group)return '';
 const [list,labels,unit,now]=group;
 return '<span class="leeDate"><b>'+unit+'</b><span class="date-strip">'+labels.map((v,j)=>'<span class="'+(list[j]===index?'date-target':'')+'">'+v+'</span>').join('')+'</span><small>Mốc hiện tại · '+labels[now]+'</small></span>';
}
// Match both languages to avoid applying a photo to a different sense of the same word.
const photoForWord = {
  "대학생|sinh viên": 1,
  "신입생|tân sinh viên": 1,
  "대학교|trường đại học": 2,
  "학교|trường học": 2,
  "비빔밥|cơm trộn": 3,
  "맛있다|ngon": 3,
  "식당|nhà ăn, nhà hàng": 3,
  "날짜|ngày tháng": 4,
  "아침|sáng": 5,
  "등산하다|leo núi": 6,
  "등산|leo núi": 6,
  "산|núi": 6,
  "시장|chợ": 7,
  "과일|hoa quả": 7,
  "포도|quả nho": 7,
  "귤|quả quýt": 7,
  "김치|kim chi": 8,
  "반찬|món ăn phụ": 8,
  "음식|thức ăn": 8,
  "아파트|nhà chung cư": 9,
  "거실|phòng khách": 9,
  "집|nhà": 9,
  "우산|ô, dù che mưa": 11,
  "우산|ô, dù": 11,
  "비|mưa": 11,
  "전화|điện thoại": 12,
  "생일|sinh nhật": 13,
  "케이크|bánh kem": 13,
  "그림|bức tranh": 14,
  "버스|xe buýt": 15,
  "친구|bạn, bạn bè": 16,
  "약속|cuộc hẹn": 17,
  "약속|cuộc hẹn, sự hứa hẹn": 17,
  "옷|quần áo": 18,
  "쇼핑하다|mua sắm": 18,
  "의사|bác sĩ": 19,
  "병원|bệnh viện": 19,
  "진료|khám bệnh": 19,
  "편지|thư": 20,
  "지하철|tàu điện ngầm": 21,
  "지하철|tàu điện": 21,
  "지하철역|ga tàu điện ngầm": 21,
  "전화하다|gọi điện": 22,
  "영화|phim": 23,
  "공원|công viên": 24,
  "안경|kính": 25,
  "여행|du lịch": 26,
  "여행하다|du lịch": 26,
  "바다|biển": 26,
  "도서관|thư viện": 27,
  "한국|hàn quốc": 28,
  "도시|thành phố, đô thị": 28,
  "도시|đô thị": 28,
  "계획을 세우다|lập kế hoạch": 29,
  "기숙사|ký túc xá": 31,
  "방|phòng": 31,
  "아르바이트|việc làm thêm": 32,
  "환자|bệnh nhân": 33,
  "상담|tư vấn": 33,
  "택배|sự vận chuyển": 35,
  "택배|giao hàng": 35,
  "소포|bưu kiện": 35,
  "소포|bưu phẩm": 35,
  "우체국|bưu điện": 35,
  "교통사고|tai nạn giao thông": 36,
  "자동차|ô tô": 36,
  "교환|đổi hàng": 37,
  "환불|hoàn tiền": 37,
  "사진|ảnh": 39,
  "공부하다|học": 40,
  "가방|cặp sách": 41,
  "한옥|hanok nhà truyền thống hq": 42,
  "상사|cấp trên": 43,
  "뉴스|tin tức": 44,
  "발표자|người trình bày": 45,
  "호텔|khách sạn": 46,
  "고객|khách hàng": 46,
  "서비스|dịch vụ": 46,
  "회의|họp, hội nghị": 47,
  "회의|cuộc họp": 47,
  "팀워크|tinh thần đội nhóm": 47,
  "직장|nơi làm việc": 51,
  "회사원|nhân viên công ty": 51,
  "동료|đồng nghiệp": 51,
  "정신 건강|sức khỏe tinh thần": 53,
  "환경|môi trường": 54,
  "협력|hợp tác": 56,
  "소비|tiêu dùng": 57,
  "쇼핑몰|khu mua sắm": 57,
  "보고서|báo cáo": 59,
  "발표|thuyết trình": 60,
  "신문|báo": 62,
  "교통|giao thông": 64,
  "도로|đường, đại lộ": 64,
  "문화재|tài sản văn hoá": 65,
  "문화재|di sản văn hóa vật thể": 65,
  "인공지능|trí tuệ nhân tạo": 66,
  "기후|khí hậu": 67,
  "산책하다|đi dạo": 68,
  "산책하다|đi dạo, dạo bộ": 68,
  "통계|thống kê": 70,
  "협상|đàm phán": 71,
  "교수|giáo sư": 73,
  "연구자|nhà nghiên cứu": 82,
  "연구|nghiên cứu": 82,
  "언론|cơ quan truyền thông": 84,
  "언론|báo chí": 84,
  "책|sách": 85,
  "독서|việc đọc sách": 85,
  "읽다|đọc": 85,
  "문학|văn học": 85,
  "선생님|giáo viên": 86,
  "기술|công nghệ": 88,
  "최종 발표|phần thuyết trình cuối": 90
};
function visualCue(ko,vi,legacy=false){
 const k=ko+'|'+vi.toLowerCase();
 if(!legacy&&photoForWord[k])return '<img class="leeScene" src="'+lessonPhoto(photoForWord[k])+'" alt="" decoding="async">';
 const id=wordScenes[k];
 if(id!==undefined)return '<img class="leeScene" width="238" height="238" src="assets/word-scenes/'+id+'.webp" alt="" decoding="async">';
 const i=sceneIndex.get(k);
 if(i===undefined)return '';
 const date=dateCue(i===106?62:i===477?108:i);
 if(date)return date;
 const patch=[860,861,862,1097,1147,1194,1223,1550,1611,1735,651,652,-1,323,-2,648].indexOf(i);
 const page=patch>=0?108:Math.floor(i/36);
 const [x,y,w,h]=patch>=0?[patch%4*313.5,Math.floor(patch/4)*313.5,313.5,313.5]:sceneCrops[i]||[i%6*209,Math.floor(i%36/6)*209,209,209];
 const side=Math.min(w,h)-12;
 const left=x+(w-side)/2,top=y+(h-side)/2;
 return '<span class="leeScene leeWindow" aria-hidden="true"><img data-crop="'+[left,top,side,side].map(Math.round).join(',')+'" alt="" decoding="async" src="assets/word-scenes/set-'+page+'.webp" style="width:'+125400/side+'%;left:'+(-100*left/side)+'%;top:'+(-100*top/side)+'%"></span>';
}
// Sơ cấp 1, 기본 어휘. Each entry consumes one matching original card.
const topicBook = {
 "1.1": [
  ["나라","Quốc gia",["한국","베트남","말레이시아","일본","미국","중국","태국","호주","몽골","인도네시아","필리핀","인도","영국","독일","프랑스","러시아"]],
  ["직업","Nghề nghiệp",["학생","회사원","은행원","선생님","의사","공무원","관광 가이드","주부","약사","운전기사"]],
  ["인사말","Lời chào",["안녕하세요","안녕하십니까?","안녕히 가세요.","안녕히 계세요.","처음 뵙겠습니다.","반갑습니다"]]
 ],
 "1.2": [
  ["장소 (1)","Nơi chốn (1)",["학교","도서관","식당","호텔","극장 =영화관","우체국","병원","은행","백화점","약국","가게","사무실"]],
  ["학교 시설","Trang thiết bị trường học",["강의실","교실","화장실","휴게실","랩실","동아리방","체육관","운동장","강당","학생 식당","세미나실","서점","랩실 = 어학실"]],
  ["교실 물건","Đồ vật trong phòng học",["책상","의자","칠판","문","창문","시계","가방","컴퓨터","책","공책","사전","지우개","지도","펜","필통"]]
 ],
 "1.3": [
  ["동사 (1)","Động từ (1)",["가다","오다","자다","먹다","마시다","이야기하다","읽다","듣다","보다","일하다","공부하다","운동하다","쉬다","만나다","사다","좋아하다"]],
  ["형용사 (1)","Tính từ (1)",["크다","작다","많다","적다","좋다","나쁘다","재미있다","재미없다"]],
  ["일상생활 관련 어휘","Từ thường dùng hằng ngày",["차","커피","빵","우유","영화","음악","신문","친구"]],
  ["의문대명사","Đại từ để hỏi",["무엇 + V","어디","누구","언제"]]
 ],
 "1.4": [
  ["요일","Thứ",["월요일","화요일","수요일","목요일","금요일","토요일","일요일"]],
  ["날짜 관련 어휘","Ngày tháng",["년","월","일","시","1월","2월","3월","4월","5월","6월","7월","8월","9월","10월","11월","12월","그저께","어제","오늘","내일","모레","지난해=작년","올해 =금년","다음 해 =내년","지난달","이번 달","다음 달","지난주","이번 주","다음 주","평일 =주중","주말"]]
 ],
 "1.5": [
  ["시간","Thời gian",["오전","오후","낮","밤","아침","점심","저녁","새벽","시","분","초"]],
  ["일상 표현 동사","Động từ chỉ sinh hoạt hằng ngày",["일어나다","이를 닦다","세수하다","읽다","보다","다니다","배우다","숙제하다","청소하다","목욕하다","출근하다","퇴근하다","시작하다","끝나다","자다"]]
 ],
 "1.6": [
  ["의문관형사","Từ để hỏi",["무슨","어떤","어느"]],
  ["주말 활동","Hoạt động cuối tuần",["등산하다","영화를 보다","운동하다","여행하다","쇼핑하다","수영하다","쉬다","외식하다","친구를 만나다","산책하다","소풍가다","책을 읽다"]]
 ],
 "1.7": [
  ["단위명사 (1)","Danh từ đơn vị (1)",["개","명","마리","잔","대","병","켤레","권","장"]],
  ["물건 사기 관련 어휘","Từ vựng mua sắm",["과일","채소= 야채","음료수","옷","바지","치마","구두","모자"]],
  ["물건 사기 관련 표현","Biểu hiện khi mua sắm",["손님","주인","어서 오세요","뭘 찾으세요?","(...) 이/가 어때요?","이거 얼마예요?","비싸다","깎아 주세요","싸게 해 주세요","다음에 또 오세요"]]
 ],
 "1.8": [
  ["한국 음식","Thức ăn Hàn Quốc",["밥","국수","김치","불고기","된장찌개","비빔밥","냉면","떡","라면","삼겹살","김치찌개","갈비탕","삼계탕","볶음밥","갈비","국"]],
  ["맛 (1)","Mùi vị (1)",["맛있다","맛없다"]],
  ["맛 (2)","Mùi vị (2)",["달다","쓰다","짜다","시다","맵다","싱겁다"]],
  ["식당 관련 어휘","Từ vựng ở quán ăn",["숟가락","젓가락","메뉴","컵","테이블","종업원","손님","흡연석","금연석","영수증","주문하다","계산하다","계산서"]]
 ],
 "1.9": [
  ["위치와 방향","Vị trí và phương hướng",["위","아래 / 밑","안=속","밖=바깥","옆","사이","가운데","앞","뒤","왼쪽 =좌","오른쪽 =우","양쪽","건너편","맞은편","똑바로","쭉","동","서","남","북"]],
  ["집","Nhà cửa",["주택","아파트","안방","공부방","거실","부엌","화장실","현관","베란다","오피스텔","세탁실","침실"]],
  ["가구","Đồ gia dụng",["침대","책장","옷장","소파","탁자","식탁","화장대","신발장"]],
  ["장소 (2)","Nơi chốn (2)",["경찰서","세탁소","박물관","슈퍼마켓","지하철역","버스 정류장","빵집","꽃집","미용실"]]
 ],
 "1.10": [
  ["가족","Gia đình",["할아버지","할머니","외할아버지","외할머니","아버지","어머니","오빠","언니","나= 저","남동생","누나","형","여동생"]],
  ["직업 (2)","Nghề nghiệp (2)",["교수","연구원","군인","사업가","변호사","경찰관","통역사","농부"]],
  ["직업 관련 어휘","Từ vựng về nghề nghiệp",["사업을 하다","장사를 하다","출장을 가다"]]
 ],
 "1.11": [
  ["계절","Mùa",["봄","여름","가을","겨울"]],
  ["날씨","Thời tiết",["따뜻하다","덥다","쌀쌀하다","춥다","비가 오다/내리다","비가 그치다","눈이 오다/ 내리다","눈이 그치다","맑다","흐리다","바람이 불다","구름이 끼다"]],
  ["날씨 관련 어휘","Từ vựng về thời tiết",["해=태양","비","눈","구름"]],
  ["기온","Nhiệt độ không khí",["기온","영상","영하","도"]]
 ],
 "1.12": [
  ["전화 관련 어휘","Từ vựng về điện thoại",["전화","집 전화","공중","공중전화","휴대","휴대전화","전화번호","전화요금","연락처","전화카드","국내전화","국제전화","수신자 부담","인터넷 전화","국가 번호","지역 번호"]],
  ["전화 관련 표현","Biểu hiện liên quan đến điện thoại",["전화를 걸다/ 하다","전화가 오다","전화를 받다","전화를 바꾸다","전화를 끊다","통화 중이다","문자메시지를 보내다","문자메시지를 받다","답장을 보내다","답장을 받다"]],
  ["전화 통화","Gọi điện thoại",["여보세요?","그런데요?","거기 (...) 지요?","실례지만 누구세요?","(...) 계세요?","지금 없는데요","바꿔 주세요.","잠깐 외출하셨는데요","메모 좀 전해 주세요.","말씀 좀 전해 주세요.","메모 전해 드리겠습니다.","말씀 전해 드리겠습니다","다시 전화하겠습니다","누구라고 전해 드릴까요?","전화 잘못 거셨습니다"]]
 ],
 "1.13": [
  ["생일 관련 어휘","Từ vựng về sinh nhật",["생일","케이크","축하 노래","잔치","카드","초대","나이","살","생신","연세","세"]],
  ["선물 관련 어휘","Từ vựng về quà tặng",["지갑","화장품","손수건","넥타이","귀걸이","목걸이","반지","꽃다발","선물을 주다","선물을 드리다","선물을 받다","선물을 고르다"]]
 ],
 "1.14": [
  ["운동","Môn thể thao",["축구하다","농구","배구","야구","탁구","배드민턴","테니스","태권도","골프","스키","요가","마라톤","스케이트","볼링","조깅","수영"]],
  ["취미","Sở thích",["책 읽기","독서","사진 찍기","그림 그리기","음악 감상(하기)","여행(하기)","운동(하기)","영화 보기","우표 수집","우표 모으기","컴퓨터 게임(하기)"]],
  ["빈도","Tần suất",["항상","언제나","자주","가끔","거의 안~","전혀"]],
  ["능력 관련 표현","Biểu hiện khả năng",["잘하다","못하다","보통이다","조금 하다"]]
 ],
 "1.15": [
  ["교통수단 (1)","Phương tiện giao thông (1)",["버스","기차","택시","지하철","오토바이","자동차","배","비행기","자전거","전차","세옴","시클로"]],
  ["의문부사","Phó từ nghi vấn",["어떻게","얼마나","언제","왜"]],
  ["택시","Taxi",["모범택시","개인택시","요금"]],
  ["버스","Xe buýt",["버스 정류장","버스 정거장","고속버스","시내버스","버스 터미널","교통 카드","마을버스"]],
  ["지하철","Tàu điện ngầm",["매표소","지하철역","지하철 노선도"]],
  ["기타","Giao thông khác",["기차역","공항","주차장","주유소","횡단보도","육교","지하도","신호등","고속도로","도로","타다","내리다","갈아타다","길이 막히다","시간이 걸리다","교통사고가 나다"]]
 ]
};
const supplements={"1.2":[["컴퓨터","máy tính","교실에 컴퓨터가 있어요."]],"1.3":[["어디","ở đâu","어디에 가요?"]],"1.4":[["1월","tháng 1","일월"],["2월","tháng 2","이월"],["3월","tháng 3","삼월"],["4월","tháng 4","사월"],["5월","tháng 5","오월"],["6월","tháng 6","유월"],["7월","tháng 7","칠월"],["8월","tháng 8","팔월"],["9월","tháng 9","구월"],["10월","tháng 10","시월"],["11월","tháng 11","십일월"],["12월","tháng 12","십이월"],["그저께","hôm kia","그저께 친구를 만났어요."]],"1.5":[["숙제하다","làm bài tập về nhà","저녁에 숙제해요."]],"1.7":[["개","cái, quả","사과 세 개"],["명","người","학생 두 명"],["마리","con","고양이 한 마리"],["잔","ly, chén","커피 두 잔"],["대","chiếc (xe, máy)","자동차 한 대"],["병","chai","물 세 병"],["켤레","đôi","신발 한 켤레"],["권","quyển","책 두 권"],["장","tờ, tấm","사진 세 장"]],"1.8":[["밥","cơm","밥 한 공기 주세요."]],"1.12":[["연락처","thông tin liên lạc","연락처를 알려 주세요."],["바꿔 주세요.","Làm ơn chuyển máy giúp tôi.","선생님 좀 바꿔 주세요."]],"1.15":[["언제","khi nào","언제 출발해요?"],["왜","tại sao","왜 늦었어요?"],["타다","lên, đi (phương tiện)","버스를 타요."]]};
function topicDeck(d){
 const id=d.cap+'.'+d.bai;
 const original=d.vocab.filter(([ko,vi])=>ko&&vi);
 const source=original.concat(supplements[id]||[]);
 const raw=source.map(([ko,vi,example],index)=>({index,ko,pair:correctedCards[ko+'|'+vi.toLowerCase()]||[ko,vi],example}));
 const unused=new Set(raw), groups=[];
 const add=(ko,vi,items)=>{
   if(!items.length)return;
   groups.push({ko,vi,items});
 };
 for(const [ko,vi,words] of topicBook[id]||[]){
   const items=[];
   for(const word of words){
     const found=raw.find(x=>unused.has(x)&&x.ko===word);
     if(found){unused.delete(found);items.push(found)}
   }
   add(ko,vi,items);
 }
 add('새 단어','Từ mới',[...unused]);
 return groups;
}
const landmarks=new Map('한국 베트남 말레이시아 일본 미국 중국 태국 호주 몽골 인도네시아 필리핀 인도 영국 독일 프랑스 러시아 이탈리아 약사 운전기사 관광_가이드'.split(' ').map((ko,i)=>[ko.replace('_',' '),i+1]));
const countryCodes='kr vn my jp us cn th au mn id ph in gb de fr ru it'.split(' ');
let sceneWorker,sceneRequest=0;
function frameScene(img){
 const front=img.closest('.studyFront'),base=img.closest('.leeScene');
 const plate=document.createElement('span'),glow=document.createElement('span'),frame=document.createElement('span');
 plate.className='scenePlate';plate.setAttribute('aria-hidden','true');
 glow.className='sceneGlow';frame.className='sceneOriginal';
 base.before(plate);plate.append(glow,frame);frame.append(base);
 const word=front.querySelector('strong');
 word.classList.toggle('longWord',word.textContent.length>7);
 const crop=img.dataset.crop?.split(',').map(Number);
 const sync=()=>{
   const w=crop?.[2]||img.naturalWidth,h=crop?.[3]||img.naturalHeight;
   if(!w||!h)return;
   front.style.setProperty('--photo-aspect',String(w/h));
   frame.style.setProperty('--ratio',String(w/h));
   frame.style.setProperty('--limit',Math.round(w*2.15)+'px');
   glow.style.backgroundImage='url("'+img.src+'")';
   if(crop){
     glow.style.backgroundSize=(100*img.naturalWidth/w)+'% '+(100*img.naturalHeight/h)+'%';
     glow.style.backgroundPosition=(100*crop[0]/(img.naturalWidth-w))+'% '+(100*crop[1]/(img.naturalHeight-h))+'%';
   }
 };
 if(img.complete)sync();else img.addEventListener('load',sync,{once:true});
 prepareScene(img);
}
async function prepareScene(img){
 const id=++sceneRequest;
 try{
   await img.decode();
   if(!img.isConnected||id!==sceneRequest||!window.Worker||!window.OffscreenCanvas||!window.createImageBitmap)return;
   const face=img.closest('.sceneOriginal');
   const [x,y,w,h]=img.dataset.crop?img.dataset.crop.split(',').map(Number):[0,0,img.naturalWidth,img.naturalHeight];
   const scale=Math.min(4,1920/Math.max(w,h),Math.max(1.2,face.clientWidth/w*Math.min(2,window.devicePixelRatio||1)));
   if(scale<=1.03)return;
   const image=await createImageBitmap(img,x,y,w,h);
   if(!img.isConnected||id!==sceneRequest){image.close();return}
   sceneWorker??=new Worker(new URL('./assets/studio/card-resample.js?v=1',import.meta.url));
   sceneWorker.onmessage=({data})=>{
     if(data.id!==id||id!==sceneRequest||!img.isConnected)return;
     const canvas=document.createElement('canvas');
     canvas.className='leeScene renderedScene';
     canvas.setAttribute('aria-hidden','true');
     canvas.width=data.out.width;canvas.height=data.out.height;
     const ctx=canvas.getContext('2d');
     if(!ctx)return;
     ctx.putImageData(data.out,0,0);
     const base=img.closest('.leeScene');
     base.after(canvas);
     base.style.setProperty('visibility','hidden','important');
   };
   sceneWorker.postMessage({image,width:Math.round(w*scale),height:Math.round(h*scale),id},[image]);
 }catch{/* Native image remains visible on unsupported devices. */}
}
const framePhotos={
  "보기|mẫu, ví dụ": 1,
  "사람|người": 2,
  "~씨|kính ngữ tên riêng": 3,
  "네=예|vâng": 4,
  "아니요|không": 5,
  "은행|ngân hàng": 6,
  "이|này": 7,
  "그|đó": 8,
  "저|kia": 9,
  "이름|tên": 10,
  "성함|quý danh": 11,
  "이메일|thư điện tử, email": 12,
  "나=저|tôi": 13,
  "학생|học sinh": 14,
  "제|của tôi": 15,
  "주소|địa chỉ": 16,
  "주부|nội trợ": 17,
  "직업|nghề nghiệp": 18,
  "학과|bộ môn": 19,
  "공무원|công chức": 20,
  "학번|mã số sinh viên": 21,
  "학생증|thẻ sinh viên": 22,
  "영문과|khoa ngữ văn anh": 23,
  "영어|tiếng anh": 24,
  "은행원|nhân viên ngân hàng": 25,
  "한국어=한국말|tiếng hàn": 26,
  "한국어과|khoa hàn ngữ": 27,
  "안녕하세요|xin chào": 28,
  "안녕하십니까?|xin chào (trịnh trọng)?": 29,
  "안녕히 가세요.|đi bình an nhé": 30,
  "안녕히 계세요.|ở lại mạnh khoẻ nhé": 31,
  "처음 뵙겠습니다.|rất hân hạnh gặp lần đầu": 32,
  "반갑습니다|rất vui được gặp.": 33,
  "국어국문학과|khoa ngữ văn": 34,
  "국적|quốc tịch": 35,
  "선생님|giáo viên": 36
};
function cardPicture(ko,vi){
 const photo=framePhotos[ko+'|'+vi.toLowerCase()];
 if(photo)return '<img class="leeScene" src="assets/studio/portraits/'+photo+'.webp" decoding="async" alt="">';
 const num=landmarks.get(ko);
 if(!num||!Object.hasOwn(wordScenes,ko+'|'+vi.toLowerCase())&&ko!=='이탈리아')return visualCue(ko,vi);
 const iso=countryCodes[num-1];
 const flag=iso?'<img class="leeFlag" alt="" aria-hidden="true" width="104" height="78" src="assets/studio/flags/'+iso+'.svg">':'';
 return '<img class="leeScene" src="assets/studio/places/place-'+num+'.webp" alt="" decoding="async">'+flag;
}
function milestones(d){
 const blocks=[];
 let start=0;
 for(const topic of topicDeck(d)){
   for(let j=0;j<topic.items.length;j+=10){
     const items=topic.items.slice(j,j+10);
     blocks.push({start,items,vi:topic.vi==='Từ mới'?d.title:topic.vi,ko:topic.ko,number:blocks.length+1});
     start+=items.length;
   }
 }
 return blocks;
}
async function renderVocab(d){
 const box=$('lessonVocab'), hint=$('lessonVocabHint');
 const groups=milestones(d), ordered=groups.flatMap(g=>g.items);
 const cards=ordered.map(x=>x.pair),n=cards.length;
 $('lessonVocabHeading').textContent='Bài '+d.bai+' · '+d.title;
 if(!n){hint.textContent='Chưa có từ vựng.';return}
 const id=d.cap+'.'+d.bai;
 const {deckOwner,deckState}=await import('./assets/studio/deck-state.js?v=sync1');
 const owner=await deckOwner(box);
 const state=deckState(owner,id,cards);
 const {known,cursor:resume}=state;
 const learned=j=>known.has(ordered[j].index);
 const count=g=>g.items.filter(x=>known.has(x.index)).length;
 const section=j=>groups.find(g=>j>=g.start&&j<g.start+g.items.length);
 const firstOpen=g=>g.start+Math.max(0,g.items.findIndex(x=>!known.has(x.index)));
 let i=ordered.findIndex(x=>x.index===resume),flipped=state.flipped;
 if(i<0)i=Math.max(0,ordered.findIndex(x=>!known.has(x.index)));
 function menu(){
   const active=section(i);
   return '<nav class="leeStops" aria-label="Mốc từ vựng">'+groups.map(g=>{
     const num=count(g),size=g.items.length;
     return `<button type="button" data-act="topic" data-start="${g.start}" data-size="${size}" ${g===active?'aria-current="step"':''} title="${esc(g.vi)}"><b>Mốc ${g.number}</b><small>${num===size?'✓ ':''}${num}/${size}</small></button>`;
   }).join('')+'</nav><div class="leeMilestone"><b>'+esc(active.vi)+'</b><span>Từ '+(active.start+1)+'–'+(active.start+active.items.length)+'</span></div>';
 }
 let review=null;
 function reviewBatch(topic,previous=null){
   const group=topic.items.map(x=>x.pair);
   const shuffle=list=>{for(let j=list.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[list[j],list[k]]=[list[k],list[j]]}return list};
   const total=group.length;
   const restored=previous?.topic===topic.number && Array.isArray(previous.queue)
      && previous.queue.length>0 && new Set(previous.queue).size===previous.queue.length
      && previous.queue.every(j=>Number.isInteger(j)&&j>=0&&j<total);
   const queue=restored ? previous.queue.map(j=>group[j]) : shuffle([...group]);
   let tries=restored && Number.isSafeInteger(previous.tries) ? previous.tries : 0;
   function saveReview(){
     state.remember(ordered[i].index,false,{topic:topic.number,queue:queue.map(x=>group.indexOf(x)),tries});
   }
   function ask(){
     if(!queue.length){
       state.remember(ordered[i].index,false);
       window.MRLeeMotion?.complete();
       const next=groups.slice(topic.number).concat(groups.slice(0,topic.number-1)).find(g=>count(g)<g.items.length);
       box.innerHTML=`<div class="leeDeck leeRecap" data-no-tts>${menu()}<h4>✓ Hoàn thành mốc ${topic.number}</h4><p>Đã ôn ${total} từ trong ${tries} lượt. ${next?'':'Đã thuộc toàn bộ từ vựng của bài.'}</p><button data-act="topic" data-start="${topic.start}">Ôn lại mốc này</button> ${next?'<button class="leeNext" data-act="topic" data-start="'+next.start+'">Học mốc '+next.number+' →</button>':''}</div>`;
       review=null;
       box.querySelector('.leeRecap > button').focus({preventScroll:true});
       return;
     }
     saveReview();
     const [word,answer]=queue[0];
     const others=[...new Set(group.map(x=>x[1]).filter(v=>v!==answer))];
     const options=shuffle([answer,...shuffle(others).slice(0,3)]);
     box.innerHTML='<div class="leeDeck" data-no-tts><h4>Mốc '+topic.number+' · Ôn nhanh '+(total-queue.length+1)+' / '+total+'</h4><p>Chọn nghĩa đúng của <strong lang="ko">'+esc(word)+'</strong></p>'+options.map((v,k)=>'<button type="button" data-choice="'+k+'" style="display:block;width:100%;margin-bottom:8px;white-space:normal">'+esc(v)+'</button>').join('')+'<p role="status"></p></div>';
     box.querySelector('[data-choice]').focus({preventScroll:true});
     review=b=>{
       tries++;
       window.MRLeeMotion?.answer(options[Number(b.dataset.choice)]===answer);
       if(options[Number(b.dataset.choice)]!==answer){saveReview();b.disabled=true;box.querySelector('[role=status]').textContent='Chưa đúng. Hãy chọn lại nhé.';return}
       queue.shift();ask();
     };
   }
   ask();
 }
 function draw(){
 const [ko,vi]=cards[i], current=section(i), size=current.items.length;
 const done=count(current),last=i===current.start+size-1;
 state.remember(ordered[i].index,flipped);
 hint.textContent='Lật thẻ để xem nghĩa. Chọn “Đã thuộc” để mở từ tiếp theo.'+(state.saved?'':' Không thể lưu tiến độ trên thiết bị này.');
 box.innerHTML=`<div class="leeDeck" data-turn="true" data-no-tts data-no-audio-plus>${menu()}<div class="leeRow"><span>Thẻ ${i-current.start+1} / ${size}</span><span>${done===size?'✓ Đã thuộc mốc':done+' từ đã thuộc'}</span></div>
 <progress value="${done}" max="${size}" aria-label="Số từ đã thuộc trong mốc"></progress>
 <button class="leeFace" type="button" data-act="flip" aria-pressed="${flipped}">
 <span class="studyTurn">
 <span class="studySide studyFront" aria-hidden="${flipped}">
 ${ordered[i].example?'<span class="leeCounter" lang="ko">'+esc(ordered[i].example)+'</span>':cardPicture(ko,vi)}
 <strong class="mr-sc-vocab-word" lang="ko">${esc(ko)}</strong>
 <small>Chạm để xem nghĩa</small></span>
 <span class="studySide studyBack" aria-hidden="${!flipped}">
 <small lang="ko">${esc(ko)}</small>
 <strong>${esc(vi)}</strong>
 <small>Lật lại để ôn từ</small></span>
 </span></button>
 <div class="leeRow"><button data-act="prev" ${i===current.start?'disabled':''}>← Ôn lại</button>
 <button data-act="listen">🔊 Nghe 0,85×</button>
 <button class="leeNext" data-act="next" ${!learned(i)&&!flipped?'disabled':''}>${learned(i)?(last?'Ôn mốc này':'Tiếp →'):(last?'Đã thuộc ✓':'Đã thuộc →')}</button></div>
 <div role="status">${!learned(i)&&!flipped?'🔒 Lật thẻ trước khi xác nhận đã thuộc.':count(section(i))===section(i).items.length?'Đã thuộc hết từ của mốc này.':''}</div></div>`;
 const active=box.querySelector('[aria-current="step"]');
 if(active)active.parentElement.scrollLeft=active.offsetLeft-(active.parentElement.clientWidth-active.offsetWidth)/2;
 const scene=box.querySelector('.leeScene img, img.leeScene');
 if(scene)frameScene(scene);
 }
 box.addEventListener('error',e=>{
   const pic=e.target.closest?.('.leeScene');
   if(!pic)return;
   if(e.target.src.includes('/portraits/')||e.target.src.includes('/places/')||e.target.src.includes('/covers/')){
     const fallback=visualCue(...cards[i],true);
     if(fallback){(pic.closest('.scenePlate')||pic).outerHTML=fallback;const img=box.querySelector('.leeScene img, img.leeScene');if(img)frameScene(img);return}
   }
   (pic.closest(".scenePlate")||pic).remove();
 },true);
 box.onclick=e=>{
 if(owner && !owner.valid())return;
 if(review){const choice=e.target.closest('[data-choice]');if(choice&&!choice.disabled)review(choice);return}
 const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
 const a=b.dataset.act;
 if(a==='listen'){
 const status=box.querySelector('[role=status]');
 window.LeeListen.say(cards[i][0],status);return;
 }
 window.LeeListen.cancel();
 if(a==='flip'){
 flipped=!flipped;
 state.remember(ordered[i].index,flipped);
 b.setAttribute('aria-pressed',String(flipped));
 b.querySelector('.studyFront').setAttribute('aria-hidden',String(flipped));
 b.querySelector('.studyBack').setAttribute('aria-hidden',String(!flipped));
 box.querySelector('.leeNext').disabled=!learned(i)&&!flipped;
 box.querySelector('[role=status]').textContent=flipped?'':count(section(i))===section(i).items.length?'Đã thuộc hết từ của mốc này.':!learned(i)?'Lật thẻ trước khi xác nhận đã thuộc.':'';
 return;
 }
 const current=section(i);
 if(a==='topic'){
   const target=groups.find(g=>g.start===Number(b.dataset.start));
   if(!target)return;
   i=firstOpen(target);
 }else if(a==='prev'){
   if(i<=current.start)return;
   i--;
 }else if(a==='next'){
   if(flipped)window.dispatchEvent(new CustomEvent('mrlee-quest',{detail:{type:'vocab',key:id,index:ordered[i].index}}));if(!learned(i)){
     if(!flipped)return;
     state.mark(ordered[i].index);
     if(count(current)===current.items.length){flipped=false;reviewBatch(current);return}
     i=firstOpen(current);
   }else if(i<current.start+current.items.length-1)i++;
   else if(count(current)===current.items.length){flipped=false;reviewBatch(current);return}
   else i=firstOpen(current);
 }else return;
 flipped=false;
 draw();box.querySelector('.leeFace').focus({preventScroll:true});
 };
 if(state.review && count(section(i))===section(i).items.length)reviewBatch(section(i),state.review);
 else draw();
 if(owner){
   const label=document.createElement('small');
   label.dataset.deckSync='';
   hint.after(label);
   function syncStatus(value){
     label.textContent=value==='local'?(state.saved?'Đã lưu trên máy · Chờ đồng bộ':'Chưa thể lưu tiến độ'):
       value==='synced'?'Đã đồng bộ từ đã thuộc':'Đang đồng bộ từ đã thuộc…';
   }
   function refreshMarks(){
     if(review||!box.querySelector('.leeFace'))return;
     const focused=document.activeElement?.dataset?.act;
     draw();
     if(['next','prev','flip','listen'].includes(focused))
       box.querySelector('[data-act="'+focused+'"]')?.focus({preventScroll:true});
   }
   import('./assets/studio/deck-sync.js').then(m=>m.connectDeck(owner,id,state,refreshMarks,syncStatus))
     .catch(()=>syncStatus('local'));
 }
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
    recorder.onstop=()=>{if(parts.some(b=>b.size>1000))window.dispatchEvent(new CustomEvent('mrlee-quest',{detail:{type:'speak',key:cap+'.'+bai,index:Number(btn.dataset.record)}}));stream.getTracks().forEach(t=>t.stop());if(activeAudio)URL.revokeObjectURL(activeAudio);activeAudio=URL.createObjectURL(new Blob(parts,{type:recorder.mimeType||'audio/webm'}));play.src=activeAudio;play.hidden=false;};
    recorder.start();window.MRLeeMotion?.record(btn,recorder);btn.textContent='⏹ Dừng ghi âm';
  }catch(err){alert(`Không thể sử dụng micro: ${err?.message||'Vui lòng cấp quyền.'}`);}
}
function renderSpeaking(d,samples){
  // Lesson MP3 and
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
          <audio controls preload="none" class="mr-v5-audio-main"
            data-mrlee-pro-file="${i}" src="${window.LeeListen.safe(s.audio)?esc(s.audio):''}"
            aria-label="MP3 câu nghe ${i+1}"></audio>
          <span class="mr-v5-audio-error" data-mrlee-pro-error="${i}" role="status"></span>
        </div>
        <div class="mr-v5-actions">
          <button class="mr-new-btn mr-v5-record" data-record="${i}" type="button"
            aria-label="Ghi âm câu ${i+1}">🎙️ Ghi âm</button>
        </div>
        <audio data-audio="${i}" controls hidden class="mr-v5-recording"
          aria-label="Nghe lại bản ghi âm câu ${i+1}"></audio>
      </div>
    </article>`).join('')}</div>`;
  window.LeeListen.mount(host,'audio.mr-v5-audio-main');
  host.querySelectorAll('[data-mrlee-pro-file]').forEach(a=>{
    a.addEventListener('error',()=>{
      const status=host.querySelector(`[data-mrlee-pro-error="${a.dataset.mrleeProFile}"]`);
      if(status)status.textContent='MP3 chưa tải được. Hãy kiểm tra kết nối và phát lại.';
    });
  });

  host.addEventListener('ended',e=>{const a=e.target;if(a.matches('audio[data-mrlee-pro-file]')&&a.played.length&&a.played.end(0)-a.played.start(0)>=a.duration*.85)window.dispatchEvent(new CustomEvent('mrlee-quest',{detail:{type:'listen',key:cap+'.'+bai,index:Number(a.dataset.mrleeProFile)}}));},true);
  host.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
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
      window.MRLeeMotion?.complete(correct,qi);container.textContent='Đã hoàn thành!';answers.innerHTML='';heading.textContent='Hoàn thành 10/10 câu';feedback.className='mr-new-feedback';feedback.textContent=`Bạn đúng ${correct}/10 câu (${correct*10}%).`;
      next.disabled=false;next.textContent='Làm lại';next.onclick=()=>{qi=0;correct=0;run++;try{localStorage.setItem(`mrlee.v6.run.${d.cap}.${d.bai}`,String(run));}catch{}activeQuestions=buildQuestions(d,run);draw();};
      try{localStorage.setItem(key,String(Math.max(correct,Number(localStorage.getItem(key)||0))));}catch{}
      return;
    }
    answered=false;const q=activeQuestions[qi];heading.textContent=`Bài ${d.bai} · Câu ${qi+1}/10 · ${q.label} · Đúng ${correct}`;container.textContent=q.prompt;
    answers.replaceChildren();feedback.textContent='';feedback.className='';next.disabled=true;next.textContent='Câu tiếp theo →';next.onclick=()=>{qi++;draw();};
    const grade=value=>{if(answered||!String(value).trim())return;answered=true;const ok=normalize(value)===normalize(q.correct);window.MRLeeMotion?.answer(ok);if(ok)correct++;answers.querySelectorAll('button,input').forEach(el=>el.disabled=true);feedback.textContent=(ok?'✓ Đúng. ':'✗ Chưa chính xác. ')+`Đáp án: ${q.correct}. ${q.help}`;feedback.className=`mr-new-feedback${ok?'':' error'}`;next.disabled=false;};
    if(q.type==='choice')q.options.forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.className='mr-new-btn';b.textContent=`${String.fromCharCode(65+i)}. ${x}`;b.onclick=()=>grade(x);answers.append(b);});
    else{const inp=document.createElement('input');inp.className='mr-new-input';inp.lang='ko';inp.placeholder='Nhập từ tiếng Hàn';const b=document.createElement('button');b.type='button';b.className='mr-new-btn primary';b.textContent='Kiểm tra';b.onclick=()=>grade(inp.value);inp.onkeydown=e=>{if(e.key==='Enter')grade(inp.value);};answers.append(inp,b);}
  };draw();
}
async function renderWorkbook(d,units){
  const target=$('lessonWorkbook');
  if(!target)return;
  const practiceDB=await import(new URL('assets/studio/learner-store.js',document.baseURI).href).then(m=>m.currentStore());
  const profile=(()=>{try{return practiceDB.getItem('MRLEE.PRO.PROFILE')||'hocvien-001'}catch{return 'hocvien-001'}})();
  let progress={};try{progress=JSON.parse(practiceDB.getItem(`MRLEE.PRO.WORKBOOK.${profile}.${d.cap}.${d.bai}`)||'{}')}catch{}
  function paint(progress){
  target.innerHTML=units.map((ex,i)=>{
    const done=progress[ex.id];
    const url=`mrlee-bai-tap-pro.html?cap=${d.cap}&bai=${d.bai}&tap=${i+1}`;
    return `<a class="mr-new-btn" href="${url}" style="display:block;text-align:left;padding:12px;min-width:170px;max-width:100%;white-space:normal">${i+1}. ${esc(ex.title)}<br><small>${ex.questions.length} câu · ${done?`Điểm tốt nhất ${done.best}/6`:'Chưa làm'}</small></a>`;
  }).join('');
  }
  paint(progress);
  if(practiceDB.cloud){
    const key='MRLEE.PRO.WORKBOOK.'+profile+'.'+d.cap+'.'+d.bai;
    import('./assets/studio/practice-cloud.js').then(m=>m.watchWorkbook(practiceDB,key,units,paint,()=>{})).catch(()=>{});
  }
}

const room=document.body?.dataset?.room;
const pages=[['tu-vung','Từ vựng'],['ngu-phap','Ngữ pháp'],['nghe-noi','Nghe nói'],['workbook','Workbook']];
const lessonParts=['Từ vựng','Ngữ pháp','Nói','Nghe','Đọc','Viết','Workbook'];
function lessonSkills(nav){
 const selected=Number(p.get('skill'));
 const active=room==='tu-vung'?1:room==='ngu-phap'?2:room==='workbook'?7:
   room==='nghe-noi'?([3,4,5,6].includes(selected)?selected:3):
   ([2,3,4,5,6].includes(selected)?selected:0);
 const href=n=>{
   const slug=n===1?'tu-vung':n===2?'ngu-phap':n===7?'workbook':'nghe-noi';
   const full=!room&&n>=2&&n<=6;
   return (full?'hoc-theo-bai':'bai-'+slug)+'.html?cap='+cap+'&bai='+bai+((full||slug==='nghe-noi')?'&skill='+n:'');
 };
 nav.classList.add('lessonSkills');
 nav.replaceChildren();
 lessonParts.forEach((label,i)=>{
   const a=document.createElement('a');
   a.href=href(i+1);a.textContent=label;
   if(active===i+1)a.setAttribute('aria-current','page');
   nav.append(a);
 });
 // Keep site controls in the lesson flow, even when their modules arrive late.
 const tools=document.createElement('div');
 tools.className='skillTools';
 nav.append(tools);
 tools.append(nav.querySelector('a:last-of-type'));
 const dock=()=>{
   for(const item of document.querySelectorAll('body > lee-menu,body > #mrleeQuest')){
     if(!item.shadowRoot)continue;
     const css=document.createElement('style');
     css.textContent='#launch,button.float{position:static!important;margin:0!important;box-shadow:none!important;min-height:44px;width:100%;padding:6px!important;font-size:13px!important}';
     item.shadowRoot.append(css);
     tools.append(item);
   }
 };
 dock();
 const observer=new MutationObserver(dock);
 observer.observe(document.body,{childList:true});
 window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
 const book=$('openBook');
 if(book){
   book.textContent='Tra cứu giáo trình ↗';
   book.href='giao-trinh.html?cap='+cap+'&bai='+bai+'&skill='+(active===7?1:active);
   $('lessonContent').after(book);
 }
 if(active<2||active>6)return;
 const host=document.createElement('div');
 host.id='lessonStudy';
 host.dataset.skill=String(active);
 host.dataset.cap=String(cap);
 host.dataset.bai=String(bai);
 host.textContent='Đang tải phần '+lessonParts[active-1]+'…';
 nav.after(host);
 const old=$('lessonContent');
 if(room==='nghe-noi'){
   const extra=document.createElement('details');
   extra.className='skillExtra';
   extra.open=!p.has('skill');
   const summary=document.createElement('summary');
   summary.textContent='Luyện thêm · 10 câu nghe, ghi âm và đối chiếu';
   extra.append(summary);old.before(extra);extra.append(old);
 }
 if(room)document.title=lessonParts[active-1]+' · '+document.title.split(' · ').slice(1).join(' · ');
 const footer=document.createElement('nav');
 footer.className='skillSteps';
 footer.setAttribute('aria-label','Chuyển phần');
 for(const n of [active-1,active+1]){
   const a=document.createElement('a');
   a.href=href(n);a.textContent=n<active?'← '+lessonParts[n-1]:lessonParts[n-1]+' →';
   footer.append(a);
 }
 host.after(footer);
 if(active===2){
   const a=document.createElement('a');a.href='#lessonSectionGrammar';a.textContent='Các mẫu ngữ pháp ↓';
   footer.insertBefore(a,footer.lastChild);
 }
 import('./assets/textbook/book.js?v=lesson188').catch(()=>{
   host.textContent='Chưa tải được hoạt động. ';
   const retry=document.createElement('button');retry.textContent='Tải lại';retry.onclick=()=>location.reload();host.append(retry);
 });
}

function lessonPages(d,u){
 const link=slug=>'bai-'+slug+'.html?cap='+cap+'&bai='+bai;
 const nav=document.querySelector(room?'.roomNav':'.mr-lesson-jump');
 if(nav)nav.innerHTML=pages.map(([slug,label],index)=>`<a href="${link(slug)}" ${room===slug?'aria-current="page"':''}><small>0${index+1}</small> ${label}</a>`).join('');
 if(!room)return;
 $('lessonIntro').textContent='';
 $('lessonReturn').href='hoc-theo-bai.html?cap='+cap;
 $('fullLesson').href=`hoc-theo-bai.html?cap=${cap}&bai=${u.number}`;
 document.title=pages.find(([slug])=>slug===room)[1]+' · '+document.title;
 if(room==='tu-vung')renderVocab(d);
 if(room==='ngu-phap'){
   const requested=Number(p.get('mau'));
   const at=Number.isInteger(requested)&&requested>0&&requested<=d.grammar.length?requested-1:0;
   $('syntax').innerHTML=d.grammar.map((g,index)=>`<a href="${link(room)}&amp;mau=${index+1}" ${at===index?'aria-current="step"':''}>${index+1}. <span lang="ko">${esc(g.formula)}</span></a>`).join('');
   if(cap<=2)for(const a of $('syntax').querySelectorAll('a'))a.hash='lessonSectionGrammar';
   renderGrammar({...d,grammar:[d.grammar[at]]});
   $('lessonGrammar').querySelector('.mr-sc-summary')?.remove();
   const more=$('lessonGrammar').querySelector('.leeMore');
   if(more)more.open=true;
 }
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
  const requestedSample=Number(p.get('mau'));
  const sample=Number.isInteger(requestedSample)&&requestedSample>0&&requestedSample<=d.grammar.length?requestedSample:1;
  const detail=room==='ngu-phap'?'Mẫu '+sample+' · '+u.title:u.title;
  import('./learning-tracker.js').then(({recordEvent}) => recordEvent('lesson', `Cấp ${cap} · Bài ${bai}`, detail)).catch(error => console.warn('Lịch sử học:', error.code));
  lessonPages(d,u);
  if(cap<=2)lessonSkills(document.querySelector(room?'.roomNav':'.mr-lesson-jump'));
  if(room){
    if(room==='nghe-noi'){
      $('lessonOldLink').href=u.lessonUrl||'lo-trinh-1-6.html';
      renderSpeaking(d,samples);
    }
    if(room==='workbook')renderWorkbook(d,units);
    return;
  }
  $('lessonContent').classList.remove('mr-new-hidden');$('lessonCards').classList.add('mr-new-hidden');
  $('lessonTip').textContent=LEVEL_TIPS[cap];renderGrammar(d);renderVocab(d);renderSpeaking(d,samples);renderWorkbook(d,units);
  const mark=Math.ceil(bai/3);
  $('academicResources').innerHTML=(cap===1?'<a href="moc-kiem-tra.html?moc='+mark+'">Ôn mốc '+mark+' · Bài '+(mark*3-2)+'–'+mark*3+' →</a> · ':'')+'<a href="https://krdict.korean.go.kr/vie/mainAction?nation=vie" target="_blank" rel="noopener">Tra từ điển Hàn–Việt</a> · <a href="moc-kiem-tra.html#nguon">Nguồn học liệu</a>';
  $('lessonContentNote').textContent=cap<=2?'Từ vựng và ngữ pháp dựa trên văn bản giáo trình Mr Lee cung cấp; các mục đang tiếp tục được hiệu đính.':'Nội dung Trung–Cao cấp: từ trọng tâm theo chủ đề và từ mở rộng theo cấp; biên soạn độc lập theo khung 6 cấp. Ví dụ, sắc thái từ và bài tập cần giáo viên thẩm định trước khi sử dụng chính thức.';
  const earned=$('lessonEarned');if(earned)earned.textContent='Mỗi bộ Workbook hoàn thành đủ 6 câu được 1 điểm mỗi tuần.';
  $('lessonReturn').href=`hoc-theo-bai.html?cap=${cap}`;
  $('lessonOldLink').href=u.lessonUrl||'lo-trinh-1-6.html';
  const next=bai<15?{cap,bai:bai+1}:cap<6?{cap:cap+1,bai:1}:null;
  if(next){$('lessonNextLesson').href=`hoc-theo-bai.html?cap=${next.cap}&bai=${next.bai}`;}else{$('lessonNextLesson').textContent='Hoàn thành 6 cấp';$('lessonNextLesson').href='hoc-tieng-han.html';}
}
if(!room){
$('levelButtons').innerHTML=LEVELS.map(l=>`<a class="mr-new-btn ${l.level===cap?'primary':''}" href="hoc-theo-bai.html?cap=${l.level}">${esc(l.name)}</a>`).join('');
listLessons();}
if(bai)showLesson();else if(room)location.replace("hoc-theo-bai.html?cap="+cap);
// Xuất cho kiểm thử tự động về thứ tự bài và giới hạn dữ liệu.
export { milestones, cardPicture, topicDeck, lessonSentences, lessonVocabulary, buildQuestions, findData };
