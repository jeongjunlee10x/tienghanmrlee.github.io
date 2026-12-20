# Kiểm tra đầu vào tiếng Hàn

Học viên chọn **quyển vừa học xong**. Mỗi lượt bốc 3 trong 4 câu ở mỗi nhóm, trộn câu trong nhóm và trộn các phương án. Máy chủ giữ lại đáp án cho tới lúc nộp bài. Mã tổ hợp chứa khung, chỉ số câu loại ra ở từng nhóm và biến thể từng bài viết. Ràng buộc duy nhất trên cột form ngăn cấp lại nguyên đề, kể cả khi hai người bắt đầu cùng lúc. Một số câu có thể lặp giữa các đề. Khi hết tổ hợp, hệ thống báo giáo viên thay vì phát đề trùng.

| Khung | Tổng thời gian | Trọng tâm nghe và đọc | Viết |
|---|---:|---|---|
| Sơ cấp 1 | 40 phút | Đáp lời, địa điểm, thông tin, tiểu từ | Điền câu và viết 3–5 câu |
| Sơ cấp 2 | 50 phút | Yêu cầu, lý do, thông báo, mục đích | Điền câu và viết 5–7 câu |
| Trung cấp 1 | 80 phút | Hành động, ý chính, liên kết đoạn, số liệu | Dạng 51–54, chủ đề sinh hoạt |
| Trung cấp 2 | 90 phút | Suy luận, quan điểm, tiêu đề báo, vấn đề xã hội | Dạng 51–54, phân tích và nghị luận |

Đây là bài xếp lớp nội bộ. Phần viết sơ cấp bổ sung cho hai kỹ năng của TOPIK I. Không dùng tổng điểm này để cấp chứng chỉ hay tự động phân lớp. Câu hỏi tự soạn, âm thanh tiếng Hàn tổng hợp, số liệu viết dùng cho bài tập. Tham khảo [NIIED](https://www.niied.go.kr/web/niied/contents/niied_topik) và [hướng dẫn viết TOPIK II](https://exam.topik.go.kr/nasdata/webnas/raonkeditordata/uploadId/2024/02/20240227_175504804_07236.pdf).

## Giáo viên chấm bài

Mở Admin → Bài kiểm tra đầu vào → Bài kiểm tra 3 kỹ năng. Chọn khung hoặc lọc bài chờ chấm. Nhấn Chấm bài để xem bài gốc, điểm AI nếu có, nhập điểm viết từ 0 đến 100, lớp và nhận xét. Kết quả cũ 50 câu vẫn nằm ở bảng riêng bên dưới.

- Nghe và đọc chấm riêng theo tỉ lệ số câu đúng trên 9 và 12 câu. Điểm hiển thị được làm tròn tới số nguyên.
- Sơ cấp có 30 điểm điền câu và 70 điểm đoạn văn. Đoạn văn đánh giá hoàn thành đề 28, liên kết 14 và ngôn ngữ 28.
- Trung cấp có 10 điểm mỗi câu 51–52. Câu 53 viết 200–300 chữ, nội dung 7, bố cục 7, ngôn ngữ 16. Câu 54 viết 600–700 chữ, nội dung 12, bố cục 12, ngôn ngữ 26.
- Kiểm tra chữ viết tay, lỗi chính tả, độ dài và mức độ bám đề trước khi xác nhận điểm. Nếu ảnh mờ, yêu cầu học viên cung cấp bản rõ hơn. Không mặc định chấm 0 khi AI không nhận dạng được.

## Vận hành

- Đề mới dùng bảng mrlee_placement_v3 và Edge Function placement-v3. Hàm xác thực lượt bốc bằng Turnstile trên tên miền chính. Không dùng chế độ xem trước để thu bài thật. Mỗi lượt chỉ được nộp một lần. Bài hết giờ có thêm 5 phút để thử gửi lại.
- Ảnh và phần viết lưu cùng bài. Học viên có thể chọn chỉ gửi giáo viên. Khi có đồng ý riêng, hàm Pages /api/placement-grade lấy phần viết bằng phiếu dùng một lần để chấm qua Workers AI. Nếu dịch vụ không phản hồi, giáo viên vẫn nhận bài. Mã nguồn không tự xoá dữ liệu. Quản trị viên cần áp dụng quy trình lưu trữ và xử lý yêu cầu xóa của đơn vị.
- Đáp án và ảnh được lưu tạm trong tab đang thi để khôi phục khi tải lại nếu trình duyệt còn dung lượng. Không đóng tab khi chưa có thông báo đã lưu.
- Kiểm thử với Node 24 bằng `node tools/placement/check.mjs` và `node tools/placement/submit.mjs`. Bài kiểm thử gửi dùng dịch vụ giả lập. Muốn quay lại giao diện cũ, khôi phục trang HTML và admin.html của bản trước, giữ nguyên bảng dữ liệu.


## Nghe theo vai

Bộ âm thanh dùng hai giọng tổng hợp tiếng Hàn [Supertonic 3](https://huggingface.co/Supertone/supertonic-3), F3 và M5. Có 30 hội thoại và 18 đoạn một người nói. Bản thử phát nữ, nam, nữ. Trong lời thoại, 여자 là nữ và 남자 là nam. Giọng đọc của một vai giữ nguyên trong từng cuộc hội thoại. Không đọc nhãn vai thành tiếng.

Các câu về hành động tiếp theo, lý do và quan điểm chỉ rõ người cần nghe. Sau khi nộp, học viên có thể mở từng câu để nghe lại và so sánh với lời thoại. Giáo viên có thể nghe trong phần xem bài. Khi cập nhật ngân hàng câu hỏi, chạy `node tools/placement/check.mjs` để kiểm tra tất cả 256 tổ hợp phần nghe trước khi đảo thứ tự, bao gồm 64 tổ hợp mỗi trình độ.

### Tốc độ theo khung

Tham khảo nhịp đọc trong [TOPIK I kỳ 96](https://learning-korean.com/topik/96th-topik1-listening/) và [TOPIK II kỳ 96](https://learning-korean.com/topik/96th-topik2-listening/). Các mốc lấy mẫu lần lượt bắt đầu ở phút 05:40 và 20:50 của TOPIK I, phút 05:00 và 28:20 của TOPIK II. Đối chiếu số âm tiết mỗi giây trong từng lượt nói, cao độ trung vị và thời gian chuyển lượt. Đây là lựa chọn biên tập cho bài xếp lớp. Không sử dụng bản thu gốc trong đề.

Bản native-v2 ưu tiên ngữ điệu tự nhiên. Tốc độ được chọn ngay khi tạo giọng. Không kéo giãn thời gian hoặc đổi cao độ sau khi tổng hợp. Mỗi lượt giữ phần đuôi âm, sau đó thêm khoảng nghỉ theo bảng. Xuất MP3 mono 44,1 kHz, 96 kb/s một lần.

| Khung | Hệ số tốc độ khi tạo giọng | Nghỉ thêm giữa hai lượt (giây) |
| --- | ---: | ---: |
| Sơ cấp 1 | 0,69 hoặc 0,84 | 0,51 |
| Sơ cấp 2 | 0,76 hoặc 0,89 | 0,47 |
| Trung cấp 1 | 0,95 | 0,42 |
| Trung cấp 2 | 1,00 | 0,38 |

Bài thi đề nghị trình duyệt tải trước âm thanh của 9 câu được chọn. Khi thay tệp nghe phải đổi mã phiên bản ở cả trang thi, trang xem bài của giáo viên và nút thử âm thanh để tránh phát lại bản cũ từ bộ nhớ đệm.
