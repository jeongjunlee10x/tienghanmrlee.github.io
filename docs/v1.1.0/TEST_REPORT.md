# Kiểm thử trước PR

- node tools/check-site.mjs đạt 18/18. Sau node tools/build-cloudflare-pages.mjs, chạy node tools/check-cloudflare-pages-build.mjs và node tools/check-fast-study.mjs đều đạt.
- ffprobe đọc thời lượng 124/124. Chromium cục bộ bắt đầu phát 124 câu, thử tốc độ 0,8 và chuyển câu trong bài thi.
- Kiểm tra bố cục 12 trang × 12 độ rộng và nhấn 5 đích ở 320 và 1366 px. Đã kiểm tra ẩn/hiện thanh khi vào/thoát bài, bộ đếm riêng và kiểm tra cập nhật thủ công.
- Môi trường tách biệt giả lập xác thực, đề thi và sự kiện bộ đếm. Không sử dụng tài khoản học viên. Chưa kiểm tra tính điểm thật.

## Đợt web 03

- node tools/check-exam-resume.mjs kiểm tra cả 16 đợt qua hàm xử lý máy chủ và 16 đợt luyện tập, thứ tự câu và lựa chọn, chấm kết quả, từ chối sai tài khoản và quá hạn. Chỉ giả lập dịch vụ xác thực trong bộ nhớ tiến trình kiểm thử.
- Chromium 360 px, dịch vụ mô phỏng cục bộ. Đã chọn đáp án, tải lại, tiếp tục, thử nộp ngoại tuyến, kết nối lại, nhấn nộp hai lần, xem kết quả, kiểm tra xóa bản nháp, đổi tài khoản và bài hết hạn. Giả lập nộp lỗi khi hết giờ, không còn gửi mỗi giây.
- Bảo vệ gửi trùng trong cùng màn hình. Chưa chứng minh chống gửi trùng ở nhiều thiết bị. API này không phát thưởng ví.

## Đợt web 04

- node tools/check-deck-state.mjs kiểm tra hai tài khoản, khóa riêng theo bài, ghi từ phiên cũ, dữ liệu cũ, tab mới và bộ nhớ bị chặn.
- Chromium tách biệt với Firebase mô phỏng. Kiểm tra 90/90 trang từ vựng, mỗi trang lật thẻ đầu, kiểm tra CSS 1 giây, đánh dấu đã thuộc và tải lại để đối chiếu từ kế tiếp. Luân phiên 12 độ rộng. Không phải kiểm tra từng từ ở mọi độ rộng.
- Bài 1 cấp 1 ở 360 px. Tải lại mặt sau, chuyển A sang B rồi về A, đối chiếu khóa cũ, học xong mốc đầu, trả lời câu ôn và tải lại câu kế tiếp.
- 18/18 bộ kiểm tra tĩnh và kiểm tra Pages đạt. Chưa xác minh bằng danh tính thật hoặc học viên thật.

### Đợt 05 · Tiến độ luyện tập trên máy dùng chung

- Chromium với Firebase mô phỏng, cùng một trình duyệt, A → B → A. Trả lời WB10K và ghi điểm luyện TOPIK nội bộ ở A, kiểm tra B không có lịch sử đó và A đọc lại được. Không ghi điểm máy chủ.
- Đạt 25 kiểm tra Workbook, 10.000 câu thuộc 90 bài, nộp TOPIK I/II PBT và IBT, kiểm tra tĩnh 18/18 và kiểm tra gói Pages.
- Chạy node tools/check-learner-store.mjs để kiểm tra đổi UID, từ chối ghi từ phiên cũ, lưu tạm khi bị chặn và bảo toàn khóa cũ.
- Lịch sử chung cũ chưa rõ chủ sở hữu được giữ nguyên, không tự gán. Phân tách trong giao diện không mã hóa dữ liệu máy. Cần kiểm thử thêm trên thiết bị thật với tài khoản thử riêng và kiểm tra đồng bộ liên thiết bị.

### Đợt 06 · Phục hồi phòng luyện TOPIK

- Nền cdf8586, nhánh dự phòng backup/v110-cdf8586. Theo dõi Preview, Actions và production ở PR feature/v110-topik-restore.
- Chạy tools/browser-topik-submit.mjs trên Chromium. Đã kiểm tra TOPIK I và II, PBT và IBT, ghi nháp, tải lại, giữ giờ bắt đầu, giữ chữ Hàn, nộp một lần, ôn câu sai, hết giờ và phiên cũ bị thay thế.
- Bản dựng Pages với Firebase mô phỏng ở 360 và 1366 px. Kiểm tra A → B → A và tiếp tục ở tab thứ hai. Không sử dụng tài khoản học viên.
- Mỗi tài khoản có một bản nháp phòng luyện trên trình duyệt này. Bắt đầu bài mới cần xác nhận thay thế. Mất điện đột ngột có thể mất phần chữ vừa gõ trong khoảng chờ lưu 180 ms. Chưa đồng bộ bản nháp liên thiết bị. Không dùng đồng hồ hoặc điểm luyện cục bộ để cấp thưởng.
- Tiếp tục đo trên thiết bị thật, thử kết nối gián đoạn và xác minh đăng nhập bằng tài khoản thử riêng trước nghiệm thu 1.1.0.

### Đợt 09 · Đồng bộ Flashcard · 02/01/2027

- Nền 5e66ddb, dự phòng backup/v110-5e66ddb. Theo dõi Actions, Preview, phát hành web và triển khai quy tắc Firestore riêng tại PR feature/v110-sync-cards.
- Mỗi tài khoản đã xác minh có một tài liệu riêng cho mỗi bài tại users/{uid}/deckProgress/{cap.bai}. Chỉ gộp chỉ số từ đã thuộc. Vị trí, mặt thẻ và hàng ôn giữ riêng trên trình duyệt. Không cấp điểm qua dữ liệu này.
- Chạy node tools/check-deck-state.mjs, node tools/check-deck-sync.mjs, node tools/check-learner-store.mjs và node tools/test-score-policy.cjs. Chromium tách biệt 360 và 1366 px cùng danh tính mô phỏng A, 390 px danh tính B. Thử mất mạng, nối lại, không đổi thẻ đang xem, không chuyển tiến độ sang B. Đã sửa lỗi nhận cùng một trạng thái liên tục làm hoãn ghi.
- Khi mất mạng, mở lại bài trên cùng thiết bị để gửi các từ còn thiếu nếu đã thoát trang. Chưa thử tài khoản học viên thật hoặc thiết bị thật. Không đồng bộ nháp TOPIK qua kênh này.

### Đợt 10 · Workbook và chuyển bài TOPIK · 02/01/2027

- Nền af972a8, dự phòng backup/v110-af972a8. Theo dõi kết quả CI, Preview và phát hành ở PR feature/v110-practice-transfer.
- Workbook gộp điểm tốt nhất của 15 bộ theo UID, tên hồ sơ, cấp và bài. Ngân hàng 10.000 câu gộp câu đã trả lời trong cùng vòng. Đổi vòng trên máy này có hiệu lực với máy khác khi kết nối lại. Không lấy dữ liệu luyện để cấp thưởng. Số lần làm và phiên đang giải giữ tại thiết bị.
- Trong phòng luyện TOPIK, chọn Chuyển bài sang máy khác. Đăng nhập cùng tài khoản ở máy nhận và chọn Nhận bài từ máy khác, sau đó chọn Tiếp tục. Một bài chờ mỗi tài khoản, đồng hồ tiếp tục chạy. Từ chối thay bài chưa nhận. Nếu kết nối gián đoạn, kiểm tra trên máy gửi và thử lại trên cùng máy nhận. Bài viết chỉ chuyển khi người học yêu cầu.
- Đã thử Chromium với 3 phiên Firebase mô phỏng A/A/B, giữ đáp án, chữ Hàn và giờ bắt đầu, không nhận lặp, đồng bộ điểm luyện và đặt lại vòng WB10K. Bốn luồng TOPIK PBT/IBT, 25 kiểm tra Workbook, 10.000 câu thuộc 90 bài và gói Pages đạt cục bộ. Cần xác minh tài khoản thử riêng trên máy thật.
